"use server";
/**
 * app/actions/faculty.ts
 * 
 * Server Actions for the Faculty module.
 * All functions require faculty role verification.
 * 
 * Functions:
 * - getMyAnnouncementsAction: get faculty's own announcements
 * - createAnnouncementAction: create new announcement for a program
 * - updateAnnouncementAction: edit an announcement
 * - deleteAnnouncementAction: soft-delete (set is_active=false)
 * - getMyStudentsAction: fetch students enrolled in programs where faculty teaches
 * - getStudentWorkbooksAction: workbooks submitted by students for review
 * - reviewWorkbookAsFacultyAction: mark workbook reviewed (triggers AI V2) if permission granted
 */
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { revalidatePath } from 'next/cache';
import { reviewWorkbookAction } from './admin';

// Helper: verify caller is faculty
async function checkFaculty() {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');
  const { data: user } = await supabase
    .from('users')
    .select('id, role')
    .eq('clerk_id', userId)
    .single();
  if (!user || user.role !== 'faculty') throw new Error('Forbidden: Faculty only');
  return user;
}

// --- GET MY ANNOUNCEMENTS ---
export async function getMyAnnouncementsAction() {
  const faculty = await checkFaculty();

  const { data, error } = await supabase
    .from('announcements')
    .select('*, programs(name, type)')
    .eq('faculty_id', faculty.id)
    .order('created_at', { ascending: false });

  if (error) throw new Error('Failed to fetch announcements');
  return data || [];
}

// --- CREATE ANNOUNCEMENT ---
export async function createAnnouncementAction(formData: {
  title: string;
  description: string;
  program_id: string;
  session_date?: string;
  zoom_link?: string;
}) {
  const faculty = await checkFaculty();

  if (!formData.title.trim()) throw new Error('Title is required');
  if (!formData.program_id) throw new Error('Programme is required');

  const { data, error } = await supabase
    .from('announcements')
    .insert({
      title: formData.title.trim(),
      content: formData.description.trim(),
      program_id: formData.program_id,
      scheduled_at: formData.session_date || null,
      meet_link: formData.zoom_link || null,
      faculty_id: faculty.id,
    })
    .select()
    .single();

  if (error) {
    console.error('Announcement create error:', error);
    throw new Error('Failed to create announcement');
  }

  revalidatePath('/faculty/announcements');
  return data;
}

// --- UPDATE ANNOUNCEMENT ---
export async function updateAnnouncementAction(
  id: string,
  updates: Partial<{ title: string; content: string; scheduled_at: string; meet_link: string }>
) {
  const faculty = await checkFaculty();

  // Verify ownership
  const { data: ann } = await supabase.from('announcements').select('faculty_id').eq('id', id).single();
  if (!ann || ann.faculty_id !== faculty.id) throw new Error('Forbidden');

  await supabase.from('announcements').update(updates).eq('id', id);
  revalidatePath('/faculty/announcements');
  return { success: true };
}

// --- DELETE ANNOUNCEMENT (soft) ---
export async function deleteAnnouncementAction(id: string) {
  const faculty = await checkFaculty();
  const { data: ann } = await supabase.from('announcements').select('faculty_id').eq('id', id).single();
  if (!ann || ann.faculty_id !== faculty.id) throw new Error('Forbidden');
  // Hard delete since schema has no is_active column
  await supabase.from('announcements').delete().eq('id', id);
  revalidatePath('/faculty/announcements');
  return { success: true };
}

// --- GET MY STUDENTS ---
export async function getMyStudentsAction() {
  const faculty = await checkFaculty();

  // Find programs this faculty is enrolled in
  const { data: facultyEnrollments } = await supabase
    .from('program_enrollments')
    .select('program_id, can_review_workbooks')
    .eq('user_id', faculty.id)
    .eq('role', 'faculty');

  if (!facultyEnrollments || facultyEnrollments.length === 0) return [];

  const programIds = facultyEnrollments.map(e => e.program_id);

  // Get students enrolled in those programs
  const { data: students } = await supabase
    .from('program_enrollments')
    .select(`
      user_id, program_id,
      users!program_enrollments_user_id_fkey(id, full_name, email, approval_status, last_active),
      programs(name, type)
    `)
    .in('program_id', programIds)
    .eq('role', 'student');

  // For each student, get workbook counts and venture scores
  const enriched = await Promise.all(
    (students || []).map(async s => {
      const userId = s.user_id;
      const [wbRes, ventureRes] = await Promise.allSettled([
        supabase.from('workbooks').select('id, status').eq('user_id', userId),
        supabase.from('ventures').select('validation_score, readiness_score, ai_version').eq('user_id', userId).single(),
      ]);
      const workbooks = wbRes.status === 'fulfilled' ? wbRes.value.data || [] : [];
      const venture = ventureRes.status === 'fulfilled' ? ventureRes.value.data : null;
      const canReview = facultyEnrollments.find(e => e.program_id === s.program_id)?.can_review_workbooks || false;
      return { ...s, workbooks, venture, can_review_workbooks: canReview };
    })
  );

  return enriched;
}

// --- GET WORKBOOK SUBMISSIONS FOR REVIEW ---
export async function getWorkbooksForReviewAction() {
  const faculty = await checkFaculty();

  // Check if faculty has review permission in any program
  const { data: facultyEnrollments } = await supabase
    .from('program_enrollments')
    .select('program_id, can_review_workbooks')
    .eq('user_id', faculty.id)
    .eq('role', 'faculty')
    .eq('can_review_workbooks', true);

  if (!facultyEnrollments || facultyEnrollments.length === 0) return [];

  const programIds = facultyEnrollments.map(e => e.program_id);

  // Get student users enrolled in those programs
  const { data: studentEnrollments } = await supabase
    .from('program_enrollments')
    .select('user_id')
    .in('program_id', programIds)
    .eq('role', 'student');

  if (!studentEnrollments || studentEnrollments.length === 0) return [];

  const studentIds = studentEnrollments.map(e => e.user_id);

  // Get their submitted (pending) workbooks
  const { data: workbooks } = await supabase
    .from('workbooks')
    .select(`
      id, status, day_number, created_at, updated_at, sections_data,
      users!workbooks_user_id_fkey(full_name, email),
      workbook_templates(title, day_number)
    `)
    .in('user_id', studentIds)
    .eq('status', 'pending')
    .order('updated_at', { ascending: false });

  return workbooks || [];
}

// --- REVIEW WORKBOOK AS FACULTY (triggers AI V2) ---
export async function reviewWorkbookAsFacultyAction(workbookId: string) {
  const faculty = await checkFaculty();

  // Verify faculty has can_review_workbooks permission
  const { data: workbook } = await supabase
    .from('workbooks')
    .select('user_id, venture_id')
    .eq('id', workbookId)
    .single();
  if (!workbook) throw new Error('Workbook not found');

  // Check faculty is enrolled in this student's program with review permission
  const { data: studentEnrollment } = await supabase
    .from('program_enrollments')
    .select('program_id')
    .eq('user_id', workbook.user_id)
    .eq('role', 'student')
    .single();

  const { data: facultyPermission } = await supabase
    .from('program_enrollments')
    .select('can_review_workbooks')
    .eq('user_id', faculty.id)
    .eq('program_id', studentEnrollment?.program_id)
    .eq('role', 'faculty')
    .single();

  if (!facultyPermission?.can_review_workbooks) throw new Error('Forbidden: You do not have workbook review permission');

  const result = await reviewWorkbookAction(workbookId);
  revalidatePath('/faculty');
  revalidatePath('/user/syllabus', 'layout');
  return result;
}

// --- GET PROGRAMS FACULTY IS ASSIGNED TO ---
export async function getMyProgramsAction() {
  const faculty = await checkFaculty();

  const { data } = await supabase
    .from('program_enrollments')
    .select('program_id, programs(id, name, type, description, published)')
    .eq('user_id', faculty.id)
    .eq('role', 'faculty');

  return (data || []).map(d => d.programs).filter(Boolean);
}

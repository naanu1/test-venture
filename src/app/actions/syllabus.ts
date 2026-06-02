'use server';

import { supabase } from '@/lib/db/supabase';
import { auth } from '@clerk/nextjs/server';
import { generateVentureContentAction } from './ai';
import { revalidatePath } from 'next/cache';

/**
 * Fetch the program the student is enrolled in.
 * Checks the applications table first.
 */
export async function getStudentProgramAction() {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data: user } = await supabase
    .from('users')
    .select('id, role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'user') {
    throw new Error('Only students can access this');
  }

  // First check program_enrollments (source of truth for active enrollments)
  const { data: enrollment } = await supabase
    .from('program_enrollments')
    .select('program_id')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  let programId = enrollment?.program_id;

  // Fallback to applications if not found in enrollments
  if (!programId) {
    const { data: application } = await supabase
      .from('applications')
      .select('program_id')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    
    programId = application?.program_id;
  }

  if (!programId) {
    return null; // Not enrolled or applied to any program
  }

  // Fetch the actual program details
  const { data: program } = await supabase
    .from('programs')
    .select('*')
    .eq('id', programId)
    .single();

  return program;
}

/**
 * Fetch published workbook templates for a specific program
 */
export async function getSyllabusModulesAction(programId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data, error } = await supabase
    .from('workbook_templates')
    .select('id, title, day_number, created_at')
    .eq('program_id', programId)
    .order('day_number', { ascending: true });
    // Note: We don't fetch full JSON here to keep the list lightweight

  if (error) throw error;
  return data;
}

/**
 * Fetch full module details
 */
export async function getModuleDetailsAction(templateId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data, error } = await supabase
    .from('workbook_templates')
    .select('*')
    .eq('id', templateId)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Fetch a student's submission for a specific module
 */
export async function getStudentSubmissionAction(templateId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', userId)
    .single();

  if (!user) throw new Error('User not found');

  const { data, error } = await supabase
    .from('workbooks')
    .select('*')
    .eq('user_id', user.id)
    .eq('template_id', templateId)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 is not found
    throw error;
  }
  return data || null;
}

/**
 * Fetch all submissions for the current student
 */
export async function getStudentAllSubmissionsAction() {
  const { userId } = await auth();
  if (!userId) return [];

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', userId)
    .single();

  if (!user) return [];

  const { data, error } = await supabase
    .from('workbooks')
    .select('template_id, status')
    .eq('user_id', user.id);

  if (error) return [];
  return data;
}

/**
 * Get the student's venture ID (needed to submit a workbook)
 */
async function getStudentVentureId(userId: string) {
  const { data } = await supabase
    .from('ventures')
    .select('id')
    .eq('user_id', userId)
    .single();
  
  return data?.id || null;
}

/**
 * Submit answers for a workbook module
 */
export async function submitWorkbookAction(templateId: string, dayNumber: number, activityName: string, answers: any) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', userId)
    .single();

  if (!user) throw new Error('User not found');

  const ventureId = await getStudentVentureId(user.id);
  // Allow submission even without venture, just store null if so (assuming DB allows it, else we need a dummy)

  // Check if they already submitted
  const existing = await getStudentSubmissionAction(templateId);

  if (existing) {
    // Update
    const { data, error } = await supabase
      .from('workbooks')
      .update({
        sections_data: answers,
        updated_at: new Date().toISOString()
      })
      .eq('id', existing.id)
      .select()
      .single();

    if (error) throw error;
    revalidatePath('/user/syllabus', 'layout');
    return data;
  } else {
    // Insert
    const { data, error } = await supabase
      .from('workbooks')
      .insert([
        {
          user_id: user.id,
          venture_id: ventureId,
          template_id: templateId,
          day_number: dayNumber,
          activity_name: activityName,
          sections_data: answers,
          status: 'pending'
        }
      ])
      .select()
      .single();

    if (error) throw error;
    revalidatePath('/user/syllabus', 'layout');
    return data;
  }
}

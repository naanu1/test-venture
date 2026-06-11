'use server';

import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { revalidatePath } from 'next/cache';
import { countWorkbookProgress } from '@/modules/user/lib/workbook';

async function checkFaculty() {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');
  const { data: user } = await supabase
    .from('users')
    .select('id, role, full_name, email')
    .eq('clerk_id', userId)
    .single();
  if (!user || user.role !== 'faculty') throw new Error('Forbidden: Faculty only');
  return user;
}

async function getFacultyEnrollments(facultyId: string) {
  const { data } = await supabase
    .from('program_enrollments')
    .select('program_id, can_review_workbooks, can_create_workbooks, programs(id, name, type, description, published, syllabus_id, syllabi(id, name, status))')
    .eq('user_id', facultyId)
    .eq('role', 'faculty');
  return data || [];
}

async function assertStudentInFacultyProgram(facultyId: string, studentUserId: string) {
  const facultyEnrollments = await getFacultyEnrollments(facultyId);
  const programIds = facultyEnrollments.map(e => e.program_id);
  if (programIds.length === 0) throw new Error('You are not assigned to any programme');

  const { data: studentEnrollment } = await supabase
    .from('program_enrollments')
    .select('program_id')
    .eq('user_id', studentUserId)
    .eq('role', 'student')
    .in('program_id', programIds)
    .limit(1)
    .maybeSingle();

  if (!studentEnrollment) throw new Error('Forbidden: Student is not in your programme');
  return { facultyEnrollments, programId: studentEnrollment.program_id };
}

export async function getMyAnnouncementsAction() {
  const faculty = await checkFaculty();

  const { data, error } = await supabase
    .from('announcements')
    .select('*, programs(name, type)')
    .eq('faculty_id', faculty.id)
    .order('scheduled_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error) throw new Error('Failed to fetch sessions');
  return data || [];
}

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

  const enrollments = await getFacultyEnrollments(faculty.id);
  if (!enrollments.some(e => e.program_id === formData.program_id)) {
    throw new Error('You are not assigned to this programme');
  }

  const { data, error } = await supabase
    .from('announcements')
    .insert({
      title: formData.title.trim(),
      content: formData.description.trim(),
      program_id: formData.program_id,
      scheduled_at: formData.session_date || null,
      meet_link: formData.zoom_link || null,
      faculty_id: faculty.id,
      is_active: true,
    })
    .select('*, programs(name, type)')
    .single();

  if (error) {
    console.error('Session create error:', error);
    throw new Error('Failed to create session');
  }

  revalidatePath('/faculty/announcements');
  revalidatePath('/faculty/dashboard');
  revalidatePath('/user/mentors');
  return data;
}

export async function updateAnnouncementAction(
  id: string,
  updates: Partial<{ title: string; content: string; scheduled_at: string; meet_link: string; is_active: boolean }>
) {
  const faculty = await checkFaculty();

  const { data: ann } = await supabase.from('announcements').select('faculty_id').eq('id', id).single();
  if (!ann || ann.faculty_id !== faculty.id) throw new Error('Forbidden');

  await supabase.from('announcements').update(updates).eq('id', id);
  revalidatePath('/faculty/announcements');
  revalidatePath('/user/mentors');
  return { success: true };
}

export async function deleteAnnouncementAction(id: string) {
  const faculty = await checkFaculty();
  const { data: ann } = await supabase.from('announcements').select('faculty_id').eq('id', id).single();
  if (!ann || ann.faculty_id !== faculty.id) throw new Error('Forbidden');
  await supabase.from('announcements').delete().eq('id', id);
  revalidatePath('/faculty/announcements');
  revalidatePath('/user/mentors');
  return { success: true };
}

export async function getMyProgramsAction() {
  const faculty = await checkFaculty();
  const enrollments = await getFacultyEnrollments(faculty.id);
  return enrollments.map(e => ({
    ...(e.programs as object),
    can_review_workbooks: e.can_review_workbooks,
    can_create_workbooks: e.can_create_workbooks,
  })).filter(Boolean);
}

export async function getMyStudentsAction() {
  const faculty = await checkFaculty();
  const facultyEnrollments = await getFacultyEnrollments(faculty.id);
  if (facultyEnrollments.length === 0) return [];

  const programIds = facultyEnrollments.map(e => e.program_id);

  const { data: students } = await supabase
    .from('program_enrollments')
    .select(`
      user_id, program_id,
      users!program_enrollments_user_id_fkey(id, full_name, email, approval_status, last_active),
      programs(name, type)
    `)
    .in('program_id', programIds)
    .eq('role', 'student');

  const enriched = await Promise.all(
    (students || []).map(async s => {
      const userId = s.user_id;
      const [wbRes, ventureRes, appRes] = await Promise.allSettled([
        supabase.from('workbooks').select('id, status, day_number, activity_name, submitted_at').eq('user_id', userId),
        supabase.from('ventures').select('id, name, validation_score, readiness_score, ai_version, stage').eq('user_id', userId).maybeSingle(),
        supabase.from('applications').select('journey_stage, initial_ai_completed, idea_data').eq('user_id', userId).order('submitted_at', { ascending: false }).limit(1).maybeSingle(),
      ]);
      const workbooks = wbRes.status === 'fulfilled' ? wbRes.value.data || [] : [];
      const venture = ventureRes.status === 'fulfilled' ? ventureRes.value.data : null;
      const application = appRes.status === 'fulfilled' ? appRes.value.data : null;
      const enrollment = facultyEnrollments.find(e => e.program_id === s.program_id);
      const progress = countWorkbookProgress(workbooks);
      return {
        ...s,
        workbooks,
        venture,
        application,
        workbookProgress: progress,
        can_review_workbooks: enrollment?.can_review_workbooks || false,
      };
    })
  );

  return enriched;
}

export async function getStudentDetailForFacultyAction(studentUserId: string) {
  const faculty = await checkFaculty();
  await assertStudentInFacultyProgram(faculty.id, studentUserId);

  const [{ data: user }, { data: application }, { data: venture }, { data: workbooks }] = await Promise.all([
    supabase.from('users').select('id, full_name, email, last_active, approval_status').eq('id', studentUserId).single(),
    supabase.from('applications').select('*').eq('user_id', studentUserId).order('submitted_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('ventures').select('*').eq('user_id', studentUserId).maybeSingle(),
    supabase.from('workbooks').select('id, status, day_number, activity_name, submitted_at, template_id, sections_data').eq('user_id', studentUserId).order('day_number', { ascending: true }),
  ]);

  return { user, application, venture, workbooks: workbooks || [] };
}

export async function getStudentWorkbooksMonitoringAction() {
  const faculty = await checkFaculty();
  const facultyEnrollments = await getFacultyEnrollments(faculty.id);
  if (facultyEnrollments.length === 0) return [];

  const programIds = facultyEnrollments.map(e => e.program_id);

  const { data: studentEnrollments } = await supabase
    .from('program_enrollments')
    .select('user_id')
    .in('program_id', programIds)
    .eq('role', 'student');

  if (!studentEnrollments?.length) return [];

  const studentIds = studentEnrollments.map(e => e.user_id);

  const { data: workbooks } = await supabase
    .from('workbooks')
    .select(`
      id, status, day_number, activity_id, activity_name, submitted_at, created_at, updated_at, sections_data,
      users!workbooks_user_id_fkey(full_name, email),
      workbook_templates(title, day_number, program_id, programs(name))
    `)
    .in('user_id', studentIds)
    .neq('status', 'draft')
    .order('submitted_at', { ascending: false, nullsFirst: false });

  return workbooks || [];
}

/** @deprecated Faculty cannot approve workbooks — use getStudentWorkbooksMonitoringAction */
export async function getWorkbooksForReviewAction() {
  return getStudentWorkbooksMonitoringAction();
}

export async function getFacultyProgramsProgressAction() {
  const faculty = await checkFaculty();
  const facultyEnrollments = await getFacultyEnrollments(faculty.id);
  if (facultyEnrollments.length === 0) return [];

  const programIds = facultyEnrollments.map(e => e.program_id);

  const [templatesRes, studentEnrollmentsRes, workbooksRes] = await Promise.all([
    supabase.from('workbook_templates').select('id, program_id, day_number, title, syllabus_data').in('program_id', programIds),
    supabase.from('program_enrollments').select('user_id, program_id, users(id, full_name, email)').in('program_id', programIds).eq('role', 'student'),
    supabase.from('workbooks').select('id, user_id, status, day_number, activity_name, submitted_at'),
  ]);

  const templates = templatesRes.data || [];
  const studentEnrollments = studentEnrollmentsRes.data || [];
  const workbooks = workbooksRes.data || [];

  return facultyEnrollments.map(enrollment => {
    const program = enrollment.programs as any;
    const progTemplates = templates.filter(t => t.program_id === enrollment.program_id);
    let totalActivities = 0;
    const days = progTemplates.map(t => {
      const activities = (t.syllabus_data as { activities?: unknown[] })?.activities || [];
      totalActivities += activities.length;
      return { id: t.id, day_number: t.day_number, title: t.title, activityCount: activities.length };
    });

    const students = studentEnrollments.filter(s => s.program_id === enrollment.program_id);
    const studentIds = new Set(students.map(s => s.user_id));
    const progWorkbooks = workbooks.filter(w => studentIds.has(w.user_id));
    const submittedStatuses = ['submitted', 'in_review', 'approved', 'completed', 'pending'];

    const studentProgress = students.map(s => {
      const userWbs = progWorkbooks.filter(w => w.user_id === s.user_id);
      const progress = countWorkbookProgress(userWbs);
      return {
        userId: s.user_id,
        name: (s.users as any)?.full_name || 'Unknown',
        email: (s.users as any)?.email || '',
        ...progress,
      };
    });

    return {
      id: enrollment.program_id,
      name: program?.name || 'Programme',
      type: program?.type,
      syllabus: program?.syllabi,
      can_review_workbooks: enrollment.can_review_workbooks,
      can_create_workbooks: enrollment.can_create_workbooks,
      days,
      stats: {
        students: students.length,
        syllabusDays: days.length,
        totalActivities,
        workbooksSubmitted: progWorkbooks.filter(w => submittedStatuses.includes(w.status)).length,
        workbooksApproved: progWorkbooks.filter(w => w.status === 'approved' || w.status === 'completed').length,
        pendingReview: progWorkbooks.filter(w => ['submitted', 'in_review', 'pending'].includes(w.status)).length,
      },
      studentProgress,
    };
  });
}

export async function getFacultyProgramOverviewAction(programId: string) {
  const faculty = await checkFaculty();
  const enrollments = await getFacultyEnrollments(faculty.id);
  const enrollment = enrollments.find(e => e.program_id === programId);
  if (!enrollment) throw new Error('You are not assigned to this programme');

  const program = enrollment.programs as any;
  const syllabusId = program?.syllabus_id;

  if (syllabusId) {
    const { data: syllabus } = await supabase.from('syllabi').select('*').eq('id', syllabusId).single();
    const { data: days } = await supabase
      .from('syllabus_days')
      .select('*')
      .eq('syllabus_id', syllabusId)
      .order('week_number', { ascending: true })
      .order('day_number', { ascending: true });

    const dayIds = (days || []).map(d => d.id);
    let activities: any[] = [];
    if (dayIds.length > 0) {
      const { data: acts } = await supabase.from('syllabus_activities').select('*').in('day_id', dayIds).order('activity_number', { ascending: true });
      activities = acts || [];
    }

    const modules = (days || []).map(day => ({
      id: day.id,
      day_number: day.day_number,
      title: day.title,
      syllabus_data: {
        subtitle: day.subtitle,
        color_theme: day.color_theme,
        duration_hours: day.duration_hours,
        learning_objectives: day.learning_objectives || [],
        key_content: day.key_content || [],
        week_number: day.week_number,
        syllabus_name: syllabus?.name,
        badge_label: syllabus?.badge_label,
        activities: activities.filter(a => a.day_id === day.id).map(a => ({
          id: a.id,
          activity_number: a.activity_number,
          title: a.title,
          duration_minutes: a.duration_minutes,
          description: a.description,
        })),
      },
    }));

    const firstDay = modules[0];
    const sd = (firstDay?.syllabus_data || {}) as Record<string, unknown>;
    return {
      program: { id: programId, name: program?.name, description: program?.description, type: program?.type },
      modules,
      meta: {
        badge_label: (syllabus?.badge_label || sd.badge_label) as string | undefined,
        syllabus_name: syllabus?.name || program?.name,
        syllabus_description: syllabus?.description || program?.description,
        subtitle: (syllabus?.subtitle || sd.subtitle) as string | undefined,
        outcomes: syllabus?.outcomes || [],
      },
      dayLinkPrefix: `/faculty/programs/${programId}/view/days`,
      syllabusId,
    };
  }

  const { data: templates } = await supabase
    .from('workbook_templates')
    .select('id, title, day_number, syllabus_data')
    .eq('program_id', programId)
    .order('day_number', { ascending: true });

  const allModules = templates || [];
  const sd = (allModules[0]?.syllabus_data as Record<string, unknown>) || {};
  return {
    program: { id: programId, name: program?.name, description: program?.description, type: program?.type },
    modules: allModules,
    meta: {
      badge_label: sd.badge_label as string,
      syllabus_name: (sd.syllabus_name as string) || program?.name,
      syllabus_description: (sd.syllabus_description as string) || program?.description,
      subtitle: sd.subtitle as string,
      outcomes: sd.outcomes as unknown[],
    },
    dayLinkPrefix: `/faculty/programs/${programId}/view/days`,
    syllabusId: null,
  };
}

export async function getFacultyProgramSyllabusAction(programId: string) {
  const faculty = await checkFaculty();
  const enrollments = await getFacultyEnrollments(faculty.id);
  const enrollment = enrollments.find(e => e.program_id === programId);
  if (!enrollment) throw new Error('You are not assigned to this programme');

  const program = enrollment.programs as any;

  const { data: templates } = await supabase
    .from('workbook_templates')
    .select('id, title, day_number, syllabus_data, workbook_data, is_published')
    .eq('program_id', programId)
    .order('day_number', { ascending: true });

  return {
    program: {
      id: programId,
      name: program?.name,
      type: program?.type,
      syllabus: program?.syllabi,
    },
    days: (templates || []).map(t => ({
      id: t.id,
      title: t.title,
      day_number: t.day_number,
      is_published: t.is_published,
      activities: ((t.syllabus_data as { activities?: { id?: string; title?: string }[] })?.activities || []).map(a => ({
        id: a.id,
        title: a.title,
      })),
      syllabusPreview: (t.syllabus_data as { text?: string; videoUrl?: string }) || {},
      questionCount: Array.isArray(t.workbook_data) ? t.workbook_data.length : 0,
    })),
  };
}

export async function getFacultyDashboardDataAction() {
  const faculty = await checkFaculty();
  const [students, monitoredWorkbooks, announcements, programs] = await Promise.all([
    getMyStudentsAction(),
    getStudentWorkbooksMonitoringAction(),
    getMyAnnouncementsAction(),
    getMyProgramsAction(),
  ]);

  const pendingAdminReview = monitoredWorkbooks.filter(w =>
    ['submitted', 'in_review', 'pending'].includes(w.status)
  );

  return {
    faculty,
    students,
    monitoredWorkbooks,
    announcements,
    programs,
    stats: {
      studentCount: students.length,
      submittedWorkbooks: monitoredWorkbooks.length,
      awaitingAdminReview: pendingAdminReview.length,
      sessionCount: announcements.length,
      upcomingSessions: announcements.filter((a: any) => a.scheduled_at && new Date(a.scheduled_at) >= new Date()).length,
      programCount: programs.length,
    },
  };
}

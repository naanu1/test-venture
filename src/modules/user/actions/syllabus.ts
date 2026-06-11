'use server';

import { supabase } from '@/lib/db/supabase';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { LOCKED_STATUSES } from '@/modules/user/lib/workbook';
import type { WorkbookSubmissionStatus } from '@/modules/user/types';

async function getInternalUser() {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data: user } = await supabase
    .from('users')
    .select('id, role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'user') throw new Error('Only students can access this');
  return user;
}

async function getStudentVentureId(userId: string) {
  const { data } = await supabase
    .from('ventures')
    .select('id')
    .eq('user_id', userId)
    .single();
  return data?.id || null;
}

async function createAdminNotification(
  type: string,
  title: string,
  message: string,
  payload: Record<string, unknown>
) {
  await supabase.from('admin_notifications').insert({
    type,
    title,
    message,
    payload,
  });
}

export async function getStudentProgramAction() {
  const user = await getInternalUser();

  const { data: enrollment } = await supabase
    .from('program_enrollments')
    .select('program_id')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  let programId = enrollment?.program_id;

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

  if (!programId) return null;

  const { data: program } = await supabase
    .from('programs')
    .select('*')
    .eq('id', programId)
    .single();

  return program;
}

export async function getSyllabusModulesAction(programId: string) {
  await getInternalUser();

  const { data, error } = await supabase
    .from('workbook_templates')
    .select('id, title, day_number, created_at, syllabus_data')
    .eq('program_id', programId)
    .order('day_number', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getModuleDetailsAction(templateId: string) {
  await getInternalUser();

  const { data, error } = await supabase
    .from('workbook_templates')
    .select('*')
    .eq('id', templateId)
    .single();

  if (error) throw error;
  return data;
}

export async function getStudentSubmissionAction(templateId: string, activityId?: string) {
  const user = await getInternalUser();

  let query = supabase
    .from('workbooks')
    .select('*')
    .eq('user_id', user.id)
    .eq('template_id', templateId);

  if (activityId) {
    query = query.eq('activity_id', activityId);
  }

  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return data || null;
}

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
    .select('id, template_id, activity_id, status, day_number, activity_name, submitted_at, updated_at')
    .eq('user_id', user.id);

  if (error) return [];
  return data || [];
}

export async function getSyllabusProgressAction(programId: string) {
  const user = await getInternalUser();

  const { data: templates } = await supabase
    .from('workbook_templates')
    .select('id, title, day_number, syllabus_data')
    .eq('program_id', programId)
    .order('day_number', { ascending: true });

  const { data: submissions } = await supabase
    .from('workbooks')
    .select('template_id, activity_id, status')
    .eq('user_id', user.id);

  const submissionMap = new Map<string, string>();
  for (const s of submissions || []) {
    if (s.activity_id) submissionMap.set(`${s.template_id}:${s.activity_id}`, s.status);
  }

  let totalActivities = 0;
  let approvedCount = 0;
  let submittedCount = 0;

  const days = (templates || []).map(t => {
    const activities = (t.syllabus_data as any)?.activities || [];
    const activityProgress = activities.map((a: any) => {
      const status = submissionMap.get(`${t.id}:${a.id}`) || 'not_started';
      totalActivities++;
      if (status === 'approved' || status === 'completed') approvedCount++;
      if (['submitted', 'in_review', 'approved', 'completed', 'pending'].includes(status)) submittedCount++;
      return { ...a, submission_status: status };
    });
    return { ...t, activities: activityProgress };
  });

  return {
    days,
    totalActivities,
    approvedCount,
    submittedCount,
    percentComplete: totalActivities > 0 ? Math.round((approvedCount / totalActivities) * 100) : 0,
  };
}

/** Save draft or submit workbook (submit locks editing for user). */
export async function submitWorkbookAction(
  templateId: string,
  dayNumber: number,
  activityName: string,
  activityId: string,
  answers: unknown[],
  mode: 'draft' | 'submit' = 'submit'
) {
  const user = await getInternalUser();
  const ventureId = await getStudentVentureId(user.id);
  const existing = await getStudentSubmissionAction(templateId, activityId);

  if (existing && LOCKED_STATUSES.includes(existing.status as WorkbookSubmissionStatus)) {
    throw new Error('This workbook has been submitted and cannot be edited.');
  }

  const now = new Date().toISOString();
  const payload = {
    sections_data: answers,
    activity_id: activityId,
    activity_name: activityName,
    day_number: dayNumber,
    updated_at: now,
    ...(mode === 'submit'
      ? { status: 'submitted' as const, submitted_at: now }
      : { status: 'draft' as const }),
  };

  let result;
  if (existing) {
    const { data, error } = await supabase
      .from('workbooks')
      .update(payload)
      .eq('id', existing.id)
      .select()
      .single();
    if (error) throw error;
    result = data;
  } else {
    const { data, error } = await supabase
      .from('workbooks')
      .insert([{
        user_id: user.id,
        venture_id: ventureId,
        template_id: templateId,
        ...payload,
      }])
      .select()
      .single();
    if (error) throw error;
    result = data;
  }

  if (mode === 'submit') {
    const { data: userRecord } = await supabase
      .from('users')
      .select('full_name, email')
      .eq('id', user.id)
      .single();

    await createAdminNotification(
      'workbook_submitted',
      'New workbook submission',
      `${userRecord?.full_name || 'A student'} submitted "${activityName}" (Day ${dayNumber})`,
      {
        workbook_id: result.id,
        user_id: user.id,
        template_id: templateId,
        activity_id: activityId,
        day_number: dayNumber,
        activity_name: activityName,
      }
    );
  }

  revalidatePath('/user/syllabus', 'layout');
  revalidatePath('/user/my-progress');
  revalidatePath('/user/dashboard');
  revalidatePath('/admin');
  return result;
}

export async function saveWorkbookDraftAction(
  templateId: string,
  dayNumber: number,
  activityName: string,
  activityId: string,
  answers: unknown[]
) {
  return submitWorkbookAction(templateId, dayNumber, activityName, activityId, answers, 'draft');
}

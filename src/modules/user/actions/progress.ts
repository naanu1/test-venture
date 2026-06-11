'use server';

import { supabase } from '@/lib/db/supabase';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import {
  computeUserJourneyStage,
  computeFounderJourneyStage,
  type JourneyInput,
} from '@/modules/user/lib/journey';

export async function getUserProgressDataAction() {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data: user } = await supabase
    .from('users')
    .select('id, full_name, email, role, approval_status, profile_data')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'user') throw new Error('Unauthorized');

  const [applicationRes, enrollmentRes, ventureRes, workbooksRes, programRes] = await Promise.all([
    supabase
      .from('applications')
      .select('*')
      .eq('user_id', user.id)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('program_enrollments')
      .select('program_id, programs(id, name, type)')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle(),
    supabase
      .from('ventures')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('workbooks')
      .select('id, status, day_number, activity_name, template_id, activity_id, submitted_at')
      .eq('user_id', user.id),
    supabase
      .from('program_enrollments')
      .select('program_id')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle(),
  ]);

  const application = applicationRes.data;
  const enrollment = enrollmentRes.data;
  const venture = ventureRes.data;
  const workbooks = workbooksRes.data || [];
  const programId = enrollment?.program_id || application?.program_id;

  let syllabusProgress = null;
  if (programId) {
    const { getSyllabusProgressAction } = await import('@/modules/user/actions/syllabus');
    syllabusProgress = await getSyllabusProgressAction(programId);
  }

  const journeyInput: JourneyInput = {
    application: application || undefined,
    enrollment: enrollment || undefined,
    workbooks,
    venture: venture || undefined,
    approvalStatus: user.approval_status,
  };

  return {
    user,
    application,
    enrollment,
    venture,
    workbooks,
    program: (enrollment?.programs as any) || null,
    syllabusProgress,
    userJourneyStage: computeUserJourneyStage(journeyInput),
    founderJourneyStage: computeFounderJourneyStage(journeyInput),
  };
}

export async function saveUserProfileAction(form: Record<string, unknown>) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', userId)
    .single();

  if (!user) throw new Error('User not found');

  const profileData = { ...form };

  const { error: userErr } = await supabase
    .from('users')
    .update({
      full_name: (form.full_name as string) || undefined,
      profile_data: profileData,
    })
    .eq('id', user.id);

  if (userErr) throw userErr;

  const { data: application } = await supabase
    .from('applications')
    .select('id, work_experience, idea_data, city, country')
    .eq('user_id', user.id)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (application) {
    const locationParts = ((form.location as string) || '').split(',').map(s => s.trim());
    const city = locationParts[0] || application.city;
    const country = locationParts.length > 1 ? locationParts.slice(1).join(', ') : application.country;

    const work_experience = {
      ...(application.work_experience || {}),
      current_role: form.current_role,
      years_experience: form.years_experience,
      industry: form.industry,
      background_tags: form.background_tags,
      prior_startup_exp: form.prior_startup_exp,
      ai_familiarity: form.ai_familiarity,
      program_goals: form.program_goals,
      linkedin_url: form.linkedin,
    };

    const idea_data = {
      ...(application.idea_data || {}),
      startup_name: form.startup_name,
      one_liner: form.one_liner,
      problem_statement: form.problem_statement,
      target_customer: form.target_customer,
      idea_stage: form.idea_stage,
      ai_fit: form.ai_fit,
      biggest_challenge: form.biggest_challenge,
      motivation_score: form.motivation_score,
      additional_notes: form.additional_notes,
      intro_video_url: form.intro_video_url,
    };

    await supabase.from('applications').update({
      city,
      country,
      work_experience,
      idea_data,
      updated_at: new Date().toISOString(),
    }).eq('id', application.id);
  }

  const { data: venture } = await supabase
    .from('ventures')
    .select('id')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle();

  if (venture && form.startup_name) {
    await supabase.from('ventures').update({
      name: form.startup_name as string,
      description: (form.one_liner as string) || undefined,
      stage: (form.idea_stage as string) || undefined,
    }).eq('id', venture.id);
  }

  revalidatePath('/user/my-progress');
  revalidatePath('/user/dashboard');
  return { success: true };
}

/** @deprecated use saveUserProfileAction */
export async function updateUserProfileAction(profileData: Record<string, unknown>) {
  return saveUserProfileAction(profileData);
}

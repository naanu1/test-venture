"use server";
/**
 * modules/onboarding/actions.ts
 *
 * Server Actions for the Onboarding module.
 * Called by: modules/onboarding/components/UserOnboarding.tsx
 *            modules/onboarding/components/FacultyOnboarding.tsx
 *
 * Functions:
 * - submitApplicationAction: save the student or faculty application to DB,
 *   update user role and approval_status, create program enrollment
 * - getPublishedProgramsAction: list programs for the program selector dropdown
 */
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

// --- Get published programs for the dropdown ---
export async function getPublishedProgramsAction() {
  const { data, error } = await supabase
    .from('programs')
    .select('id, name, type, description')
    .eq('published', true)
    .order('created_at', { ascending: true });

  if (error) throw new Error('Failed to fetch programs');
  return data || [];
}

// --- Submit application (student or faculty) ---
export async function submitApplicationAction(formPayload: {
  role: 'user' | 'faculty';
  first_name: string;
  last_name: string;
  email: string;
  program_id?: string | null;
  country?: string;
  city?: string;
  segment?: string;
  // Student-specific
  company_name?: string;
  current_role?: string;
  years_experience?: string;
  industry?: string;
  startup_name?: string;
  one_liner?: string;
  problem_statement?: string;
  target_customer?: string;
  idea_stage?: string;
  biggest_challenge?: string;
  motivation_score?: number;
  // Faculty-specific
  work_experience_data?: Record<string, any>;
}) {
  const { userId: clerkId } = await auth();
  if (!clerkId) throw new Error('Unauthorized');

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', clerkId)
    .single();

  if (!user) throw new Error('User not found — try signing in again');

  const work_experience = formPayload.role === 'faculty'
    ? (formPayload.work_experience_data || {})
    : {
        company_name: formPayload.company_name,
        current_role: formPayload.current_role,
        years_experience: formPayload.years_experience,
        industry: formPayload.industry,
      };

  const idea_data = {
    startup_name: formPayload.startup_name,
    one_liner: formPayload.one_liner,
    problem_statement: formPayload.problem_statement,
    target_customer: formPayload.target_customer,
    idea_stage: formPayload.idea_stage,
    biggest_challenge: formPayload.biggest_challenge,
    motivation_score: formPayload.motivation_score,
  };

  // Insert application record
  const { data: application, error: appError } = await supabase
    .from('applications')
    .insert({
      user_id: user.id,
      program_id: formPayload.program_id || null,
      first_name: formPayload.first_name,
      last_name: formPayload.last_name,
      country: formPayload.country,
      city: formPayload.city,
      segment: formPayload.segment,
      work_experience,
      idea_data,
      status: 'new',
    })
    .select()
    .single();

  if (appError) {
    console.error('Application insert error:', appError);
    throw new Error('Failed to submit application');
  }

  // Create program enrollment (pending until admin approves)
  if (formPayload.program_id) {
    await supabase
      .from('program_enrollments')
      .upsert({
        user_id: user.id,
        program_id: formPayload.program_id,
        role: formPayload.role === 'faculty' ? 'faculty' : 'student',
        can_create_workbooks: false,
        can_review_workbooks: false,
      }, { onConflict: 'user_id,program_id' });
  }

  // Update user record
  await supabase
    .from('users')
    .update({
      role: formPayload.role,
      full_name: `${formPayload.first_name} ${formPayload.last_name}`.trim(),
      approval_status: 'pending',
      onboarding_completed: true,
    })
    .eq('id', user.id);

  return { success: true, application };
}

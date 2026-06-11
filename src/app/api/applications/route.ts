/**
 * app/api/applications/route.ts
 * 
 * POST handler for all application submissions (student, faculty, admin).
 * 
 * Flow:
 * 1. Verify Clerk auth → get internal user UUID
 * 2. Validate request body with Zod
 * 3. Insert application into `applications` table
 * 4. If student or faculty → enroll in program_enrollments (if program_id given)
 * 5. Update user role in `users` table
 * 6. Admin gets instant approval — set approval_status='approved', onboarding_completed=true
 * 7. Student/Faculty → set approval_status='pending', onboarding_completed=true
 */
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/db/supabase';
import { auth } from '@clerk/nextjs/server';

const ApplicationSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  role: z.enum(['user', 'faculty', 'admin']).default('user'),
  // Student fields
  program_id: z.string().uuid().optional().nullable(),
  country: z.string().optional(),
  city: z.string().optional(),
  linkedin_url: z.string().optional(),
  phone: z.string().optional(),
  bio: z.string().optional(),
  segment: z.string().optional(),
  company_name: z.string().optional(),
  current_role: z.string().optional(),
  years_experience: z.string().optional(),
  industry: z.string().optional(),
  background_tags: z.array(z.string()).optional(),
  prior_startup_exp: z.string().optional(),
  ai_familiarity: z.number().optional(),
  program_goals: z.string().optional(),
  // Idea fields
  startup_name: z.string().optional(),
  one_liner: z.string().optional(),
  problem_statement: z.string().optional(),
  target_customer: z.string().optional(),
  idea_stage: z.string().optional(),
  ai_fit: z.array(z.string()).optional(),
  biggest_challenge: z.string().optional(),
  motivation_score: z.number().optional(),
  additional_notes: z.string().optional(),
  intro_video_url: z.string().optional(),
  // Faculty-specific
  work_experience_data: z.record(z.string(), z.any()).optional(),
});

export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Look up internal user UUID
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, role, approval_status')
      .eq('clerk_id', clerkId)
      .single();

    if (userError || !user) {
      return NextResponse.json({ error: 'User sync pending' }, { status: 400 });
    }

    const body = await req.json();
    const parsed = ApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.issues }, { status: 400 });
    }
    const data = parsed.data;

    // Build work_experience JSONB — combines student and faculty fields
    const work_experience = data.role === 'faculty'
      ? (data.work_experience_data || {})
      : {
          company_name: data.company_name,
          current_role: data.current_role,
          years_experience: data.years_experience,
          industry: data.industry,
          background_tags: data.background_tags,
          prior_startup_exp: data.prior_startup_exp,
          ai_familiarity: data.ai_familiarity,
          program_goals: data.program_goals,
          linkedin_url: data.linkedin_url,
        };

    const idea_data = {
      startup_name: data.startup_name,
      one_liner: data.one_liner,
      problem_statement: data.problem_statement,
      target_customer: data.target_customer,
      idea_stage: data.idea_stage,
      ai_fit: data.ai_fit,
      biggest_challenge: data.biggest_challenge,
      motivation_score: data.motivation_score,
      additional_notes: data.additional_notes,
      intro_video_url: data.intro_video_url,
    };

    const profile_data = {
      full_name: `${data.first_name} ${data.last_name}`.trim(),
      phone: data.phone,
      bio: data.bio,
      location: [data.city, data.country].filter(Boolean).join(', '),
      linkedin: data.linkedin_url,
      ...work_experience,
      ...idea_data,
    };

    // Insert application
    const { data: application, error: appError } = await supabase
      .from('applications')
      .insert({
        user_id: user.id,
        program_id: data.program_id || null,
        first_name: data.first_name,
        last_name: data.last_name,
        country: data.country,
        city: data.city,
        segment: data.segment,
        work_experience,
        idea_data,
        status: 'new',
      })
      .select()
      .single();

    if (appError) {
      console.error('Application insert error:', appError);
      throw appError;
    }

    // Enroll student or faculty in program (if program_id provided)
    if (data.program_id && data.role !== 'admin') {
      await supabase
        .from('program_enrollments')
        .upsert({
          user_id: user.id,
          program_id: data.program_id,
          role: data.role === 'faculty' ? 'faculty' : 'student',
          can_create_workbooks: false,
          can_review_workbooks: false,
        }, { onConflict: 'user_id,program_id' });
    }

    // Update user: role + approval status + onboarding_completed
    const isAdmin = data.role === 'admin';
    await supabase
      .from('users')
      .update({
        role: data.role,
        full_name: `${data.first_name} ${data.last_name}`.trim(),
        approval_status: isAdmin ? 'approved' : 'pending',
        onboarding_completed: true,
        profile_data: data.role === 'user' ? profile_data : undefined,
      })
      .eq('id', user.id);

    return NextResponse.json({ success: true, application });

  } catch (error: any) {
    console.error('Application submission error:', error);
    if (error?.code) {
      return NextResponse.json({ error: `Database error: ${error.message}` }, { status: 500 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

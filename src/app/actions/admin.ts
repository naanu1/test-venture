"use server";
/**
 * app/actions/admin.ts
 * 
 * Server Actions for the Admin module.
 * All functions require admin role verification before executing.
 * 
 * Functions:
 * - getPendingUsersAction: fetch all pending approval users + faculty
 * - approveUserAction: approve user → triggers AI V1 for students
 * - rejectUserAction: reject a user/faculty application
 * - approveFacultyAction: approve faculty with permission toggles
 * - getAllUsersAction: fetch all users with progress data for tracking
 * - getUserDetailAction: full detail for one user (application + workbooks + venture)
 * - reviewWorkbookAction: admin marks workbook as reviewed → triggers AI V2
 */
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { revalidatePath } from 'next/cache';
import { generateVentureContentAction } from './ai';

// Helper: verify caller is admin
async function checkAdmin() {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');
  const { data: user } = await supabase
    .from('users')
    .select('id, role')
    .eq('clerk_id', userId)
    .single();
  if (!user || user.role !== 'admin') throw new Error('Forbidden: Admin only');
  return user;
}

// --- FETCH PENDING APPLICATIONS ---
export async function getPendingUsersAction() {
  await checkAdmin();
  const { data, error } = await supabase
    .from('users')
    .select(`
      id, full_name, email, role, created_at,
      applications ( id, idea_data, work_experience, segment, country, city, program_id, status )
    `)
    .eq('approval_status', 'pending')
    .order('created_at', { ascending: false });
  if (error) throw new Error('Failed to fetch pending users');
  return data || [];
}

// --- APPROVE USER (STUDENT ROLE) → triggers AI V1 ---
export async function approveUserAction(userId: string) {
  await checkAdmin();

  // 1. Set user as approved
  const { error: updateErr } = await supabase
    .from('users')
    .update({ approval_status: 'approved' })
    .eq('id', userId);
  if (updateErr) throw new Error('Failed to approve user');

  // 1b. Fetch application and insert program enrollment
  const { data: application } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', userId)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .single();

  if (application?.program_id) {
    await supabase.from('program_enrollments').upsert({
      user_id: userId,
      program_id: application.program_id,
      role: 'student'
    }, { onConflict: 'user_id, program_id' });
  }

  // 2. Fetch user data for AI V1 context

  const { data: userRecord } = await supabase
    .from('users')
    .select('full_name, email')
    .eq('id', userId)
    .single();

  if (application) {
    try {
      // Build rich context from all user data for AI V1
      const ideaData = application.idea_data || {};
      const workExp = application.work_experience || {};

      const richContext = {
        user_name: userRecord?.full_name || 'Unknown',
        startup_name: ideaData.startup_name || 'Unnamed Startup',
        one_liner: ideaData.one_liner || '',
        problem_statement: ideaData.problem_statement || '',
        target_customer: ideaData.target_customer || '',
        idea_stage: ideaData.idea_stage || 'concept',
        biggest_challenge: ideaData.biggest_challenge || '',
        country: application.country || '',
        industry: workExp.industry || '',
        current_role: workExp.current_role || '',
        segment: application.segment || 'founder',
      };

      // Create or update venture record with this context
      const { data: existingVenture } = await supabase
        .from('ventures')
        .select('id')
        .eq('user_id', userId)
        .single();

      let ventureId: string;

      if (existingVenture) {
        ventureId = existingVenture.id;
        // Update with better name from application
        await supabase.from('ventures').update({
          name: richContext.startup_name,
          description: richContext.one_liner,
        }).eq('id', ventureId);
      } else {
        // Create new venture from application data
        const { data: newVenture } = await supabase
          .from('ventures')
          .insert({
            user_id: userId,
            name: richContext.startup_name,
            description: richContext.one_liner || richContext.problem_statement,
            stage: richContext.idea_stage,
            ai_version: 0,
          })
          .select()
          .single();
        ventureId = newVenture!.id;
      }

      // Fire AI V1 in background (don't await all, but do the fast ones)
      // Generate all 3 analyses with full rich context
      await Promise.allSettled([
        generateVentureContentAction(ventureId, 'canvas', richContext),
        generateVentureContentAction(ventureId, 'personas', richContext),
        generateVentureContentAction(ventureId, 'validation', richContext),
      ]);

      // Mark venture AI version as V1
      await supabase.from('ventures').update({ ai_version: 1 }).eq('id', ventureId);

    } catch (aiErr) {
      console.error('AI V1 generation failed for user:', userId, aiErr);
      // Don't fail the approval if AI fails
    }
  }

  revalidatePath('/admin');
  return { success: true };
}

// --- APPROVE FACULTY (with permission toggles) ---
export async function approveFacultyAction(
  userId: string,
  permissions: { can_create_workbooks: boolean; can_review_workbooks: boolean }
) {
  await checkAdmin();

  // Approve faculty
  await supabase.from('users').update({ approval_status: 'approved' }).eq('id', userId);

  // Set permissions on all their program_enrollments
  await supabase
    .from('program_enrollments')
    .update({
      can_create_workbooks: permissions.can_create_workbooks,
      can_review_workbooks: permissions.can_review_workbooks,
    })
    .eq('user_id', userId);

  revalidatePath('/admin');
  return { success: true };
}

// --- REJECT USER ---
export async function rejectUserAction(userId: string) {
  await checkAdmin();
  const { error } = await supabase
    .from('users')
    .update({ approval_status: 'rejected' })
    .eq('id', userId);
  if (error) throw new Error('Failed to reject user');
  revalidatePath('/admin');
  return { success: true };
}

// --- GET ALL USERS WITH PROGRESS (for admin tracking) ---
export async function getAllUsersAction() {
  await checkAdmin();

  const { data, error } = await supabase
    .from('users')
    .select(`
      id, full_name, email, role, approval_status, created_at, last_active,
      program_enrollments ( program_id, programs ( name, type ) ),
      ventures ( id, validation_score, readiness_score, ai_version ),
      workbooks ( id, status, day_number )
    `)
    .in('role', ['user', 'faculty'])
    .order('created_at', { ascending: false });

  if (error) throw new Error('Failed to fetch users');
  return data || [];
}

// --- GET FULL USER DETAIL ---
export async function getUserDetailAction(userId: string) {
  await checkAdmin();

  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  const { data: application } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', userId)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .single();

  const { data: venture } = await supabase
    .from('ventures')
    .select('*')
    .eq('user_id', userId)
    .single();

  const { data: workbooks } = await supabase
    .from('workbooks')
    .select('*, workbook_templates(title, day_number)')
    .eq('user_id', userId)
    .order('day_number', { ascending: true });

  return { user, application, venture, workbooks: workbooks || [] };
}

// --- REVIEW WORKBOOK (Admin marks as reviewed → triggers AI V2) ---
export async function reviewWorkbookAction(workbookId: string) {
  await checkAdmin();

  // 1. Mark workbook as completed
  const { data: workbook, error } = await supabase
    .from('workbooks')
    .update({ status: 'completed' })
    .eq('id', workbookId)
    .select('user_id, venture_id, sections_data, day_number')
    .single();

  if (error || !workbook) throw new Error('Failed to update workbook status');

  // 2. Trigger AI V2: update venture with combined workbook context
  try {
    const { data: venture } = await supabase
      .from('ventures')
      .select('*')
      .eq('id', workbook.venture_id)
      .single();

    const { data: allWorkbooks } = await supabase
      .from('workbooks')
      .select('sections_data, day_number, status')
      .eq('user_id', workbook.user_id)
      .eq('status', 'completed');

    if (venture) {
      // Build context with workbook answers
      const workbookSummary = (allWorkbooks || []).map(wb => 
        `Day ${wb.day_number}: ${JSON.stringify(wb.sections_data).slice(0, 300)}`
      ).join('\n');

      const enrichedContext = {
        ...venture,
        workbook_answers: workbookSummary,
        completed_days: allWorkbooks?.length || 0,
      };

      // Run validation update with enriched context
      await generateVentureContentAction(venture.id, 'validation', enrichedContext);

      // Increment AI version
      const newVersion = (venture.ai_version || 1) + 1;
      
      // Snapshot to history
      await supabase.from('ventures').update({
        ai_version: newVersion,
        ai_analysis_history: [
          ...(venture.ai_analysis_history || []),
          {
            version: newVersion,
            timestamp: new Date().toISOString(),
            trigger: `workbook_day_${workbook.day_number}_reviewed`,
            validation_score: venture.validation_score,
            readiness_score: venture.readiness_score,
          }
        ]
      }).eq('id', venture.id);
    }
  } catch (aiErr) {
    console.error('AI V2 failed for workbook review:', workbookId, aiErr);
    // Don't throw — workbook is still marked complete
  }

  revalidatePath('/admin');
  revalidatePath('/user/syllabus', 'layout');
  revalidatePath('/faculty');
  return { success: true };
}

// --- GET WORKBOOK SUBMISSIONS FOR A PROGRAM (admin view) ---
export async function getProgramWorkbooksAction(programId: string) {
  await checkAdmin();

  const { data, error } = await supabase
    .from('workbooks')
    .select(`
      id, status, day_number, activity_name, created_at, updated_at, sections_data,
      users ( full_name, email ),
      workbook_templates ( title, day_number )
    `)
    .order('day_number', { ascending: true });

  if (error) throw new Error('Failed to fetch workbooks');
  return data || [];
}

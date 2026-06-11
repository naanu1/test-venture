"use server";
/**
 * modules/admin/actions.ts
 *
 * Server Actions for the Admin module.
 * All functions require admin role verification before executing.
 *
 * Functions:
 * - getPendingUsersAction: fetch all pending approval users + faculty
 * - approveUserAction: approve user → triggers AI V1 for students
 * - rejectUserAction: reject a user/faculty application
 * - approveFacultyAction: approve faculty with permission toggles + creates enrollment
 * - getAllUsersAction: fetch all users with progress data for tracking
 * - getUserDetailAction: full detail for one user (application + workbooks + venture)
 * - reviewWorkbookAction: admin marks workbook as reviewed → triggers AI V2
 * - getProgramWorkbooksAction: get all workbook submissions for a program
 */
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { revalidatePath } from 'next/cache';
import { generateVentureContentAction } from '@/modules/ai/actions';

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

  // Mark application accepted — initial AI requires explicit admin approval
  if (application) {
    await supabase.from('applications').update({
      status: 'accepted',
      journey_stage: 'accepted',
      allow_initial_ai: false,
      updated_at: new Date().toISOString(),
    }).eq('id', application.id);
  }

  // Create venture shell only — AI V1 runs when admin clicks "Run Initial AI Analysis"
  const { data: userRecord } = await supabase
    .from('users')
    .select('full_name, email')
    .eq('id', userId)
    .single();

  if (application) {
    try {
      const ideaData = application.idea_data || {};
      const { data: existingVenture } = await supabase
        .from('ventures')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (!existingVenture) {
        await supabase.from('ventures').insert({
          user_id: userId,
          name: ideaData.startup_name || 'My Venture',
          description: ideaData.one_liner || ideaData.problem_statement || '',
          stage: ideaData.idea_stage || 'idea',
          ai_version: 0,
        });
      }
    } catch (err) {
      console.error('Venture shell creation failed:', userId, err);
    }
  }

  revalidatePath('/admin');
  return { success: true };
}

/** Admin explicitly allows + runs initial AI analysis (V1). */
export async function runInitialAiAnalysisAction(userId: string) {
  await checkAdmin();

  const { data: application } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', userId)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .single();

  if (!application) throw new Error('No application found for this user.');
  if (application.initial_ai_completed) throw new Error('Initial AI analysis already completed.');

  await supabase.from('applications').update({
    allow_initial_ai: true,
    updated_at: new Date().toISOString(),
  }).eq('id', application.id);

  const { data: userRecord } = await supabase
    .from('users')
    .select('full_name, email')
    .eq('id', userId)
    .single();

  if (application) {
    try {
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

      const { data: existingVenture } = await supabase
        .from('ventures')
        .select('id')
        .eq('user_id', userId)
        .single();

      let ventureId: string;

      if (existingVenture) {
        ventureId = existingVenture.id;
        await supabase.from('ventures').update({
          name: richContext.startup_name,
          description: richContext.one_liner,
        }).eq('id', ventureId);
      } else {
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

      await Promise.allSettled([
        generateVentureContentAction(ventureId, 'canvas', richContext),
        generateVentureContentAction(ventureId, 'personas', richContext),
        generateVentureContentAction(ventureId, 'validation', richContext),
      ]);

      await supabase.from('ventures').update({ ai_version: 1 }).eq('id', ventureId);
      await supabase.from('applications').update({
        initial_ai_completed: true,
        initial_ai_completed_at: new Date().toISOString(),
        journey_stage: 'enrolled',
      }).eq('id', application.id);

    } catch (aiErr) {
      console.error('AI V1 generation failed for user:', userId, aiErr);
      throw new Error('AI analysis failed. Please try again.');
    }
  }

  revalidatePath('/admin');
  revalidatePath('/user/dashboard');
  revalidatePath('/user/my-progress');
  revalidatePath('/user/idea-analysis');
  return { success: true };
}

// --- APPROVE FACULTY (admin assigns programme — faculty cannot trigger workbook AI) ---
export async function approveFacultyAction(
  userId: string,
  options?: { programId?: string; can_create_workbooks?: boolean }
) {
  await checkAdmin();

  await supabase.from('users').update({ approval_status: 'approved' }).eq('id', userId);

  const programId = options?.programId;

  if (!programId) {
    const { data: application } = await supabase
      .from('applications')
      .select('program_id')
      .eq('user_id', userId)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (application?.program_id) {
      await supabase.from('program_enrollments').upsert({
        user_id: userId,
        program_id: application.program_id,
        role: 'faculty',
        can_create_workbooks: options?.can_create_workbooks ?? false,
        can_review_workbooks: false,
      }, { onConflict: 'user_id, program_id' });
    }
  } else {
    await supabase.from('program_enrollments').upsert({
      user_id: userId,
      program_id: programId,
      role: 'faculty',
      can_create_workbooks: options?.can_create_workbooks ?? false,
      can_review_workbooks: false,
    }, { onConflict: 'user_id, program_id' });
  }

  revalidatePath('/admin');
  revalidatePath('/admin/faculty');
  revalidatePath('/faculty');
  return { success: true };
}

export async function getFacultyManagementDataAction() {
  await checkAdmin();

  const [{ data: allFaculty }, { data: programs }, { data: allEnrollments }] = await Promise.all([
    supabase
      .from('users')
      .select(`
        id, full_name, email, approval_status, created_at, last_active,
        applications ( id, status, work_experience, submitted_at )
      `)
      .eq('role', 'faculty')
      .order('created_at', { ascending: false }),
    supabase
      .from('programs')
      .select('id, name, type, published, status, syllabus_id, syllabi ( id, name, status )')
      .order('name', { ascending: true }),
    supabase
      .from('program_enrollments')
      .select(`
        user_id, program_id, role, can_create_workbooks,
        programs ( id, name, type, syllabus_id, syllabi ( id, name, status ) )
      `)
      .eq('role', 'faculty'),
  ]);

  const { data: studentEnrollments } = await supabase
    .from('program_enrollments')
    .select('program_id')
    .eq('role', 'student');

  const studentsByProgram: Record<string, number> = {};
  (studentEnrollments || []).forEach(e => {
    studentsByProgram[e.program_id] = (studentsByProgram[e.program_id] || 0) + 1;
  });

  const faculty = (allFaculty || []).map(f => {
    const enrollments = (allEnrollments || []).filter(e => e.user_id === f.id);
    return {
      ...f,
      enrollments,
      studentCount: enrollments.reduce(
        (sum, e) => sum + (studentsByProgram[e.program_id] || 0), 0
      ),
    };
  });

  faculty.sort((a, b) => {
    if (a.approval_status === 'pending' && b.approval_status !== 'pending') return -1;
    if (b.approval_status === 'pending' && a.approval_status !== 'pending') return 1;
    return 0;
  });

  return { faculty, programs: programs || [], studentsByProgram };
}

export async function assignFacultyToProgramAction(facultyUserId: string, programId: string) {
  await checkAdmin();

  const { data: faculty } = await supabase
    .from('users')
    .select('id, role, approval_status')
    .eq('id', facultyUserId)
    .single();
  if (!faculty || faculty.role !== 'faculty') throw new Error('User is not faculty');

  const { data: program } = await supabase
    .from('programs')
    .select('id, name')
    .eq('id', programId)
    .single();
  if (!program) throw new Error('Programme not found');

  if (faculty.approval_status !== 'approved') {
    await supabase.from('users').update({ approval_status: 'approved' }).eq('id', facultyUserId);
  }

  await supabase.from('program_enrollments').upsert({
    user_id: facultyUserId,
    program_id: programId,
    role: 'faculty',
    can_create_workbooks: false,
    can_review_workbooks: false,
  }, { onConflict: 'user_id, program_id' });

  revalidatePath('/admin/faculty');
  revalidatePath('/faculty');
  return { success: true, programName: program.name };
}

export async function removeFacultyFromProgramAction(facultyUserId: string, programId: string) {
  await checkAdmin();

  await supabase
    .from('program_enrollments')
    .delete()
    .eq('user_id', facultyUserId)
    .eq('program_id', programId)
    .eq('role', 'faculty');

  revalidatePath('/admin/faculty');
  revalidatePath('/faculty');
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
      workbooks!workbooks_user_id_fkey ( id, status, day_number, activity_name, activity_id, submitted_at, template_id ),
      applications ( id, initial_ai_completed, allow_initial_ai, journey_stage, status )
    `)
    .in('role', ['user', 'faculty'])
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[getAllUsersAction]', error);
    throw new Error(`Failed to fetch users: ${error.message}`);
  }
  return data || [];
}

// --- GET FULL USER DETAIL ---
export async function getUserDetailAction(userId: string) {
  await checkAdmin();

  const { data: user } = await supabase.from('users').select('*').eq('id', userId).single();

  const { data: application } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', userId)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .single();

  const { data: venture } = await supabase.from('ventures').select('*').eq('user_id', userId).single();

  const { data: workbooks } = await supabase
    .from('workbooks')
    .select('*, workbook_templates(title, day_number)')
    .eq('user_id', userId)
    .order('day_number', { ascending: true });

  return { user, application, venture, workbooks: workbooks || [] };
}

// --- REVIEW WORKBOOK (Admin transitions status → AI V2 only on approved) ---
export async function reviewWorkbookAction(
  workbookId: string,
  newStatus: 'in_review' | 'approved' | 'rejected' = 'approved',
  reviewerNotes?: string
) {
  await checkAdmin();

  const { data: adminUser } = await supabase
    .from('users')
    .select('id')
    .eq('role', 'admin')
    .limit(1)
    .single();

  const { data: workbook, error } = await supabase
    .from('workbooks')
    .update({
      status: newStatus,
      reviewed_at: new Date().toISOString(),
      reviewed_by: adminUser?.id || null,
      reviewer_notes: reviewerNotes || null,
    })
    .eq('id', workbookId)
    .select('user_id, venture_id, sections_data, day_number, activity_name, status')
    .single();

  if (error || !workbook) throw new Error('Failed to update workbook status');

  if (newStatus === 'approved') {
    try {
      const { data: venture } = await supabase
        .from('ventures')
        .select('*')
        .eq('id', workbook.venture_id)
        .single();

      const { data: allWorkbooks } = await supabase
        .from('workbooks')
        .select('sections_data, day_number, status, activity_name')
        .eq('user_id', workbook.user_id)
        .in('status', ['approved', 'completed']);

      if (venture) {
        const workbookSummary = (allWorkbooks || []).map(wb =>
          `${wb.activity_name || `Day ${wb.day_number}`}: ${JSON.stringify(wb.sections_data).slice(0, 300)}`
        ).join('\n');

        const enrichedContext = {
          ...venture,
          workbook_answers: workbookSummary,
          completed_days: allWorkbooks?.length || 0,
        };

        await generateVentureContentAction(venture.id, 'validation', enrichedContext);

        const newVersion = (venture.ai_version || 1) + 1;
        await supabase.from('ventures').update({
          ai_version: newVersion,
          ai_analysis_history: [
            ...(venture.ai_analysis_history || []),
            {
              version: newVersion,
              timestamp: new Date().toISOString(),
              trigger: `workbook_${workbook.activity_name || workbook.day_number}_approved`,
              validation_score: venture.validation_score,
              readiness_score: venture.readiness_score,
            }
          ]
        }).eq('id', venture.id);
      }
    } catch (aiErr) {
      console.error('AI V2 failed for workbook review:', workbookId, aiErr);
    }
  }

  revalidatePath('/admin');
  revalidatePath('/user/syllabus', 'layout');
  revalidatePath('/user/my-progress');
  revalidatePath('/user/dashboard');
  revalidatePath('/user/idea-analysis');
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
      users!workbooks_user_id_fkey ( full_name, email ),
      workbook_templates ( title, day_number )
    `)
    .order('day_number', { ascending: true });

  if (error) throw new Error('Failed to fetch workbooks');
  return data || [];
}

// --- ADMIN DASHBOARD STATS ---
export async function getAdminStatsAction() {
  await checkAdmin();

  const [
    usersRes,
    venturesRes,
    workbooksRes,
    programsRes,
    applicationsRes,
  ] = await Promise.all([
    supabase.from('users').select('id, role, approval_status, last_active, email, created_at').in('role', ['user', 'faculty']),
    supabase.from('ventures').select('id, pitch_status, validation_score, created_at'),
    supabase.from('workbooks').select('id, status, day_number, submitted_at, user_id'),
    supabase.from('programs').select('id, status'),
    supabase.from('applications').select('id, status, initial_ai_completed, journey_stage'),
  ]);

  const users = usersRes.data || [];
  const ventures = venturesRes.data || [];
  const workbooks = workbooksRes.data || [];
  const programs = programsRes.data || [];
  const applications = applicationsRes.data || [];

  const now = Date.now();
  const dayAgo = now - 24 * 60 * 60 * 1000;
  const activeTodayUsers = users.filter(u =>
    u.last_active && new Date(u.last_active).getTime() > dayAgo
  );

  const students = users.filter(u => u.role === 'user');
  const pendingApprovals = users.filter(u => u.approval_status === 'pending').length;
  const pitchesSubmitted = ventures.filter(v => v.pitch_status === 'submitted' || v.pitch_status === 'reviewed').length;

  const workbookByStatus = workbooks.reduce((acc: Record<string, number>, w) => {
    acc[w.status] = (acc[w.status] || 0) + 1;
    return acc;
  }, {});

  const weekEngagement: Record<number, Set<string>> = {};
  workbooks.forEach(w => {
    if (w.day_number && w.user_id) {
      if (!weekEngagement[w.day_number]) weekEngagement[w.day_number] = new Set();
      weekEngagement[w.day_number].add(w.user_id);
    }
  });

  return {
    totalUsers: students.length,
    totalFaculty: users.filter(u => u.role === 'faculty').length,
    totalVentures: ventures.length,
    pendingApprovals,
    activeToday: activeTodayUsers.length,
    activeTodayUsers: activeTodayUsers.map(u => ({ email: u.email })),
    pitchesSubmitted,
    workbookSubmitted: workbookByStatus.submitted || 0,
    workbookApproved: (workbookByStatus.approved || 0) + (workbookByStatus.completed || 0),
    workbookInReview: workbookByStatus.in_review || 0,
    workbookDraft: workbookByStatus.draft || 0,
    initialAiCompleted: applications.filter(a => a.initial_ai_completed).length,
    totalPrograms: programs.length,
    activePrograms: programs.filter(p => p.status === 'published' || p.status === 'active').length,
    weekEngagement: Object.fromEntries(
      Object.entries(weekEngagement).map(([day, set]) => [day, set.size])
    ),
    avgValidationScore: ventures.length
      ? Math.round(ventures.reduce((s, v) => s + (v.validation_score || 0), 0) / ventures.length)
      : 0,
  };
}

// --- ALL MEMBERS (students + faculty) for Manage Users ---
export async function getAllMembersAction() {
  await checkAdmin();

  const { data, error } = await supabase
    .from('users')
    .select(`
      id, full_name, email, role, approval_status, created_at, last_active, profile_data,
      applications (
        id, first_name, last_name, status, country, city, segment,
        work_experience, idea_data, program_id, submitted_at, updated_at,
        journey_stage, initial_ai_completed, allow_initial_ai,
        programs ( name, type )
      ),
      program_enrollments ( program_id, role, programs ( name, type ) ),
      ventures ( id, name, validation_score, readiness_score, ai_version, stage, pitch_status, lean_canvas, personas, ai_analysis_history ),
      workbooks!workbooks_user_id_fkey ( id, status, day_number, activity_name, submitted_at, template_id )
    `)
    .in('role', ['user', 'faculty'])
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch members: ${error.message}`);
  return data || [];
}

/** @deprecated use getAllMembersAction */
export async function getApplicantsAction() {
  return getAllMembersAction();
}

// --- ALL VENTURES (admin browse) ---
export async function getAllVenturesAdminAction() {
  await checkAdmin();

  const { data, error } = await supabase
    .from('ventures')
    .select(`
      id, name, description, stage, validation_score, readiness_score,
      ai_version, pitch_status, pitch_video_url, pitch_deck_url, pitch_summary,
      created_at, lean_canvas, personas, business_model, gtm,
      ai_analysis_history, user_id,
      users ( id, full_name, email )
    `)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch ventures: ${error.message}`);
  return data || [];
}

export async function getVentureDetailAction(ventureId: string) {
  await checkAdmin();

  const { data: venture, error } = await supabase
    .from('ventures')
    .select(`*, users ( id, full_name, email, approval_status )`)
    .eq('id', ventureId)
    .single();

  if (error || !venture) throw new Error('Venture not found');

  const [{ data: application }, { data: workbooks }] = await Promise.all([
    supabase
      .from('applications')
      .select('idea_data, journey_stage, initial_ai_completed')
      .eq('user_id', venture.user_id)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('workbooks')
      .select('id, status, day_number, activity_name, submitted_at, template_id')
      .eq('user_id', venture.user_id)
      .order('day_number', { ascending: true }),
  ]);

  return { venture: { ...venture, workbooks: workbooks || [] }, application };
}

// --- UPDATE APPLICATION STATUS (with journey sync) ---
export async function updateApplicationStatusAction(
  applicationId: string,
  status: 'new' | 'reviewed' | 'accepted' | 'rejected',
  userId?: string
) {
  await checkAdmin();

  const journeyMap: Record<string, string> = {
    new: 'applied',
    reviewed: 'reviewed',
    accepted: 'accepted',
    rejected: 'applied',
  };

  const { data: app, error } = await supabase
    .from('applications')
    .update({
      status,
      journey_stage: journeyMap[status],
      updated_at: new Date().toISOString(),
    })
    .eq('id', applicationId)
    .select('user_id')
    .single();

  if (error) throw new Error('Failed to update application status');

  const targetUserId = userId || app?.user_id;
  if (targetUserId) {
    if (status === 'accepted') {
      await supabase.from('users').update({ approval_status: 'approved' }).eq('id', targetUserId);
      const { data: application } = await supabase
        .from('applications')
        .select('*')
        .eq('id', applicationId)
        .single();
      if (application?.program_id) {
        await supabase.from('program_enrollments').upsert({
          user_id: targetUserId,
          program_id: application.program_id,
          role: 'student',
        }, { onConflict: 'user_id, program_id' });
      }
      const ideaData = application?.idea_data || {};
      const { data: existingVenture } = await supabase
        .from('ventures')
        .select('id')
        .eq('user_id', targetUserId)
        .maybeSingle();
      if (!existingVenture) {
        await supabase.from('ventures').insert({
          user_id: targetUserId,
          name: ideaData.startup_name || 'My Venture',
          description: ideaData.one_liner || ideaData.problem_statement || '',
          stage: ideaData.idea_stage || 'idea',
          ai_version: 0,
        });
      }
    } else if (status === 'rejected') {
      await supabase.from('users').update({ approval_status: 'rejected' }).eq('id', targetUserId);
    }
  }

  revalidatePath('/admin');
  revalidatePath('/admin/users');
  return { success: true };
}

// --- BATCH RUN INITIAL AI for approved users without V1 ---
export async function runBatchInitialAiAction() {
  await checkAdmin();

  const { data: apps } = await supabase
    .from('applications')
    .select('user_id')
    .eq('initial_ai_completed', false);

  const { data: approvedUsers } = await supabase
    .from('users')
    .select('id')
    .eq('role', 'user')
    .eq('approval_status', 'approved');

  const approvedIds = new Set((approvedUsers || []).map(u => u.id));
  const targets = (apps || []).filter(a => approvedIds.has(a.user_id));

  let success = 0;
  let failed = 0;
  for (const t of targets) {
    try {
      await runInitialAiAnalysisAction(t.user_id);
      success++;
    } catch {
      failed++;
    }
  }

  revalidatePath('/admin');
  return { success, failed, total: targets.length };
}

// --- PROGRAM PROGRESS (per-program stats + student progress) ---
export async function getProgramProgressAction() {
  await checkAdmin();

  const [programsRes, enrollmentsRes, templatesRes, workbooksRes, applicationsRes] = await Promise.all([
    supabase
      .from('programs')
      .select('id, name, type, status, published, start_date, end_date, max_participants, syllabus_id, syllabi(id, name, badge_label, status)')
      .order('created_at', { ascending: false }),
    supabase
      .from('program_enrollments')
      .select('program_id, user_id, role, users(id, full_name, email, approval_status)'),
    supabase
      .from('workbook_templates')
      .select('id, program_id, day_number, title, syllabus_data'),
    supabase
      .from('workbooks')
      .select('id, user_id, template_id, activity_id, status, day_number, activity_name, submitted_at'),
    supabase
      .from('applications')
      .select('user_id, program_id, journey_stage, initial_ai_completed, status'),
  ]);

  const programs = programsRes.data || [];
  const enrollments = enrollmentsRes.data || [];
  const templates = templatesRes.data || [];
  const workbooks = workbooksRes.data || [];
  const applications = applicationsRes.data || [];

  return programs.map(program => {
    const progEnrollments = enrollments.filter(e => e.program_id === program.id);
    const students = progEnrollments.filter(e => e.role === 'student');
    const faculty = progEnrollments.filter(e => e.role === 'faculty');
    const progTemplates = templates.filter(t => t.program_id === program.id);

    let totalActivities = 0;
    const days = progTemplates.map(t => {
      const activities = (t.syllabus_data as { activities?: unknown[] })?.activities || [];
      totalActivities += activities.length;
      return { id: t.id, day_number: t.day_number, title: t.title, activityCount: activities.length };
    });

    const studentIds = new Set(students.map(s => s.user_id));
    const progWorkbooks = workbooks.filter(w => studentIds.has(w.user_id));
    const submittedStatuses = ['submitted', 'in_review', 'approved', 'completed', 'pending'];

    const studentProgress = students.map(s => {
      const userWbs = progWorkbooks.filter(w => w.user_id === s.user_id);
      const app = applications.find(a => a.user_id === s.user_id && a.program_id === program.id)
        || applications.find(a => a.user_id === s.user_id);
      return {
        userId: s.user_id,
        name: (s.users as any)?.full_name || 'Unknown',
        email: (s.users as any)?.email || '',
        approvalStatus: (s.users as any)?.approval_status,
        workbooksSubmitted: userWbs.filter(w => submittedStatuses.includes(w.status)).length,
        workbooksApproved: userWbs.filter(w => w.status === 'approved' || w.status === 'completed').length,
        journeyStage: app?.journey_stage || 'applied',
        initialAiDone: app?.initial_ai_completed || false,
        applicationStatus: app?.status,
      };
    });

    return {
      id: program.id,
      name: program.name,
      type: program.type,
      status: program.status,
      published: program.published,
      startDate: program.start_date,
      endDate: program.end_date,
      maxParticipants: program.max_participants,
      syllabus: program.syllabi,
      days,
      stats: {
        students: students.length,
        faculty: faculty.length,
        syllabusDays: days.length,
        totalActivities,
        workbooksSubmitted: progWorkbooks.filter(w => submittedStatuses.includes(w.status)).length,
        workbooksApproved: progWorkbooks.filter(w => w.status === 'approved' || w.status === 'completed').length,
        pendingReview: progWorkbooks.filter(w => ['submitted', 'in_review', 'pending'].includes(w.status)).length,
        avgCompletionPct: totalActivities > 0 && students.length > 0
          ? Math.round(
              (progWorkbooks.filter(w => w.status === 'approved' || w.status === 'completed').length /
                (totalActivities * students.length)) * 100
            )
          : 0,
      },
      studentProgress,
    };
  });
}

// --- ALL WORKBOOKS with program/syllabus context ---
export async function getAllWorkbooksAdminAction() {
  await checkAdmin();

  const { data, error } = await supabase
    .from('workbooks')
    .select(`
      id, status, day_number, activity_id, activity_name, submitted_at, created_at, updated_at,
      sections_data, template_id, user_id, venture_id, reviewer_notes, reviewed_at,
      users!workbooks_user_id_fkey ( id, full_name, email ),
      workbook_templates ( id, title, day_number, program_id, programs ( id, name ) )
    `)
    .order('submitted_at', { ascending: false, nullsFirst: false })
    .order('updated_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch workbooks: ${error.message}`);

  const workbooks = data || [];
  const byStatus = workbooks.reduce((acc: Record<string, number>, w) => {
    acc[w.status] = (acc[w.status] || 0) + 1;
    return acc;
  }, {});

  const byProgram: Record<string, { name: string; count: number; pending: number }> = {};
  workbooks.forEach(w => {
    const prog = (w.workbook_templates as any)?.programs;
    const key = prog?.id || 'unassigned';
    const name = prog?.name || 'Unassigned';
    if (!byProgram[key]) byProgram[key] = { name, count: 0, pending: 0 };
    byProgram[key].count++;
    if (['submitted', 'in_review', 'pending'].includes(w.status)) byProgram[key].pending++;
  });

  const byDay: Record<number, number> = {};
  workbooks.forEach(w => {
    if (w.day_number) byDay[w.day_number] = (byDay[w.day_number] || 0) + 1;
  });

  return { workbooks, summary: { byStatus, byProgram, byDay, total: workbooks.length } };
}

export async function getAllSessionsAdminAction() {
  await checkAdmin();

  const { data, error } = await supabase
    .from('announcements')
    .select(`
      id, title, content, scheduled_at, meet_link, is_active, created_at, program_id,
      programs ( id, name, type ),
      users!announcements_faculty_id_fkey ( id, full_name, email )
    `)
    .order('scheduled_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch sessions: ${error.message}`);

  const sessions = data || [];
  const now = new Date();
  return {
    sessions,
    stats: {
      total: sessions.length,
      upcoming: sessions.filter(s => s.scheduled_at && new Date(s.scheduled_at) >= now && s.is_active !== false).length,
      active: sessions.filter(s => s.is_active !== false).length,
      hidden: sessions.filter(s => s.is_active === false).length,
    },
  };
}

export async function getFacultyDetailAdminAction(facultyUserId: string) {
  await checkAdmin();

  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('id', facultyUserId)
    .eq('role', 'faculty')
    .single();
  if (!user) throw new Error('Faculty member not found');

  const [
    { data: application },
    { data: enrollments },
    { data: sessions },
  ] = await Promise.all([
    supabase.from('applications').select('*').eq('user_id', facultyUserId).order('submitted_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('program_enrollments').select(`
      program_id, created_at,
      programs ( id, name, type, description, syllabus_id, syllabi ( id, name, status, badge_label ) )
    `).eq('user_id', facultyUserId).eq('role', 'faculty'),
    supabase.from('announcements').select(`
      id, title, content, scheduled_at, meet_link, is_active, created_at,
      programs ( name, type )
    `).eq('faculty_id', facultyUserId).order('scheduled_at', { ascending: false, nullsFirst: false }),
  ]);

  const programIds = (enrollments || []).map(e => e.program_id);
  let students: unknown[] = [];

  if (programIds.length > 0) {
    const { data: studentEnrollments } = await supabase
      .from('program_enrollments')
      .select(`
        user_id, program_id,
        users!program_enrollments_user_id_fkey ( id, full_name, email, last_active, approval_status ),
        programs ( name, type )
      `)
      .in('program_id', programIds)
      .eq('role', 'student');

    students = studentEnrollments || [];
  }

  const now = new Date();
  const sessionList = sessions || [];

  return {
    user,
    application,
    enrollments: enrollments || [],
    sessions: sessionList,
    students,
    stats: {
      programmeCount: (enrollments || []).length,
      studentCount: students.length,
      sessionCount: sessionList.length,
      upcomingSessions: sessionList.filter(s => s.scheduled_at && new Date(s.scheduled_at) >= now).length,
    },
  };
}

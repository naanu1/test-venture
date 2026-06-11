'use server';

import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { computeSyllabusProgress } from '@/modules/member/lib/syllabusProgress';

async function checkAdmin() {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');
  const { data: user } = await supabase.from('users').select('id, role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'admin') throw new Error('Forbidden');
  return user;
}

async function checkFacultyForStudent(facultyId: string, studentUserId: string) {
  const { data: facultyEnrollments } = await supabase
    .from('program_enrollments')
    .select('program_id')
    .eq('user_id', facultyId)
    .eq('role', 'faculty');
  const programIds = (facultyEnrollments || []).map(e => e.program_id);
  if (programIds.length === 0) throw new Error('No programme assigned');

  const { data: studentEnrollment } = await supabase
    .from('program_enrollments')
    .select('program_id')
    .eq('user_id', studentUserId)
    .eq('role', 'student')
    .in('program_id', programIds)
    .limit(1)
    .maybeSingle();
  if (!studentEnrollment) throw new Error('Student not in your programme');
}

/** Full member profile for admin or faculty monitoring panels. */
export async function getMemberDetailAction(memberUserId: string, viewerRole: 'admin' | 'faculty') {
  if (viewerRole === 'admin') {
    await checkAdmin();
  } else {
    const { userId } = await auth();
    if (!userId) throw new Error('Unauthorized');
    const { data: faculty } = await supabase.from('users').select('id, role').eq('clerk_id', userId).single();
    if (!faculty || faculty.role !== 'faculty') throw new Error('Forbidden');
    await checkFacultyForStudent(faculty.id, memberUserId);
  }

  const [
    { data: user },
    { data: application },
    { data: venture },
    { data: enrollments },
    { data: workbooks },
  ] = await Promise.all([
    supabase.from('users').select('*').eq('id', memberUserId).single(),
    supabase.from('applications').select('*, programs(id, name, type, syllabus_id, syllabi(id, name, status, badge_label))').eq('user_id', memberUserId).order('submitted_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('ventures').select('*').eq('user_id', memberUserId).maybeSingle(),
    supabase.from('program_enrollments').select(`
      program_id, role, created_at,
      programs ( id, name, type, description, status, syllabus_id, syllabi ( id, name, status, badge_label, subtitle, description ) )
    `).eq('user_id', memberUserId).eq('role', 'student'),
    supabase.from('workbooks').select('id, template_id, activity_id, status, day_number, activity_name, submitted_at, sections_data, reviewer_notes').eq('user_id', memberUserId),
  ]);

  if (!user) throw new Error('Member not found');

  type ProgrammeSource = { program_id: string; programs?: unknown; created_at?: string | null };
  let programmeSources: ProgrammeSource[] = (enrollments || []).filter((e: { program_id?: string }) => e.program_id) as ProgrammeSource[];

  if (programmeSources.length === 0 && application?.program_id) {
    let prog = application.programs;
    if (!prog) {
      const { data } = await supabase
        .from('programs')
        .select('id, name, type, description, status, syllabus_id, syllabi ( id, name, status, badge_label, subtitle, description )')
        .eq('id', application.program_id)
        .single();
      prog = data;
    }
    if (prog) {
      programmeSources = [{ program_id: application.program_id, programs: prog, created_at: application.submitted_at }];
    }
  }

  const programIds = programmeSources.map(e => e.program_id);

  let sessions: unknown[] = [];
  if (programIds.length > 0) {
    const { data: ann } = await supabase
      .from('announcements')
      .select(`
        id, title, content, scheduled_at, meet_link, is_active, created_at,
        programs ( name, type ),
        users!announcements_faculty_id_fkey ( full_name, email )
      `)
      .in('program_id', programIds)
      .order('scheduled_at', { ascending: false, nullsFirst: false });
    sessions = ann || [];
  }

  const programmes = await Promise.all(
    programmeSources.map(async (enrollment) => {
      const programId = enrollment.program_id;
      const program = enrollment.programs as { name?: string; type?: string; syllabi?: unknown } | undefined;
      const { data: templates } = await supabase
        .from('workbook_templates')
        .select('id, title, day_number, syllabus_data')
        .eq('program_id', programId)
        .order('day_number', { ascending: true });

      const progress = computeSyllabusProgress(templates || [], workbooks || []);
      return {
        programId,
        name: program?.name || 'Programme',
        type: program?.type,
        syllabus: program?.syllabi,
        enrolledAt: enrollment.created_at,
        progress,
      };
    })
  );

  const primaryProgramme = programmes[0];

  return {
    user,
    application,
    venture,
    programmes,
    primaryProgramme,
    sessions,
    workbooks: workbooks || [],
    stats: {
      validationScore: venture?.validation_score,
      readinessScore: venture?.readiness_score,
      aiVersion: venture?.ai_version,
      initialAiDone: application?.initial_ai_completed,
      journeyStage: application?.journey_stage,
      percentComplete: primaryProgramme?.progress?.percentComplete ?? 0,
      approvedActivities: primaryProgramme?.progress?.approvedCount ?? 0,
      totalActivities: primaryProgramme?.progress?.totalActivities ?? 0,
    },
  };
}

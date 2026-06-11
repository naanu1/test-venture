/** Compute day/activity workbook progress for any user + programme (admin/faculty monitoring). */

export const WORKBOOK_STATUS_STYLE: Record<string, string> = {
  not_started: 'bg-gray-100 text-gray-500',
  draft: 'bg-gray-100 text-gray-600',
  submitted: 'bg-amber-50 text-amber-700',
  in_review: 'bg-blue-50 text-blue-700',
  approved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  pending: 'bg-amber-50 text-amber-700',
  completed: 'bg-green-50 text-green-700',
};

const SUBMITTED = ['submitted', 'in_review', 'approved', 'completed', 'pending'];
const APPROVED = ['approved', 'completed'];

export function computeSyllabusProgress(
  templates: { id: string; title: string; day_number: number; syllabus_data?: unknown }[],
  submissions: { template_id?: string | null; activity_id?: string | null; status?: string | null; id?: string; submitted_at?: string | null; sections_data?: unknown }[]
) {
  const submissionMap = new Map<string, typeof submissions[0]>();
  for (const s of submissions) {
    if (s.template_id && s.activity_id) {
      submissionMap.set(`${s.template_id}:${s.activity_id}`, s);
    }
  }

  let totalActivities = 0;
  let approvedCount = 0;
  let submittedCount = 0;
  let inReviewCount = 0;

  const days = templates.map(t => {
    const activities = ((t.syllabus_data as { activities?: { id: string; activity_number?: number; title?: string }[] })?.activities || []);
    const activityProgress = activities.map(a => {
      const sub = submissionMap.get(`${t.id}:${a.id}`);
      const status = sub?.status || 'not_started';
      totalActivities++;
      if (APPROVED.includes(status)) approvedCount++;
      if (SUBMITTED.includes(status)) submittedCount++;
      if (['submitted', 'in_review', 'pending'].includes(status)) inReviewCount++;
      return {
        ...a,
        submission_status: status,
        workbook_id: sub?.id,
        submitted_at: sub?.submitted_at,
        has_content: sub?.sections_data && Object.keys(sub.sections_data as object).length > 0,
      };
    });
    return { id: t.id, title: t.title, day_number: t.day_number, activities: activityProgress };
  });

  return {
    days,
    totalActivities,
    approvedCount,
    submittedCount,
    inReviewCount,
    percentComplete: totalActivities > 0 ? Math.round((approvedCount / totalActivities) * 100) : 0,
  };
}

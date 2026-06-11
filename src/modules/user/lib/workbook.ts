import type { WorkbookSubmissionStatus } from '@/modules/user/types';

export const LOCKED_STATUSES: WorkbookSubmissionStatus[] = [
  'submitted', 'in_review', 'approved', 'rejected', 'pending', 'completed',
];

export function isWorkbookLocked(status?: string | null): boolean {
  return !!status && LOCKED_STATUSES.includes(status as WorkbookSubmissionStatus);
}

const SUBMITTED_STATUSES: WorkbookSubmissionStatus[] = [
  'submitted', 'in_review', 'approved', 'pending', 'completed',
];

export function countWorkbookProgress(workbooks: { status?: string | null }[] = []) {
  const submitted = workbooks.filter(w =>
    SUBMITTED_STATUSES.includes(w.status as WorkbookSubmissionStatus)
  ).length;
  const approved = workbooks.filter(w => w.status === 'approved' || w.status === 'completed').length;
  const inReview = workbooks.filter(w =>
    w.status === 'in_review' || w.status === 'submitted' || w.status === 'pending'
  ).length;
  return { submitted, approved, inReview, total: workbooks.length };
}

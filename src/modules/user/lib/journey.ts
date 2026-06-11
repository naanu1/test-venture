/**
 * User journey stages — derived from application, enrollment, workbooks, venture.
 * Used on Dashboard, My Progress, and admin applicant view.
 */

export type UserJourneyStage =
  | 'applied'
  | 'reviewed'
  | 'accepted'
  | 'enrolled'
  | 'in_programme'
  | 'pitch_ready';

export type FounderJourneyStage =
  | 'idea'
  | 'validation'
  | 'mvp'
  | 'growth'
  | 'pitch_ready';

export const USER_JOURNEY_STEPS: { id: UserJourneyStage; label: string; description: string }[] = [
  { id: 'applied', label: 'Applied', description: 'Application submitted' },
  { id: 'reviewed', label: 'Reviewed', description: 'Under admin review' },
  { id: 'accepted', label: 'Accepted', description: 'Approved to join' },
  { id: 'enrolled', label: 'Enrolled', description: 'Programme assigned' },
  { id: 'in_programme', label: 'In Programme', description: 'Completing syllabus' },
  { id: 'pitch_ready', label: 'Pitch Ready', description: 'Ready to pitch' },
];

export const FOUNDER_JOURNEY_STEPS: { id: FounderJourneyStage; label: string; description: string }[] = [
  { id: 'idea', label: 'Idea Stage', description: 'Define problem' },
  { id: 'validation', label: 'Validation', description: 'Test with users' },
  { id: 'mvp', label: 'MVP Build', description: 'Build prototype' },
  { id: 'growth', label: 'Growth', description: 'Launch and iterate' },
  { id: 'pitch_ready', label: 'Pitch Ready', description: 'Investor ready' },
];

export type JourneyInput = {
  application?: {
    status?: string;
    journey_stage?: string;
    idea_data?: Record<string, unknown>;
  } | null;
  enrollment?: { program_id?: string } | null;
  workbooks?: { status?: string }[];
  venture?: { stage?: string; pitch_status?: string; validation_score?: number } | null;
  approvalStatus?: string;
};

export function computeUserJourneyStage(input: JourneyInput): UserJourneyStage {
  const app = input.application;
  const wb = input.workbooks || [];
  const approvedWb = wb.filter(w =>
    w.status === 'approved' || w.status === 'completed'
  ).length;
  const submittedWb = wb.filter(w =>
    ['submitted', 'in_review', 'approved', 'completed', 'pending'].includes(w.status || '')
  ).length;

  if (input.venture?.pitch_status === 'submitted' || input.venture?.pitch_status === 'reviewed') {
    return 'pitch_ready';
  }
  if (approvedWb >= 1 || submittedWb >= 1) return 'in_programme';
  if (input.enrollment?.program_id && input.approvalStatus === 'approved') return 'enrolled';
  if (app?.status === 'accepted' || input.approvalStatus === 'approved') return 'accepted';
  if (app?.status === 'reviewed') return 'reviewed';
  return 'applied';
}

export function computeFounderJourneyStage(input: JourneyInput): FounderJourneyStage {
  const ideaStage = (input.application?.idea_data?.idea_stage as string) || '';
  const validation = input.venture?.validation_score || 0;

  if (input.venture?.pitch_status === 'submitted' || input.venture?.pitch_status === 'reviewed') {
    return 'pitch_ready';
  }
  if (validation >= 70) return 'growth';
  if (ideaStage.includes('revenue') || ideaStage.includes('traction')) return 'growth';
  if (ideaStage.includes('mvp') || ideaStage.includes('prototype')) return 'mvp';
  if (validation >= 40 || ideaStage.includes('valid')) return 'validation';
  return 'idea';
}

export function journeyStepIndex(stage: UserJourneyStage): number {
  return USER_JOURNEY_STEPS.findIndex(s => s.id === stage);
}

export function founderStepIndex(stage: FounderJourneyStage): number {
  return FOUNDER_JOURNEY_STEPS.findIndex(s => s.id === stage);
}

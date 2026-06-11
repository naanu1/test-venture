/** Build pitch / venture prefills from onboarding application + venture record */

export type PitchPrefill = {
  startup_name: string;
  one_liner: string;
  problem: string;
  solution: string;
  target_customer: string;
  business_model: string;
  gtm_strategy: string;
  team_highlights: string;
  the_ask: string;
  stage: string;
  sector: string;
};

export function buildPitchPrefill(application: any, venture: any): PitchPrefill {
  const idea = application?.idea_data || {};
  const we = application?.work_experience || {};
  const canvas = venture?.lean_canvas || {};

  const startupName = idea.startup_name || venture?.name || '';
  const oneLiner = idea.one_liner || venture?.description || '';
  const problem = idea.problem_statement || canvas.problem || '';
  const solution = canvas.solution || oneLiner || '';
  const targetCustomer = idea.target_customer || canvas.customer_segments || '';

  let businessModel = '';
  if (venture?.business_model) {
    businessModel = venture.business_model.slice(0, 500);
  } else if (canvas.revenue_streams) {
    businessModel = canvas.revenue_streams;
  }

  let gtmStrategy = '';
  if (venture?.gtm) {
    gtmStrategy = venture.gtm.slice(0, 500);
  } else if (canvas.channels) {
    gtmStrategy = canvas.channels;
  }

  const role = we.current_role || '';
  const industry = we.industry || '';
  const teamHighlights = [role, industry].filter(Boolean).join(' · ');

  return {
    startup_name: startupName,
    one_liner: oneLiner,
    problem,
    solution,
    target_customer: targetCustomer,
    business_model: businessModel,
    gtm_strategy: gtmStrategy,
    team_highlights: teamHighlights,
    the_ask: '',
    stage: idea.idea_stage || venture?.stage || 'idea',
    sector: industry || 'other',
  };
}

export function countPitchReadinessChecks(venture: any, prefill: PitchPrefill): { passed: number; total: number } {
  const checks = [
    Boolean(prefill.startup_name?.trim()),
    Boolean(prefill.problem?.trim()),
    Boolean(prefill.solution?.trim()),
    Boolean(venture?.lean_canvas?.unique_value || prefill.one_liner?.trim()),
  ];
  return { passed: checks.filter(Boolean).length, total: checks.length };
}

export type FiveVData = {
  v1_vision: { content: string; score: number };
  v2_value: { content: string; score: number };
  v3_viability: { content: string; score: number };
  v4_velocity: { content: string; score: number };
  v5_victory: { content: string; score: number };
  overall_score: number;
  overall_label: string;
  summary: string;
};

export const EMPTY_FIVE_V: FiveVData = {
  v1_vision: { content: '', score: 0 },
  v2_value: { content: '', score: 0 },
  v3_viability: { content: '', score: 0 },
  v4_velocity: { content: '', score: 0 },
  v5_victory: { content: '', score: 0 },
  overall_score: 0,
  overall_label: 'Not Started',
  summary: '',
};

export function getFiveVFromVenture(venture: any): FiveVData {
  const stored = venture?.lean_canvas?.five_v;
  if (!stored) return { ...EMPTY_FIVE_V };
  return { ...EMPTY_FIVE_V, ...stored };
}

export function overallFiveVLabel(score: number): string {
  if (score >= 80) return 'Strong';
  if (score >= 60) return 'Developing';
  if (score >= 40) return 'Early';
  return 'Needs Work';
}

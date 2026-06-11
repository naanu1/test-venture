'use client';

import React, { useState, useTransition } from 'react';
import {
  X, MapPin, Briefcase, Lightbulb, Loader2, Sparkles, CheckCircle2,
  FileText, CreditCard, LayoutDashboard, UserCheck, BookOpen, Brain, TrendingUp, Users,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  approveUserAction,
  rejectUserAction,
  approveFacultyAction,
  runInitialAiAnalysisAction,
  updateApplicationStatusAction,
  reviewWorkbookAction,
  getUserDetailAction,
} from '@/modules/admin/actions';

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
];

const JOURNEY_STEPS = [
  { key: 'applied', label: 'Applied', icon: FileText },
  { key: 'reviewed', label: 'Reviewed', icon: UserCheck },
  { key: 'accepted', label: 'Accepted', icon: CheckCircle2 },
  { key: 'enrolled', label: 'Enrolled', icon: LayoutDashboard },
  { key: 'in_programme', label: 'In Programme', icon: BookOpen },
  { key: 'pitch_ready', label: 'Pitch Ready', icon: CreditCard },
];

const STAGE_LABELS: Record<string, string> = {
  just_idea: 'Just an idea',
  validated: 'Validated',
  mvp: 'MVP / Prototype',
  revenue: 'Revenue / Traction',
  concept: 'Just an idea',
  idea: 'Idea',
};

const AI_FIT_LABELS: Record<string, string> = {
  core: 'AI is the core product',
  enhances: 'AI enhances product/workflow',
  internal: 'AI used internally',
  exploring: 'Still exploring',
  not_sure: 'Not sure yet',
};

function Field({ label, value }: { label: string; value?: React.ReactNode }) {
  if (value == null || value === '') return null;
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm text-gray-900 font-medium">{value}</p>
    </div>
  );
}

function JourneyStepper({ stage }: { stage?: string }) {
  const order = JOURNEY_STEPS.map(s => s.key);
  const idx = stage ? order.indexOf(stage) : 0;
  const activeIdx = idx >= 0 ? idx : 0;

  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-2">
      {JOURNEY_STEPS.map((step, i) => {
        const done = i <= activeIdx;
        const Icon = step.icon;
        return (
          <React.Fragment key={step.key}>
            <div className={`flex flex-col items-center min-w-[72px] ${done ? 'text-[hsl(var(--primary))]' : 'text-gray-300'}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 ${
                done ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10' : 'border-gray-200 bg-gray-50'
              }`}>
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-[10px] font-semibold mt-1 text-center leading-tight">{step.label}</p>
            </div>
            {i < JOURNEY_STEPS.length - 1 && (
              <div className={`h-0.5 w-6 flex-shrink-0 ${i < activeIdx ? 'bg-[hsl(var(--primary))]' : 'bg-gray-200'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function AdminApplicantDetailModal({
  applicant,
  onClose,
  onUpdated,
}: {
  applicant: any;
  onClose: () => void;
  onUpdated?: () => void;
}) {
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [, startTransition] = useTransition();

  React.useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const d = await getUserDetailAction(applicant.id);
        setDetail(d);
      } catch (err: any) {
        toast.error(err.message);
      }
      setLoading(false);
    })();
  }, [applicant.id]);

  const user = detail?.user || applicant;
  const application = detail?.application || applicant.applications?.[0];
  const venture = detail?.venture || applicant.ventures?.[0];
  const workbooks = detail?.workbooks || applicant.workbooks || [];
  const profile = user?.profile_data || {};
  const we = application?.work_experience || {};
  const idea = application?.idea_data || {};

  const displayName = user?.full_name || `${application?.first_name || ''} ${application?.last_name || ''}`.trim() || 'Unknown';
  const appId = application?.id ? `VS-${application.id.slice(0, 8).toUpperCase()}` : '';

  const handleStatusChange = (status: string) => {
    if (!application?.id) return;
    setProcessing(true);
    startTransition(async () => {
      try {
        await updateApplicationStatusAction(
          application.id,
          status as 'new' | 'reviewed' | 'accepted' | 'rejected',
          applicant.id
        );
        toast.success(`Status updated to ${status}`);
        onUpdated?.();
        const d = await getUserDetailAction(applicant.id);
        setDetail(d);
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessing(false);
    });
  };

  const handleApprove = () => {
    setProcessing(true);
    startTransition(async () => {
      try {
        if (applicant.role === 'faculty') {
          await approveFacultyAction(applicant.id);
        } else {
          await approveUserAction(applicant.id);
        }
        toast.success('Approved successfully');
        onUpdated?.();
        const d = await getUserDetailAction(applicant.id);
        setDetail(d);
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessing(false);
    });
  };

  const handleReject = () => {
    setProcessing(true);
    startTransition(async () => {
      try {
        await rejectUserAction(applicant.id);
        toast.success('User rejected');
        onUpdated?.();
        onClose();
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessing(false);
    });
  };

  const handleRunAi = () => {
    setProcessing(true);
    startTransition(async () => {
      try {
        await runInitialAiAnalysisAction(applicant.id);
        toast.success('Initial AI analysis (V1) complete');
        onUpdated?.();
        const d = await getUserDetailAction(applicant.id);
        setDetail(d);
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessing(false);
    });
  };

  const needsInitialAi = user?.approval_status === 'approved' && !application?.initial_ai_completed;
  const bgTags = (we.background_tags || profile.background_tags || []) as string[];
  const aiFit = (idea.ai_fit || profile.ai_fit || []) as string[];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-3xl max-h-[92vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{displayName}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
            {appId && <p className="text-xs text-gray-400 mt-0.5 font-mono">{appId}</p>}
          </div>
          <div className="flex items-center gap-2">
            {application && (
              <select
                value={application.status || 'new'}
                onChange={e => handleStatusChange(e.target.value)}
                disabled={processing}
                className="text-sm border border-gray-200 rounded-lg px-3 py-2 font-medium focus:ring-2 focus:ring-[hsl(var(--primary))]/30"
              >
                {STATUS_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            )}
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="py-16 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
            </div>
          ) : (
            <>
              {/* Journey */}
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">User Journey</p>
                <JourneyStepper stage={application?.journey_stage} />
              </div>

              {/* Personal Info */}
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-5 space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">Personal Info</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Segment" value={application?.segment?.replace('_', ' / ') || 'Founder / Independent'} />
                  <Field label="Country / City" value={[application?.city, application?.country].filter(Boolean).join(', ')} />
                  <Field label="Phone" value={profile.phone} />
                  <Field label="LinkedIn" value={
                    (we.linkedin_url || profile.linkedin) ? (
                      <a href={`https://${(we.linkedin_url || profile.linkedin).replace(/^https?:\/\//, '')}`}
                        target="_blank" rel="noreferrer" className="text-[hsl(var(--primary))] hover:underline text-sm">
                        {we.linkedin_url || profile.linkedin}
                      </a>
                    ) : undefined
                  } />
                  <Field label="Submitted" value={
                    application?.submitted_at
                      ? new Date(application.submitted_at).toLocaleString('en-GB')
                      : undefined
                  } />
                  {profile.bio && (
                    <div className="sm:col-span-2">
                      <Field label="Bio" value={profile.bio} />
                    </div>
                  )}
                </div>
              </div>

              {/* Work Experience */}
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-5 space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">Work Experience</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Current Role" value={we.current_role || profile.current_role} />
                  <Field label="Years Experience" value={we.years_experience || profile.years_experience} />
                  <Field label="Industry" value={we.industry || profile.industry} />
                  <Field label="Background" value={bgTags.length ? bgTags.join(', ') : undefined} />
                  <Field label="Prior Startup Exp." value={we.prior_startup_exp || profile.prior_startup_exp} />
                  <Field label="AI Familiarity" value={
                    (we.ai_familiarity ?? profile.ai_familiarity) != null
                      ? `${we.ai_familiarity ?? profile.ai_familiarity}/5`
                      : undefined
                  } />
                  {(we.program_goals || profile.program_goals) && (
                    <div className="sm:col-span-2">
                      <Field label="Program Goals" value={we.program_goals || profile.program_goals} />
                    </div>
                  )}
                </div>
              </div>

              {/* Idea / Startup */}
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-5 space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4" /> Idea / Startup
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Startup Name" value={idea.startup_name || venture?.name} />
                  <Field label="Stage" value={STAGE_LABELS[idea.idea_stage] || idea.idea_stage || venture?.stage} />
                  {idea.one_liner && (
                    <div className="sm:col-span-2">
                      <Field label="One-Liner" value={<span className="italic">&ldquo;{idea.one_liner}&rdquo;</span>} />
                    </div>
                  )}
                  <Field label="Target Customer" value={idea.target_customer} />
                  <Field label="AI Fit" value={aiFit.length ? aiFit.map(v => AI_FIT_LABELS[v] || v).join(', ') : undefined} />
                  <Field label="Biggest Challenge" value={idea.biggest_challenge?.replace('_', ' ')} />
                  <Field label="Motivation" value={
                    idea.motivation_score != null ? `${idea.motivation_score}/5` : undefined
                  } />
                  {idea.problem_statement && (
                    <div className="sm:col-span-2">
                      <Field label="Problem Statement" value={
                        <span className="text-sm text-gray-700 leading-relaxed font-normal">{idea.problem_statement}</span>
                      } />
                    </div>
                  )}
                  {idea.additional_notes && (
                    <div className="sm:col-span-2">
                      <Field label="Additional Notes" value={idea.additional_notes} />
                    </div>
                  )}
                  {idea.intro_video_url && (
                    <div className="sm:col-span-2">
                      <Field label="Intro Video" value={
                        <a href={idea.intro_video_url} target="_blank" rel="noreferrer" className="text-[hsl(var(--primary))] hover:underline break-all text-sm">
                          {idea.intro_video_url}
                        </a>
                      } />
                    </div>
                  )}
                </div>
              </div>

              {/* AI Idea Analysis */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500 flex items-center gap-2">
                  <Brain className="w-4 h-4 text-[hsl(var(--primary))]" /> AI Idea Analysis
                </p>
                {!application?.initial_ai_completed && !venture?.validation_score && venture?.validation_score !== 0 ? (
                  <div className="text-center py-6 text-gray-500 text-sm">
                    <Sparkles className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    {user?.approval_status === 'approved'
                      ? 'Initial AI not run yet — click "Run Initial AI (V1)" below.'
                      : 'Approve this user first, then run Initial AI analysis.'}
                  </div>
                ) : (
                  <>
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-center">
                        <p className="text-[10px] font-bold uppercase text-blue-600">Validation</p>
                        <p className="text-2xl font-bold text-blue-700">{venture?.validation_score ?? '—'}</p>
                      </div>
                      <div className="p-4 bg-green-50 border border-green-100 rounded-xl text-center">
                        <p className="text-[10px] font-bold uppercase text-green-600">Readiness</p>
                        <p className="text-2xl font-bold text-green-700">{venture?.readiness_score ?? '—'}</p>
                      </div>
                      <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl text-center">
                        <p className="text-[10px] font-bold uppercase text-gray-500">AI Version</p>
                        <p className="text-2xl font-bold text-gray-900">V{venture?.ai_version || 0}</p>
                      </div>
                    </div>
                    {venture?.lean_canvas?.validation_analysis?.analysis && (
                      <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <p className="text-[10px] font-bold uppercase text-gray-400 mb-2 flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" /> Validation Insights
                        </p>
                        <p className="text-sm text-gray-700 leading-relaxed">{venture.lean_canvas.validation_analysis.analysis}</p>
                        <div className="flex flex-wrap gap-2 mt-3">
                          {(venture.lean_canvas.validation_analysis.strengths || []).slice(0, 4).map((s: string, i: number) => (
                            <span key={i} className="text-xs px-2 py-1 bg-green-50 text-green-700 rounded-lg border border-green-100">{s}</span>
                          ))}
                          {(venture.lean_canvas.validation_analysis.risks || []).slice(0, 3).map((r: string, i: number) => (
                            <span key={i} className="text-xs px-2 py-1 bg-red-50 text-red-700 rounded-lg border border-red-100">{r}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {venture?.lean_canvas && Object.keys(venture.lean_canvas).filter(k => k !== 'validation_analysis').length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-gray-400 mb-2">Lean Canvas (AI-generated)</p>
                        <div className="grid sm:grid-cols-2 gap-2">
                          {['problem', 'solution', 'unique_value', 'customer_segments'].map(key => (
                            venture.lean_canvas[key] ? (
                              <div key={key} className="p-2.5 bg-gray-50 rounded-lg border border-gray-100">
                                <p className="text-[9px] font-bold uppercase text-gray-400">{key.replace('_', ' ')}</p>
                                <p className="text-xs text-gray-700 line-clamp-2">{venture.lean_canvas[key]}</p>
                              </div>
                            ) : null
                          ))}
                        </div>
                      </div>
                    )}
                    {(venture?.personas || []).length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-gray-400 mb-2 flex items-center gap-1">
                          <Users className="w-3 h-3" /> Personas ({venture.personas.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {venture.personas.map((p: any, i: number) => (
                            <span key={i} className="text-xs px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg">
                              {p.name}, {p.age} — {p.occupation}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {(venture?.ai_analysis_history || []).length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-gray-400 mb-2">Analysis History</p>
                        <div className="space-y-1.5">
                          {venture.ai_analysis_history.map((h: any, i: number) => (
                            <div key={i} className="flex items-center gap-3 text-xs p-2 bg-gray-50 rounded-lg">
                              <span className="font-bold text-[hsl(var(--primary))]">V{h.version}</span>
                              <span className="text-gray-600 capitalize">{h.trigger?.replace(/_/g, ' ')}</span>
                              <span className="text-gray-400 ml-auto">{new Date(h.timestamp).toLocaleDateString('en-GB')}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Workbooks */}
              {workbooks.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Workbook Submissions</p>
                  <div className="space-y-2">
                    {workbooks.map((wb: any) => (
                      <div key={wb.id} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl text-sm">
                        <div>
                          <p className="font-semibold text-gray-900">{wb.activity_name || `Day ${wb.day_number}`}</p>
                          <span className="text-[10px] font-bold uppercase text-gray-500">{(wb.status || 'draft').replace('_', ' ')}</span>
                        </div>
                        {['submitted', 'in_review'].includes(wb.status) && (
                          <button
                            onClick={() => {
                              startTransition(async () => {
                                try {
                                  await reviewWorkbookAction(wb.id, 'approved');
                                  toast.success('Workbook approved');
                                  const d = await getUserDetailAction(applicant.id);
                                  setDetail(d);
                                  onUpdated?.();
                                } catch (err: any) {
                                  toast.error(err.message);
                                }
                              });
                            }}
                            className="text-xs font-semibold text-[hsl(var(--primary))] hover:underline"
                          >
                            Approve + AI
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-gray-100 flex flex-wrap gap-2">
          {user?.approval_status === 'pending' && (
            <>
              <button onClick={handleApprove} disabled={processing}
                className="flex items-center gap-2 px-4 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-50">
                {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Approve User
              </button>
              <button onClick={handleReject} disabled={processing}
                className="px-4 py-2.5 border border-red-200 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-50 disabled:opacity-50">
                Reject
              </button>
            </>
          )}
          {needsInitialAi && applicant.role !== 'faculty' && (
            <button onClick={handleRunAi} disabled={processing}
              className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-black disabled:opacity-50">
              {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Run Initial AI (V1)
            </button>
          )}
          {application?.initial_ai_completed && (
            <span className="flex items-center gap-1.5 px-3 py-2 text-sm text-green-700 bg-green-50 rounded-xl font-medium">
              <CheckCircle2 className="w-4 h-4" /> Initial AI Complete
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useTransition, useEffect } from 'react';
import {
  X, Loader2, Sparkles, CheckCircle2, BookOpen, Brain, Video, Calendar,
  Layers, User, TrendingUp, FileText, UserCheck, LayoutDashboard, CreditCard,
  MapPin, Briefcase, Lightbulb, ChevronDown, ChevronUp,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getMemberDetailAction } from '@/modules/member/actions';
import { WORKBOOK_STATUS_STYLE } from '@/modules/member/lib/syllabusProgress';
import WorkbookSubmissionPreview from '@/lib/ui/WorkbookSubmissionPreview';
import {
  approveUserAction, rejectUserAction, approveFacultyAction,
  runInitialAiAnalysisAction, reviewWorkbookAction,
} from '@/modules/admin/actions';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'programme', label: 'Programme & Workbooks', icon: BookOpen },
  { id: 'ai', label: 'AI Analysis', icon: Brain },
  { id: 'sessions', label: 'Sessions', icon: Video },
] as const;

type TabId = typeof TABS[number]['id'];

const JOURNEY_STEPS = [
  { key: 'applied', label: 'Applied', icon: FileText },
  { key: 'reviewed', label: 'Reviewed', icon: UserCheck },
  { key: 'accepted', label: 'Accepted', icon: CheckCircle2 },
  { key: 'enrolled', label: 'Enrolled', icon: LayoutDashboard },
  { key: 'in_programme', label: 'In Programme', icon: BookOpen },
  { key: 'pitch_ready', label: 'Pitch Ready', icon: CreditCard },
];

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
            <div className={`flex flex-col items-center min-w-[68px] ${done ? 'text-[hsl(var(--primary))]' : 'text-gray-300'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${done ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10' : 'border-gray-200 bg-gray-50'}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <p className="text-[9px] font-semibold mt-1 text-center leading-tight">{step.label}</p>
            </div>
            {i < JOURNEY_STEPS.length - 1 && (
              <div className={`h-0.5 w-4 flex-shrink-0 ${i < activeIdx ? 'bg-[hsl(var(--primary))]' : 'bg-gray-200'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function Field({ label, value }: { label: string; value?: React.ReactNode }) {
  if (value == null || value === '') return null;
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm text-gray-900">{value}</p>
    </div>
  );
}

export default function MemberDetailPanel({
  memberUserId,
  memberRole = 'user',
  viewerRole,
  initialName,
  initialEmail,
  onClose,
  onUpdated,
}: {
  memberUserId: string;
  memberRole?: string;
  viewerRole: 'admin' | 'faculty';
  initialName?: string;
  initialEmail?: string;
  onClose: () => void;
  onUpdated?: () => void;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabId>('overview');
  const [progIdx, setProgIdx] = useState(0);
  const [expandedDay, setExpandedDay] = useState<number | null>(0);
  const [expandedWb, setExpandedWb] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [, startTransition] = useTransition();
  const isAdmin = viewerRole === 'admin';

  const load = async () => {
    setLoading(true);
    try {
      const d = await getMemberDetailAction(memberUserId, viewerRole);
      setData(d);
    } catch (err: any) {
      toast.error(err.message);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [memberUserId, viewerRole]);

  const user = data?.user;
  const application = data?.application;
  const venture = data?.venture;
  const programmes = data?.programmes || [];
  const activeProg = programmes[progIdx] || programmes[0];
  const profile = user?.profile_data || {};
  const we = application?.work_experience || {};
  const idea = application?.idea_data || {};
  const canvas = venture?.lean_canvas || {};
  const displayName = user?.full_name || initialName || 'Member';

  const handleApproveWorkbook = (workbookId: string) => {
    if (!isAdmin) return;
    setProcessing(true);
    startTransition(async () => {
      try {
        await reviewWorkbookAction(workbookId, 'approved');
        toast.success('Approved — AI V2 triggered');
        await load();
        onUpdated?.();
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
        await runInitialAiAnalysisAction(memberUserId);
        toast.success('Initial AI (V1) complete');
        await load();
        onUpdated?.();
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessing(false);
    });
  };

  const handleApproveUser = () => {
    setProcessing(true);
    startTransition(async () => {
      try {
        if (memberRole === 'faculty') await approveFacultyAction(memberUserId);
        else await approveUserAction(memberUserId);
        toast.success('Approved');
        await load();
        onUpdated?.();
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
        await rejectUserAction(memberUserId);
        toast.success('Rejected');
        onUpdated?.();
        onClose();
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessing(false);
    });
  };

  const now = new Date();
  const sessions = data?.sessions || [];
  const upcomingSessions = sessions.filter((s: any) => !s.scheduled_at || new Date(s.scheduled_at) >= now);
  const pastSessions = sessions.filter((s: any) => s.scheduled_at && new Date(s.scheduled_at) < now);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-2 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-4xl max-h-[96vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200">
        {/* Header */}
        <div className="flex-shrink-0 bg-gradient-to-r from-[hsl(var(--sidebar-background))] to-[hsl(var(--sidebar-accent))] text-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[hsl(var(--primary))] flex items-center justify-center text-lg font-bold flex-shrink-0">
                {displayName[0]?.toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold">{displayName}</h2>
                <p className="text-sm text-white/70">{user?.email || initialEmail}</p>
                {idea.startup_name && <p className="text-sm text-[hsl(var(--primary))] font-semibold mt-0.5">{idea.startup_name}</p>}
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-white/60 hover:text-white rounded-lg hover:bg-white/10">
              <X className="w-5 h-5" />
            </button>
          </div>

          {!loading && data?.stats && (
            <div className="grid grid-cols-4 gap-2 mt-4">
              {[
                { label: 'Validation', value: data.stats.validationScore ?? '—', color: 'text-blue-300' },
                { label: 'Readiness', value: data.stats.readinessScore ?? '—', color: 'text-green-300' },
                { label: 'Syllabus', value: `${data.stats.approvedActivities}/${data.stats.totalActivities}`, color: 'text-amber-300' },
                { label: 'Progress', value: `${data.stats.percentComplete}%`, color: 'text-purple-300' },
              ].map(s => (
                <div key={s.label} className="bg-white/10 rounded-xl p-2.5 text-center backdrop-blur-sm">
                  <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-[10px] uppercase tracking-wider text-white/60">{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex-shrink-0 flex gap-1 p-2 bg-gray-50 border-b border-gray-100 overflow-x-auto">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="py-20 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-gray-300" /></div>
          ) : (
            <>
              {tab === 'overview' && (
                <div className="space-y-5">
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <p className="text-xs font-bold uppercase text-gray-400 mb-3">Journey</p>
                    <JourneyStepper stage={application?.journey_stage} />
                    <div className="flex flex-wrap gap-3 mt-3 text-xs text-gray-500">
                      <span>Stage: {(application?.journey_stage || 'applied').replace('_', ' ')}</span>
                      <span>AI V1: {application?.initial_ai_completed ? '✓ Complete' : 'Pending'}</span>
                      <span>AI Version: {venture?.ai_version ?? 0}</span>
                      {user?.last_active && <span>Active: {new Date(user.last_active).toLocaleDateString('en-GB')}</span>}
                    </div>
                  </div>

                  {programmes.map((p: any, i: number) => (
                    <div key={p.programId} className="bg-white border border-gray-200 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Layers className="w-4 h-4 text-[hsl(var(--primary))]" />
                        <p className="font-semibold text-gray-900">{p.name}</p>
                        <span className="text-xs text-gray-400">{p.type}</span>
                      </div>
                      {p.syllabus?.name && <p className="text-sm text-purple-600 mb-2">Syllabus: {p.syllabus.name}</p>}
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-1">
                        <div className="h-full bg-[hsl(var(--primary))] rounded-full transition-all" style={{ width: `${p.progress.percentComplete}%` }} />
                      </div>
                      <p className="text-xs text-gray-500">{p.progress.approvedCount} approved · {p.progress.submittedCount} submitted · {p.progress.inReviewCount} in review</p>
                    </div>
                  ))}

                  {idea.one_liner && (
                    <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl">
                      <p className="text-xs font-bold uppercase text-amber-700 mb-1 flex items-center gap-1"><Lightbulb className="w-3.5 h-3.5" /> Idea</p>
                      <p className="text-sm italic text-gray-700">&ldquo;{idea.one_liner}&rdquo;</p>
                    </div>
                  )}
                </div>
              )}

              {tab === 'profile' && (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <Field label="Segment" value={application?.segment?.replace('_', ' / ')} />
                    <Field label="Location" value={[application?.city, application?.country].filter(Boolean).join(', ')} />
                    <Field label="Phone" value={profile.phone} />
                    <Field label="LinkedIn" value={we.linkedin_url || profile.linkedin} />
                    <Field label="Bio" value={profile.bio || we.bio} />
                    <Field label="Submitted" value={application?.submitted_at ? new Date(application.submitted_at).toLocaleString('en-GB') : undefined} />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <p className="sm:col-span-2 text-xs font-bold uppercase text-gray-400">Work Experience</p>
                    <Field label="Role" value={we.current_role} />
                    <Field label="Industry" value={we.industry} />
                    <Field label="Experience" value={we.years_experience} />
                    <Field label="Prior startup exp." value={we.prior_startup_exp} />
                    <Field label="AI familiarity" value={we.ai_familiarity != null ? `${we.ai_familiarity}/5` : undefined} />
                    <Field label="Program goals" value={we.program_goals} />
                    {we.background_tags?.length > 0 && (
                      <Field label="Background" value={we.background_tags.join(', ')} />
                    )}
                    {application?.segment === 'corporate' && we.company_name && (
                      <Field label="Company" value={we.company_name} />
                    )}
                  </div>
                  {(idea.startup_name || idea.one_liner || idea.problem_statement) && (
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-2">
                      <p className="text-xs font-bold uppercase text-gray-400">Startup Idea</p>
                      <Field label="Name" value={idea.startup_name} />
                      <Field label="One-liner" value={idea.one_liner} />
                      <Field label="Stage" value={idea.idea_stage?.replace('_', ' ')} />
                      <Field label="Problem" value={idea.problem_statement} />
                      <Field label="Target Customer" value={idea.target_customer} />
                      {idea.ai_fit?.length > 0 && <Field label="AI fit" value={idea.ai_fit.join(', ')} />}
                      <Field label="Biggest challenge" value={idea.biggest_challenge} />
                      <Field label="Motivation" value={idea.motivation_score != null ? `${idea.motivation_score}/5` : undefined} />
                      {idea.additional_notes && <Field label="Additional notes" value={idea.additional_notes} />}
                      {idea.intro_video_url && (
                        <Field label="Intro video" value={
                          <a href={idea.intro_video_url} target="_blank" rel="noreferrer" className="text-[hsl(var(--primary))] hover:underline break-all">
                            {idea.intro_video_url}
                          </a>
                        } />
                      )}
                    </div>
                  )}
                </div>
              )}

              {tab === 'programme' && (
                <div className="space-y-4">
                  {programmes.length > 1 && (
                    <div className="flex gap-2 flex-wrap">
                      {programmes.map((p: any, i: number) => (
                        <button key={p.programId} onClick={() => { setProgIdx(i); setExpandedDay(0); }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${progIdx === i ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]' : 'bg-gray-100 text-gray-600'}`}>
                          {p.name}
                        </button>
                      ))}
                    </div>
                  )}

                  {activeProg ? (
                    <>
                      <div className="flex items-center justify-between bg-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/20 rounded-xl p-4">
                        <div>
                          <p className="font-bold text-gray-900">{activeProg.name}</p>
                          <p className="text-sm text-gray-500">{activeProg.syllabus?.name || 'Syllabus'} · {activeProg.type}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-[hsl(var(--primary))]">{activeProg.progress.percentComplete}%</p>
                          <p className="text-xs text-gray-500">approved</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {(activeProg.progress.days || []).map((day: any, di: number) => {
                          const isOpen = expandedDay === di;
                          const done = day.activities.filter((a: any) => ['approved', 'completed'].includes(a.submission_status)).length;
                          return (
                            <div key={day.id} className="border border-gray-200 rounded-xl overflow-hidden">
                              <button type="button" onClick={() => setExpandedDay(isOpen ? null : di)}
                                className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left">
                                <div>
                                  <span className="text-[10px] font-bold text-[hsl(var(--primary))] uppercase">Day {day.day_number}</span>
                                  <p className="font-semibold text-gray-900 text-sm">{day.title}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-gray-500">{done}/{day.activities.length} done</span>
                                  {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                                </div>
                              </button>
                              {isOpen && (
                                <div className="divide-y divide-gray-50">
                                  {day.activities.map((act: any) => (
                                    <div key={act.id}>
                                      <div className="px-4 py-3 flex items-center gap-3">
                                        <div className="w-7 h-7 rounded-full bg-[hsl(var(--primary))] text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                                          {act.activity_number || '·'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <p className="text-sm font-medium text-gray-900 truncate">{act.title}</p>
                                          <span className={`inline-block text-[10px] font-bold uppercase mt-0.5 px-2 py-0.5 rounded-full ${WORKBOOK_STATUS_STYLE[act.submission_status] || WORKBOOK_STATUS_STYLE.not_started}`}>
                                            {(act.submission_status || 'not_started').replace('_', ' ')}
                                          </span>
                                        </div>
                                        {isAdmin && act.workbook_id && ['submitted', 'in_review', 'pending'].includes(act.submission_status) && (
                                          <button
                                            onClick={() => handleApproveWorkbook(act.workbook_id)}
                                            disabled={processing}
                                            className="text-xs px-2 py-1 bg-green-600 text-white rounded-lg font-semibold disabled:opacity-50"
                                          >
                                            Approve
                                          </button>
                                        )}
                                        {act.has_content && (
                                          <button onClick={() => setExpandedWb(expandedWb === act.workbook_id ? null : act.workbook_id)}
                                            className="text-xs text-[hsl(var(--primary))] font-semibold hover:underline">
                                            {expandedWb === act.workbook_id ? 'Hide' : 'View answers'}
                                          </button>
                                        )}
                                      </div>
                                      {expandedWb === act.workbook_id && (
                                        <div className="px-4 pb-3">
                                          <WorkbookSubmissionPreview
                                            sectionsData={(data?.workbooks || []).find((w: any) => w.id === act.workbook_id)?.sections_data}
                                          />
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <p className="text-center text-gray-400 py-8">Not enrolled in a programme</p>
                  )}
                </div>
              )}

              {tab === 'ai' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-4 bg-blue-50 rounded-xl text-center border border-blue-100">
                      <TrendingUp className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                      <p className="text-2xl font-bold text-blue-700">{venture?.validation_score ?? '—'}</p>
                      <p className="text-[10px] font-bold uppercase text-blue-600">Validation</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-xl text-center border border-green-100">
                      <CheckCircle2 className="w-5 h-5 text-green-600 mx-auto mb-1" />
                      <p className="text-2xl font-bold text-green-700">{venture?.readiness_score ?? '—'}</p>
                      <p className="text-[10px] font-bold uppercase text-green-600">Readiness</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-xl text-center border border-purple-100">
                      <Sparkles className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                      <p className="text-2xl font-bold text-purple-700">V{venture?.ai_version ?? 0}</p>
                      <p className="text-[10px] font-bold uppercase text-purple-600">AI Version</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className={`px-2 py-1 rounded-full font-bold ${application?.initial_ai_completed ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                      Initial AI (V1): {application?.initial_ai_completed ? 'Complete' : 'Not run'}
                    </span>
                    <span className="px-2 py-1 rounded-full bg-gray-100 text-gray-600 font-bold">
                      Workbook AI (V2+): {activeProg?.progress?.approvedCount || 0} triggers
                    </span>
                  </div>

                  {canvas.five_v?.overall_score > 0 && (
                    <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl">
                      <p className="text-xs font-bold uppercase text-amber-700 mb-2">5V Framework</p>
                      <div className="flex items-center gap-3 mb-2">
                        <p className="text-2xl font-bold text-gray-900">{canvas.five_v.overall_score}/100</p>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">{canvas.five_v.overall_label}</span>
                      </div>
                      {canvas.five_v.summary && <p className="text-sm text-gray-700 line-clamp-3">{canvas.five_v.summary}</p>}
                    </div>
                  )}

                  {venture?.lean_canvas?.pitch_deck?.slides?.length > 0 && (
                    <div className="p-4 bg-white border border-gray-200 rounded-xl">
                      <p className="text-xs font-bold uppercase text-gray-400 mb-1">Pitch Deck</p>
                      <p className="text-sm text-gray-600">{venture.lean_canvas.pitch_deck.slides.length} slides generated</p>
                      <p className="text-xs text-gray-500 mt-1">Status: {venture.pitch_status || 'draft'}</p>
                    </div>
                  )}

                  {canvas.validation_analysis?.analysis && (
                    <div className="p-4 bg-white border border-gray-200 rounded-xl">
                      <p className="text-xs font-bold uppercase text-gray-400 mb-2">Validation Analysis</p>
                      <p className="text-sm text-gray-700 leading-relaxed">{canvas.validation_analysis.analysis}</p>
                    </div>
                  )}

                  {venture?.personas?.length > 0 && (
                    <div className="p-4 bg-white border border-gray-200 rounded-xl">
                      <p className="text-xs font-bold uppercase text-gray-400 mb-2">Personas ({venture.personas.length})</p>
                      <div className="space-y-2">
                        {venture.personas.slice(0, 3).map((p: any, i: number) => (
                          <p key={i} className="text-sm text-gray-700"><strong>{p.name || `Persona ${i + 1}`}</strong> — {(p.pain_points || p.occupation || '').slice(0, 120)}</p>
                        ))}
                      </div>
                    </div>
                  )}

                  {(venture?.ai_analysis_history || []).length > 0 && (
                    <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl">
                      <p className="text-xs font-bold uppercase text-gray-400 mb-2">Analysis History</p>
                      <p className="text-sm text-gray-600">{venture.ai_analysis_history.length} AI run(s) recorded</p>
                    </div>
                  )}

                  {!canvas.validation_analysis?.analysis && !venture?.personas?.length && (
                    <p className="text-center text-gray-400 py-6 text-sm">No AI analysis yet — admin runs Initial AI after approval</p>
                  )}
                </div>
              )}

              {tab === 'sessions' && (
                <div className="space-y-4">
                  {sessions.length === 0 ? (
                    <p className="text-center text-gray-400 py-8">No mentor sessions for this member&apos;s programme</p>
                  ) : (
                    <>
                      {upcomingSessions.length > 0 && (
                        <div>
                          <p className="text-xs font-bold uppercase text-gray-400 mb-2">Upcoming</p>
                          <div className="space-y-2">
                            {upcomingSessions.map((s: any) => (
                              <SessionCard key={s.id} session={s} upcoming />
                            ))}
                          </div>
                        </div>
                      )}
                      {pastSessions.length > 0 && (
                        <div>
                          <p className="text-xs font-bold uppercase text-gray-400 mb-2">Past</p>
                          <div className="space-y-2 opacity-80">
                            {pastSessions.map((s: any) => (
                              <SessionCard key={s.id} session={s} />
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Admin footer actions */}
        {isAdmin && !loading && memberRole !== 'faculty' && (
          <div className="flex-shrink-0 border-t border-gray-100 p-4 bg-gray-50 flex flex-wrap gap-2 justify-end">
            {user?.approval_status === 'pending' && (
              <>
                <button onClick={handleReject} disabled={processing} className="px-4 py-2 text-sm font-semibold text-red-600 border border-red-200 rounded-xl hover:bg-red-50 disabled:opacity-50">Reject</button>
                <button onClick={handleApproveUser} disabled={processing} className="px-4 py-2 text-sm font-semibold bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl disabled:opacity-50">Approve</button>
              </>
            )}
            {user?.approval_status === 'approved' && !application?.initial_ai_completed && (
              <button onClick={handleRunAi} disabled={processing} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-purple-600 text-white rounded-xl disabled:opacity-50">
                {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Run Initial AI (V1)
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SessionCard({ session: s, upcoming }: { session: any; upcoming?: boolean }) {
  return (
    <div className={`p-4 border rounded-xl ${upcoming ? 'border-blue-200 bg-blue-50/30' : 'border-gray-200 bg-white'}`}>
      <p className="font-semibold text-gray-900 text-sm">{s.title}</p>
      <p className="text-xs text-gray-500 mt-0.5">by {s.users?.full_name || 'Faculty'} · {s.programs?.name}</p>
      {s.scheduled_at && (
        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          {new Date(s.scheduled_at).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
        </p>
      )}
      {s.content && <p className="text-xs text-gray-600 mt-2 line-clamp-2">{s.content}</p>}
    </div>
  );
}

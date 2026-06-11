'use client';

import React, { useState, useEffect, useTransition } from 'react';
import {
  X, Loader2, GraduationCap, Layers, Users, Video, Calendar, MapPin,
  Briefcase, CheckCircle2, Clock, UserCheck, FileText, ExternalLink,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  getFacultyDetailAdminAction,
  approveFacultyAction,
} from '@/modules/admin/actions';
import MemberDetailPanel from '@/modules/member/components/MemberDetailPanel';

const FACULTY_JOURNEY = [
  { key: 'applied', label: 'Applied', icon: FileText },
  { key: 'reviewed', label: 'Reviewed', icon: UserCheck },
  { key: 'approved', label: 'Approved', icon: CheckCircle2 },
  { key: 'assigned', label: 'Assigned', icon: Layers },
  { key: 'active', label: 'Active Mentor', icon: GraduationCap },
];

const TABS = [
  { id: 'overview', label: 'Overview', icon: GraduationCap },
  { id: 'profile', label: 'Profile', icon: Briefcase },
  { id: 'programmes', label: 'Programmes', icon: Layers },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'sessions', label: 'Sessions', icon: Video },
] as const;

type TabId = typeof TABS[number]['id'];

function FacultyJourneyStepper({
  approvalStatus,
  hasProgrammes,
}: {
  approvalStatus?: string;
  hasProgrammes: boolean;
}) {
  let stage = 0;
  if (approvalStatus === 'approved') stage = 2;
  if (approvalStatus === 'approved' && hasProgrammes) stage = 3;
  if (approvalStatus === 'approved' && hasProgrammes) stage = 4;

  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-2">
      {FACULTY_JOURNEY.map((step, i) => {
        const done = i <= stage;
        const Icon = step.icon;
        return (
          <React.Fragment key={step.key}>
            <div className={`flex flex-col items-center min-w-[72px] ${done ? 'text-purple-400' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${done ? 'border-purple-400 bg-purple-400/10' : 'border-gray-600 bg-gray-800'}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <p className="text-[9px] font-semibold mt-1 text-center leading-tight text-white/80">{step.label}</p>
            </div>
            {i < FACULTY_JOURNEY.length - 1 && (
              <div className={`h-0.5 w-4 flex-shrink-0 ${i < stage ? 'bg-purple-400' : 'bg-gray-600'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function FacultyDetailPanel({
  facultyUserId,
  initialName,
  initialEmail,
  onClose,
  onUpdated,
}: {
  facultyUserId: string;
  initialName?: string;
  initialEmail?: string;
  onClose: () => void;
  onUpdated?: () => void;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabId>('overview');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [, startTransition] = useTransition();

  const load = async () => {
    setLoading(true);
    try {
      setData(await getFacultyDetailAdminAction(facultyUserId));
    } catch (err: any) {
      toast.error(err.message);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [facultyUserId]);

  const user = data?.user;
  const application = data?.application;
  const we = application?.work_experience || {};
  const profile = user?.profile_data || {};
  const displayName = user?.full_name || initialName || 'Faculty';

  const handleApprove = () => {
    setProcessing(true);
    startTransition(async () => {
      try {
        await approveFacultyAction(facultyUserId);
        toast.success('Faculty approved');
        await load();
        onUpdated?.();
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessing(false);
    });
  };

  const now = new Date();
  const upcoming = (data?.sessions || []).filter((s: any) => !s.scheduled_at || new Date(s.scheduled_at) >= now);
  const past = (data?.sessions || []).filter((s: any) => s.scheduled_at && new Date(s.scheduled_at) < now);

  return (
    <>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-2 sm:p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        <div className="relative w-full max-w-4xl max-h-[96vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200">
          {/* Faculty header — purple theme, no student AI scores */}
          <div className="flex-shrink-0 bg-gradient-to-r from-purple-950 via-purple-900 to-indigo-950 text-white p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-purple-500 flex items-center justify-center text-lg font-bold flex-shrink-0">
                  {displayName[0]?.toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold">{displayName}</h2>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-purple-400/20 text-purple-200 border border-purple-400/30">Faculty</span>
                  </div>
                  <p className="text-sm text-white/70">{user?.email || initialEmail}</p>
                  {we.expertise && <p className="text-sm text-purple-300 mt-0.5">{we.expertise}</p>}
                </div>
              </div>
              <button onClick={onClose} className="p-2 text-white/60 hover:text-white rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!loading && data?.stats && (
              <div className="grid grid-cols-4 gap-2 mt-4">
                {[
                  { label: 'Programmes', value: data.stats.programmeCount, color: 'text-purple-300' },
                  { label: 'Students', value: data.stats.studentCount, color: 'text-green-300' },
                  { label: 'Sessions', value: data.stats.sessionCount, color: 'text-blue-300' },
                  { label: 'Upcoming', value: data.stats.upcomingSessions, color: 'text-amber-300' },
                ].map(s => (
                  <div key={s.label} className="bg-white/10 rounded-xl p-2.5 text-center backdrop-blur-sm">
                    <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                    <p className="text-[10px] uppercase tracking-wider text-white/60">{s.label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex-shrink-0 flex gap-1 p-2 bg-gray-50 border-b border-gray-100 overflow-x-auto">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                <t.icon className="w-3.5 h-3.5" />{t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {loading ? (
              <div className="py-20 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-gray-300" /></div>
            ) : (
              <>
                {tab === 'overview' && (
                  <div className="space-y-5">
                    <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                      <p className="text-xs font-bold uppercase text-purple-600 mb-3">Faculty Journey</p>
                      <FacultyJourneyStepper approvalStatus={user?.approval_status} hasProgrammes={(data?.enrollments?.length || 0) > 0} />
                      <p className="text-xs text-gray-500 mt-3">
                        Status: <span className="font-semibold capitalize">{user?.approval_status || 'pending'}</span>
                        {user?.last_active && <> · Last active {new Date(user.last_active).toLocaleDateString('en-GB')}</>}
                      </p>
                    </div>
                    {(data?.enrollments || []).length === 0 && (
                      <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
                        No programme assigned yet. Assign a programme from Manage Faculty to grant syllabus and student access.
                      </div>
                    )}
                  </div>
                )}

                {tab === 'profile' && (
                  <div className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <div><p className="text-[10px] font-bold uppercase text-gray-400">Name</p><p className="text-sm font-medium">{displayName}</p></div>
                      <div><p className="text-[10px] font-bold uppercase text-gray-400">Email</p><p className="text-sm">{user?.email}</p></div>
                      <div><p className="text-[10px] font-bold uppercase text-gray-400">Location</p><p className="text-sm">{[application?.city, application?.country].filter(Boolean).join(', ') || '—'}</p></div>
                      <div><p className="text-[10px] font-bold uppercase text-gray-400">LinkedIn</p><p className="text-sm">{we.linkedin_url || profile.linkedin || '—'}</p></div>
                      <div><p className="text-[10px] font-bold uppercase text-gray-400">Expertise</p><p className="text-sm">{we.expertise || '—'}</p></div>
                      <div><p className="text-[10px] font-bold uppercase text-gray-400">Experience</p><p className="text-sm">{we.years_experience || '—'}</p></div>
                      {we.bio && (
                        <div className="sm:col-span-2"><p className="text-[10px] font-bold uppercase text-gray-400">Bio</p><p className="text-sm leading-relaxed">{we.bio}</p></div>
                      )}
                      {we.teaching_style && (
                        <div className="sm:col-span-2"><p className="text-[10px] font-bold uppercase text-gray-400">Teaching style</p><p className="text-sm">{we.teaching_style}</p></div>
                      )}
                      {we.program_preference && (
                        <div className="sm:col-span-2"><p className="text-[10px] font-bold uppercase text-gray-400">Programme preference</p><p className="text-sm">{we.program_preference}</p></div>
                      )}
                    </div>
                  </div>
                )}

                {tab === 'programmes' && (
                  <div className="space-y-3">
                    {(data?.enrollments || []).length === 0 ? (
                      <p className="text-center text-gray-400 py-8">No programmes assigned</p>
                    ) : (
                      data.enrollments.map((e: any) => {
                        const prog = e.programs;
                        return (
                          <div key={e.program_id} className="p-4 border border-gray-200 rounded-xl bg-white">
                            <p className="font-semibold text-gray-900">{prog?.name}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{prog?.type}</p>
                            {prog?.syllabi?.name && (
                              <p className="text-sm text-purple-600 mt-2 flex items-center gap-1">
                                <BookOpenIcon /> Syllabus: {prog.syllabi.name}
                              </p>
                            )}
                            <p className="text-xs text-gray-400 mt-1">
                              {(data.students || []).filter((s: any) => s.program_id === e.program_id).length} students in this programme
                            </p>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {tab === 'students' && (
                  <div className="space-y-2">
                    {(data?.students || []).length === 0 ? (
                      <p className="text-center text-gray-400 py-8">No students in assigned programmes</p>
                    ) : (
                      data.students.map((s: any) => {
                        const u = s.users;
                        return (
                          <button key={s.user_id} type="button" onClick={() => setSelectedStudentId(s.user_id)}
                            className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-xl hover:bg-gray-50 text-left transition-colors">
                            <div className="w-9 h-9 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-sm font-bold">
                              {(u?.full_name || '?')[0].toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 text-sm">{u?.full_name}</p>
                              <p className="text-xs text-gray-500">{u?.email} · {(s.programs as any)?.name}</p>
                            </div>
                            <span className="text-xs text-[hsl(var(--primary))] font-semibold">View →</span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}

                {tab === 'sessions' && (
                  <div className="space-y-4">
                    {(data?.sessions || []).length === 0 ? (
                      <p className="text-center text-gray-400 py-8">No sessions created yet</p>
                    ) : (
                      <>
                        {upcoming.length > 0 && (
                          <div>
                            <p className="text-xs font-bold uppercase text-gray-400 mb-2">Upcoming</p>
                            {upcoming.map((s: any) => <SessionRow key={s.id} session={s} />)}
                          </div>
                        )}
                        {past.length > 0 && (
                          <div>
                            <p className="text-xs font-bold uppercase text-gray-400 mb-2">Past</p>
                            {past.map((s: any) => <SessionRow key={s.id} session={s} past />)}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {user?.approval_status === 'pending' && (
            <div className="flex-shrink-0 border-t border-gray-100 p-4 bg-gray-50 flex justify-end">
              <button onClick={handleApprove} disabled={processing}
                className="px-4 py-2 text-sm font-semibold bg-purple-600 text-white rounded-xl disabled:opacity-50 flex items-center gap-2">
                {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                Approve Faculty
              </button>
            </div>
          )}
        </div>
      </div>

      {selectedStudentId && (
        <MemberDetailPanel
          memberUserId={selectedStudentId}
          memberRole="user"
          viewerRole="admin"
          onClose={() => setSelectedStudentId(null)}
        />
      )}
    </>
  );
}

function BookOpenIcon() {
  return <Layers className="w-3.5 h-3.5 inline" />;
}

function SessionRow({ session: s, past }: { session: any; past?: boolean }) {
  return (
    <div className={`p-3 border rounded-xl mb-2 ${past ? 'border-gray-200 opacity-75' : 'border-blue-200 bg-blue-50/30'}`}>
      <p className="font-semibold text-sm text-gray-900">{s.title}</p>
      <p className="text-xs text-gray-500">{s.programs?.name}</p>
      {s.scheduled_at && (
        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {new Date(s.scheduled_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
        </p>
      )}
      {s.meet_link && (
        <a href={s.meet_link} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 mt-1 inline-flex items-center gap-1 hover:underline">
          Join link <ExternalLink className="w-3 h-3" />
        </a>
      )}
    </div>
  );
}

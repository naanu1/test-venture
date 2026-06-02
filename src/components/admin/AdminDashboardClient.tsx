'use client';
/**
 * components/admin/AdminDashboardClient.tsx
 * 
 * Main admin dashboard UI with 3 tabs:
 * 1. Approvals — Pending users and faculty, with permission toggles for faculty
 * 2. Users — All approved users with progress tracking
 * 3. Faculty — All approved faculty with their permissions
 */
import React, { useState, useTransition } from 'react';
import {
  Users, GraduationCap, Clock, CheckCircle2, XCircle,
  ChevronDown, ChevronUp, Loader2, Shield, BarChart3,
  BookOpen, Target, TrendingUp, MapPin, Briefcase, Lightbulb
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  approveUserAction, rejectUserAction, approveFacultyAction, reviewWorkbookAction
} from '@/app/actions/admin';

type Tab = 'approvals' | 'users' | 'faculty' | 'workbooks';

interface AdminDashboardClientProps {
  adminName: string;
  pendingUsers: any[];
  allUsers: any[];
  workbooks: any[];
  stats: { students: number; faculty: number; pending: number };
}

// --- STAT CARD ---
function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: any; color: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

// --- PENDING USER CARD ---
function PendingUserCard({ u, onApprove, onReject }: { u: any; onApprove: (id: string, role: string, perms?: any) => void; onReject: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [perms, setPerms] = useState({ can_create_workbooks: false, can_review_workbooks: false });
  const application = u.applications?.[0];
  const isFaculty = u.role === 'faculty';
  const ideaData = application?.idea_data || {};
  const workExp = application?.work_experience || {};

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden transition-all">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${isFaculty ? 'bg-purple-600' : 'bg-green-600'}`}>
              {(u.full_name || u.email || '?')[0].toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">{u.full_name || 'Unknown'}</p>
              <p className="text-xs text-gray-500">{u.email}</p>
              <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider mt-1 px-2 py-0.5 rounded-full ${isFaculty ? 'bg-purple-50 text-purple-700 border border-purple-100' : 'bg-green-50 text-green-700 border border-green-100'}`}>
                {isFaculty ? <GraduationCap className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                {isFaculty ? 'Faculty' : 'Student'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={() => setExpanded(e => !e)} className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <button
              onClick={() => onReject(u.id)}
              className="px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
            >
              Reject
            </button>
            <button
              onClick={() => onApprove(u.id, u.role, isFaculty ? perms : undefined)}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-gray-900 rounded-lg hover:bg-black transition-colors"
            >
              Approve
            </button>
          </div>
        </div>

        {/* Faculty permission toggles — shown before approving */}
        {isFaculty && (
          <div className="mt-4 p-3 bg-purple-50 border border-purple-100 rounded-xl">
            <p className="text-xs font-bold text-purple-800 uppercase tracking-wider mb-3">Workbook Permissions</p>
            <div className="space-y-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={perms.can_create_workbooks}
                  onChange={e => setPerms(p => ({ ...p, can_create_workbooks: e.target.checked }))}
                  className="w-4 h-4 rounded accent-purple-600" />
                <div>
                  <p className="text-xs font-semibold text-gray-900">Can create workbooks</p>
                  <p className="text-xs text-gray-500">Faculty can author and publish workbook templates</p>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={perms.can_review_workbooks}
                  onChange={e => setPerms(p => ({ ...p, can_review_workbooks: e.target.checked }))}
                  className="w-4 h-4 rounded accent-purple-600" />
                <div>
                  <p className="text-xs font-semibold text-gray-900">Can review workbooks</p>
                  <p className="text-xs text-gray-500">Faculty can mark student submissions as reviewed (triggers AI update)</p>
                </div>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Expanded application details */}
      {expanded && application && (
        <div className="border-t border-gray-100 px-5 pb-5 pt-4 space-y-3 bg-gray-50">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Application Details</p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {application.country && (
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="w-4 h-4 text-gray-400" />
                {application.city ? `${application.city}, ` : ''}{application.country}
              </div>
            )}
            {workExp.current_role && (
              <div className="flex items-center gap-2 text-gray-600">
                <Briefcase className="w-4 h-4 text-gray-400" />
                {workExp.current_role}
              </div>
            )}
            {isFaculty && workExp.expertise && (
              <div className="flex items-center gap-2 text-gray-600 col-span-2">
                <GraduationCap className="w-4 h-4 text-gray-400" />
                Expertise: {workExp.expertise}
              </div>
            )}
          </div>
          {!isFaculty && ideaData.startup_name && (
            <div className="p-3 bg-white border border-gray-200 rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <Lightbulb className="w-4 h-4 text-gray-500" />
                <p className="text-sm font-semibold text-gray-900">{ideaData.startup_name}</p>
              </div>
              {ideaData.one_liner && <p className="text-xs text-gray-500 italic mb-2">"{ideaData.one_liner}"</p>}
              {ideaData.problem_statement && (
                <p className="text-xs text-gray-600"><span className="font-medium">Problem: </span>{ideaData.problem_statement.slice(0, 200)}{ideaData.problem_statement.length > 200 ? '...' : ''}</p>
              )}
            </div>
          )}
          {isFaculty && workExp.bio && (
            <div className="p-3 bg-white border border-gray-200 rounded-xl">
              <p className="text-xs font-semibold text-gray-700 mb-1">Bio</p>
              <p className="text-xs text-gray-600">{workExp.bio.slice(0, 300)}{workExp.bio.length > 300 ? '...' : ''}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// --- USER ROW ---
function UserRow({ u }: { u: any }) {
  const enrollment = u.program_enrollments?.[0];
  const venture = u.ventures?.[0];
  const workbooks = u.workbooks || [];
  const completedWbs = workbooks.filter((w: any) => w.status === 'completed').length;

  return (
    <div className="flex items-center gap-4 py-3 px-4 hover:bg-gray-50 rounded-xl transition-colors border border-transparent hover:border-gray-200">
      <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-sm flex-shrink-0">
        {(u.full_name || '?')[0].toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{u.full_name || 'Unknown'}</p>
        <p className="text-xs text-gray-500 truncate">{u.email}</p>
      </div>
      <div className="text-xs text-gray-500 w-32 truncate hidden md:block">
        {enrollment?.programs?.name || 'No programme'}
      </div>
      <div className="text-xs text-center w-24 hidden lg:block">
        <span className="font-semibold text-gray-900">{completedWbs}</span>
        <span className="text-gray-400">/{workbooks.length} workbooks</span>
      </div>
      <div className="flex gap-2 w-32 hidden lg:flex">
        {venture?.validation_score != null && (
          <div className="text-center">
            <p className="text-xs text-gray-400">Val.</p>
            <p className="text-sm font-bold text-blue-600">{venture.validation_score}</p>
          </div>
        )}
        {venture?.readiness_score != null && (
          <div className="text-center">
            <p className="text-xs text-gray-400">Ready</p>
            <p className="text-sm font-bold text-green-600">{venture.readiness_score}</p>
          </div>
        )}
      </div>
      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full flex-shrink-0 ${
        u.approval_status === 'approved' ? 'bg-green-50 text-green-700' : 
        u.approval_status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
      }`}>
        {u.approval_status}
      </span>
    </div>
  );
}

// --- MAIN COMPONENT ---
export default function AdminDashboardClient({ adminName, pendingUsers, allUsers, workbooks: initialWorkbooks, stats }: AdminDashboardClientProps) {
  const [tab, setTab] = useState<Tab>('approvals');
  const [pending, setPending] = useState(pendingUsers);
  const [users] = useState(allUsers);
  const [workbooks, setWorkbooks] = useState(initialWorkbooks.filter(w => w.status === 'pending'));
  const [isPending, startTransition] = useTransition();
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleApprove = (userId: string, role: string, perms?: any) => {
    setProcessingId(userId);
    startTransition(async () => {
      try {
        if (role === 'faculty') {
          await approveFacultyAction(userId, perms || { can_create_workbooks: false, can_review_workbooks: false });
        } else {
          await approveUserAction(userId);
        }
        setPending(p => p.filter(u => u.id !== userId));
        setSuccessMsg(`User approved! ${role === 'user' ? 'AI analysis V1 is being generated...' : ''}`);
        setTimeout(() => setSuccessMsg(null), 4000);
      } catch (err: any) {
        toast.error('Failed to approve: ' + err.message);
      }
      setProcessingId(null);
    });
  };

  const handleReject = (userId: string) => {
    setProcessingId(userId);
    startTransition(async () => {
      try {
        await rejectUserAction(userId);
        setPending(p => p.filter(u => u.id !== userId));
      } catch (err: any) {
        toast.error('Failed to reject: ' + err.message);
      }
      setProcessingId(null);
    });
  };

  const handleReviewWorkbook = (workbookId: string) => {
    setProcessingId(workbookId);
    startTransition(async () => {
      try {
        await reviewWorkbookAction(workbookId);
        setWorkbooks(prev => prev.filter(w => w.id !== workbookId));
        setSuccessMsg('Workbook marked as reviewed! AI V2 triggered.');
        setTimeout(() => setSuccessMsg(null), 4000);
      } catch (err: any) {
        toast.error('Failed to review workbook: ' + err.message);
      }
      setProcessingId(null);
    });
  };

  const studentUsers = users.filter((u: any) => u.role === 'user');
  const facultyUsers = users.filter((u: any) => u.role === 'faculty');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-0.5">Welcome back, {adminName} · Platform Management</p>
      </div>

      {/* Success Toast */}
      {successMsg && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 animate-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="w-5 h-5 text-green-600" />
          <p className="text-sm text-green-800 font-medium">{successMsg}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total Students" value={stats.students} icon={Users} color="bg-green-50 text-green-600" />
        <StatCard label="Total Faculty" value={stats.faculty} icon={GraduationCap} color="bg-purple-50 text-purple-600" />
        <StatCard label="Pending Approval" value={stats.pending} icon={Clock} color="bg-amber-50 text-amber-600" />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
        {[
          { id: 'approvals', label: `Approvals ${pending.length > 0 ? `(${pending.length})` : ''}`, icon: Clock },
          { id: 'users', label: `Students (${studentUsers.length})`, icon: Users },
          { id: 'faculty', label: `Faculty (${facultyUsers.length})`, icon: GraduationCap },
          { id: 'workbooks', label: `Workbooks ${workbooks.length > 0 ? `(${workbooks.length})` : ''}`, icon: BookOpen },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as Tab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'approvals' && (
        <div className="space-y-3">
          {pending.length === 0 ? (
            <div className="py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
              <CheckCircle2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">All caught up!</p>
              <p className="text-sm text-gray-400 mt-1">No pending applications.</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500">{pending.length} application{pending.length !== 1 ? 's' : ''} awaiting review</p>
              {pending.map((u: any) => (
                <div key={u.id} className={processingId === u.id ? 'opacity-60 pointer-events-none' : ''}>
                  <PendingUserCard
                    u={u}
                    onApprove={handleApprove}
                    onReject={handleReject}
                  />
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <p className="font-semibold text-gray-900">All Students</p>
            <p className="text-xs text-gray-500 mt-0.5">Track progress, workbook completions, and AI scores</p>
          </div>
          <div className="divide-y divide-gray-50 px-2 py-2">
            {studentUsers.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No students yet</p>
            ) : (
              studentUsers.map((u: any) => <UserRow key={u.id} u={u} />)
            )}
          </div>
        </div>
      )}

      {tab === 'faculty' && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <p className="font-semibold text-gray-900">All Faculty</p>
          </div>
          <div className="divide-y divide-gray-50 px-2 py-2">
            {facultyUsers.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No faculty yet</p>
            ) : (
              facultyUsers.map((u: any) => <UserRow key={u.id} u={u} />)
            )}
          </div>
        </div>
      )}

      {tab === 'workbooks' && (
        <div className="space-y-3">
          {workbooks.length === 0 ? (
            <div className="py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
              <CheckCircle2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">All caught up!</p>
              <p className="text-sm text-gray-400 mt-1">No workbooks awaiting review.</p>
            </div>
          ) : (
            workbooks.map(wb => (
              <div key={wb.id} className={`bg-white border border-gray-200 rounded-2xl p-5 ${processingId === wb.id ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-sm font-bold text-amber-700 flex-shrink-0">
                      {(wb.users?.full_name || '?')[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{wb.users?.full_name}</p>
                      <p className="text-sm text-gray-500">{wb.workbook_templates?.title || `Day ${wb.day_number} Workbook`}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Submitted {new Date(wb.updated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleReviewWorkbook(wb.id)}
                      disabled={isPending || processingId === wb.id}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      {processingId === wb.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      Mark Reviewed
                    </button>
                  </div>
                </div>
                {wb.sections_data && Object.keys(wb.sections_data).length > 0 && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Submission Preview</p>
                    <div className="space-y-1.5">
                      {Object.entries(wb.sections_data).slice(0, 3).map(([key, val]: [string, any]) => (
                        <p key={key} className="text-xs text-gray-700">
                          <span className="font-medium text-gray-900">{key.replace(/_/g, ' ')}: </span>
                          {typeof val === 'string' ? val.slice(0, 150) : JSON.stringify(val).slice(0, 100)}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

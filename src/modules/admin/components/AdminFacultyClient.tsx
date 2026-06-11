'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  GraduationCap, Users, BookOpen, Loader2, Plus, X, CheckCircle2, Layers,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import AdminSubNav from '@/modules/admin/components/AdminSubNav';
import FacultyDetailPanel from '@/modules/admin/components/FacultyDetailPanel';
import {
  approveFacultyAction,
  assignFacultyToProgramAction,
  removeFacultyFromProgramAction,
} from '@/modules/admin/actions';

export default function AdminFacultyClient({
  faculty,
  programs,
  studentsByProgram,
}: {
  faculty: any[];
  programs: any[];
  studentsByProgram: Record<string, number>;
}) {
  const router = useRouter();
  const [list, setList] = useState(faculty);
  const [assigningFor, setAssigningFor] = useState<string | null>(null);
  const [selectedProgram, setSelectedProgram] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [selectedFacultyId, setSelectedFacultyId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const handleApprove = (userId: string, programId?: string) => {
    setProcessingId(userId);
    startTransition(async () => {
      try {
        await approveFacultyAction(userId, programId ? { programId } : undefined);
        setList(prev => prev.map(f => f.id === userId ? { ...f, approval_status: 'approved' } : f));
        toast.success('Faculty approved');
        router.refresh();
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessingId(null);
    });
  };

  const handleAssign = (facultyUserId: string) => {
    if (!selectedProgram) {
      toast.error('Select a programme first');
      return;
    }
    setProcessingId(facultyUserId);
    startTransition(async () => {
      try {
        const result = await assignFacultyToProgramAction(facultyUserId, selectedProgram);
        toast.success(`Assigned to ${result.programName}`);
        setAssigningFor(null);
        setSelectedProgram('');
        router.refresh();
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessingId(null);
    });
  };

  const handleRemove = (facultyUserId: string, programId: string) => {
    setProcessingId(`${facultyUserId}-${programId}`);
    startTransition(async () => {
      try {
        await removeFacultyFromProgramAction(facultyUserId, programId);
        toast.success('Programme removed');
        router.refresh();
      } catch (err: any) {
        toast.error(err.message);
      }
      setProcessingId(null);
    });
  };

  const pendingCount = list.filter(f => f.approval_status === 'pending').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <GraduationCap className="w-6 h-6 text-[hsl(var(--primary))]" />
          <h1 className="text-2xl font-bold text-gray-900">Manage Faculty</h1>
        </div>
        <p className="text-gray-500 text-sm">
          Approve mentors and assign programmes + syllabus access. Faculty monitor students — workbook AI approval stays with admin.
        </p>
      </div>

      <AdminSubNav />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Faculty', value: list.length, icon: GraduationCap },
          { label: 'Pending Approval', value: pendingCount, icon: Users },
          { label: 'Programmes', value: programs.length, icon: Layers },
          { label: 'Students (all)', value: Object.values(studentsByProgram).reduce((a, b) => a + b, 0), icon: BookOpen },
        ].map(m => (
          <div key={m.label} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
            <m.icon className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xl font-bold text-gray-900">{m.value}</p>
              <p className="text-xs text-gray-500">{m.label}</p>
            </div>
          </div>
        ))}
      </div>

      {programs.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <p className="text-xs font-bold uppercase text-gray-500 mb-3">Available Programmes</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {programs.map(p => (
              <div key={p.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <p className="font-semibold text-gray-900 text-sm">{p.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{p.type}</p>
                <p className="text-xs text-purple-600 mt-1">
                  Syllabus: {(p.syllabi as any)?.name || 'Not linked'}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {studentsByProgram[p.id] || 0} enrolled students
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="font-semibold text-gray-900">Faculty Members</p>
          <p className="text-xs text-gray-500 mt-0.5">Assign one or more programmes — faculty sees all students in those programmes</p>
        </div>

        {list.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <GraduationCap className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No faculty applications yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {list.map(f => {
              const app = Array.isArray(f.applications) ? f.applications[0] : f.applications;
              const we = app?.work_experience || {};
              const isPending = f.approval_status === 'pending';
              const enrollments = f.enrollments || [];

              return (
                <div key={f.id} className="p-5 space-y-3 cursor-pointer hover:bg-gray-50/50 transition-colors" onDoubleClick={() => setSelectedFacultyId(f.id)}>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-sm font-bold text-purple-700 flex-shrink-0">
                        {(f.full_name || '?')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{f.full_name}</p>
                        <p className="text-sm text-gray-500">{f.email}</p>
                        {we.expertise && (
                          <p className="text-xs text-gray-400 mt-0.5">Expertise: {we.expertise}</p>
                        )}
                        <div className="flex gap-2 mt-1.5 flex-wrap">
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            isPending ? 'bg-amber-50 text-amber-700' : 'bg-green-50 text-green-700'
                          }`}>
                            {isPending ? 'Pending' : 'Approved'}
                          </span>
                          {enrollments.length > 0 && (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                              {f.studentCount} students accessible
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 flex-shrink-0">
                      {isPending && (
                        <button
                          onClick={() => handleApprove(f.id)}
                          disabled={processingId === f.id}
                          className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl disabled:opacity-50"
                        >
                          {processingId === f.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                          Approve
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedFacultyId(f.id)}
                        className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold border border-purple-200 text-purple-700 rounded-xl hover:bg-purple-50"
                      >
                        View Profile
                      </button>
                      <button
                        onClick={() => { setAssigningFor(assigningFor === f.id ? null : f.id); setSelectedProgram(''); }}
                        className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50"
                      >
                        <Plus className="w-4 h-4" /> Assign Programme
                      </button>
                    </div>
                  </div>

                  {enrollments.length > 0 && (
                    <div className="flex flex-wrap gap-2 pl-13">
                      {enrollments.map((e: any) => {
                        const prog = e.programs;
                        return (
                          <div key={e.program_id} className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 border border-purple-100 rounded-lg text-sm">
                            <span className="font-medium text-purple-900">{prog?.name}</span>
                            {prog?.syllabi?.name && (
                              <span className="text-xs text-purple-600">· {prog.syllabi.name}</span>
                            )}
                            <span className="text-xs text-gray-400">
                              ({studentsByProgram[e.program_id] || 0} students)
                            </span>
                            <button
                              onClick={() => handleRemove(f.id, e.program_id)}
                              disabled={processingId === `${f.id}-${e.program_id}`}
                              className="p-0.5 text-gray-400 hover:text-red-500"
                              title="Remove assignment"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {assigningFor === f.id && (
                    <div className="flex flex-wrap items-end gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <div className="flex-1 min-w-[200px]">
                        <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Programme</label>
                        <select
                          value={selectedProgram}
                          onChange={e => setSelectedProgram(e.target.value)}
                          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2"
                        >
                          <option value="">Select programme...</option>
                          {programs
                            .filter(p => !enrollments.some((e: any) => e.program_id === p.id))
                            .map(p => (
                              <option key={p.id} value={p.id}>
                                {p.name} ({p.type}) — {(p.syllabi as any)?.name || 'no syllabus'}
                              </option>
                            ))}
                        </select>
                      </div>
                      <button
                        onClick={() => handleAssign(f.id)}
                        disabled={!selectedProgram || processingId === f.id}
                        className="px-4 py-2 text-sm font-semibold bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl disabled:opacity-50"
                      >
                        Assign
                      </button>
                      {isPending && selectedProgram && (
                        <button
                          onClick={() => handleApprove(f.id, selectedProgram)}
                          disabled={processingId === f.id}
                          className="px-4 py-2 text-sm font-semibold border border-green-200 text-green-700 rounded-xl hover:bg-green-50 disabled:opacity-50"
                        >
                          Approve & Assign
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedFacultyId && (
        <FacultyDetailPanel
          facultyUserId={selectedFacultyId}
          initialName={list.find(f => f.id === selectedFacultyId)?.full_name}
          initialEmail={list.find(f => f.id === selectedFacultyId)?.email}
          onClose={() => setSelectedFacultyId(null)}
          onUpdated={() => router.refresh()}
        />
      )}
    </div>
  );
}

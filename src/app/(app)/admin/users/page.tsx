import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect } from 'next/navigation';
import { getAllUsersAction } from '@/app/actions/admin';
import { Users, BookOpen } from 'lucide-react';
import Link from 'next/link';

export default async function AdminUsersPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: user } = await supabase.from('users').select('role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'admin') redirect('/?error=mismatch&expected=admin');

  const allUsers = await getAllUsersAction();
  const studentUsers = allUsers.filter((u: any) => u.role === 'user');

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">User Tracking</h1>
        <p className="text-gray-500 mt-0.5">Track student progress, AI scores, and workbook completions.</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
          <Users className="w-4 h-4 text-gray-500" />
          <p className="font-semibold text-gray-900">All Students ({studentUsers.length})</p>
        </div>
        
        {studentUsers.length === 0 ? (
          <div className="py-16 text-center text-gray-500">
            No students found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="px-5 py-3 font-semibold">Student</th>
                  <th className="px-5 py-3 font-semibold">Programme</th>
                  <th className="px-5 py-3 font-semibold text-center">Workbooks</th>
                  <th className="px-5 py-3 font-semibold text-center">Val Score</th>
                  <th className="px-5 py-3 font-semibold text-center">Readiness</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {studentUsers.map((u: any) => {
                  const enrollment = u.program_enrollments?.[0];
                  const venture = u.ventures?.[0];
                  const workbooks = u.workbooks || [];
                  const completedWbs = workbooks.filter((w: any) => w.status === 'completed').length;
                  
                  return (
                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-xs flex-shrink-0">
                            {(u.full_name || '?')[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{u.full_name || 'Unknown'}</p>
                            <p className="text-xs text-gray-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-600">
                        {enrollment?.programs?.name || <span className="text-gray-400 italic">No programme</span>}
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span className="font-semibold text-gray-900">{completedWbs}</span>
                        <span className="text-gray-400">/{workbooks.length}</span>
                      </td>
                      <td className="px-5 py-3 text-center">
                        {venture?.validation_score != null ? (
                          <span className="font-bold text-blue-600">{venture.validation_score}</span>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-center">
                        {venture?.readiness_score != null ? (
                          <span className="font-bold text-green-600">{venture.readiness_score}</span>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                          u.approval_status === 'approved' ? 'bg-green-50 text-green-700' : 
                          u.approval_status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {u.approval_status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

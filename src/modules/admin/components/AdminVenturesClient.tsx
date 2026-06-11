'use client';

import React, { useState } from 'react';
import { Rocket, ChevronRight } from 'lucide-react';
import AdminSubNav from '@/modules/admin/components/AdminSubNav';
import AdminVentureDetailModal from '@/modules/admin/components/AdminVentureDetailModal';

export default function AdminVenturesClient({ ventures }: { ventures: any[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Ventures</h1>
        <p className="text-gray-500 mt-0.5">{ventures.length} ventures · Double-click to view full details</p>
      </div>

      <AdminSubNav />

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                {['Venture', 'Founder', 'Problem Space', 'Stage', 'Validation', 'Readiness', 'AI Ver.', 'Pitch', ''].map(h => (
                  <th key={h || 'a'} className="text-left px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {ventures.length === 0 ? (
                <tr><td colSpan={9} className="px-5 py-12 text-center text-gray-400">No ventures yet</td></tr>
              ) : ventures.map(v => {
                const canvas = v.lean_canvas || {};
                const problem = canvas.problem || v.description || '';
                const founder = v.users?.full_name || v.users?.email || '—';
                return (
                  <tr key={v.id} onDoubleClick={() => setSelectedId(v.id)} className="hover:bg-gray-50/80 cursor-pointer transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Rocket className="w-4 h-4 text-[hsl(var(--primary))] shrink-0" />
                        <span className="font-semibold text-gray-900">{v.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-600 text-xs">{founder}</td>
                    <td className="px-5 py-3 text-gray-600 max-w-[200px] truncate text-xs">
                      {typeof problem === 'string' ? problem.slice(0, 100) : '—'}
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-full bg-gray-100 text-gray-600">{v.stage || 'idea'}</span>
                    </td>
                    <td className="px-5 py-3 font-bold text-blue-600">{v.validation_score ?? 0}</td>
                    <td className="px-5 py-3 font-bold text-green-600">{v.readiness_score ?? 0}</td>
                    <td className="px-5 py-3 text-xs">V{v.ai_version || 0}</td>
                    <td className="px-5 py-3">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        v.pitch_status === 'submitted' ? 'bg-blue-50 text-blue-700' :
                        v.pitch_status === 'reviewed' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
                      }`}>{v.pitch_status || 'draft'}</span>
                    </td>
                    <td className="px-5 py-3">
                      <button onClick={() => setSelectedId(v.id)} className="text-xs font-semibold text-[hsl(var(--primary))] hover:underline flex items-center gap-1">
                        View <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedId && <AdminVentureDetailModal ventureId={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}

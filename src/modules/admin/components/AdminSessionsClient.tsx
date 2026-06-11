'use client';

import React, { useState } from 'react';
import { Video, Calendar, ExternalLink, Eye, EyeOff, Users } from 'lucide-react';
import AdminSubNav from '@/modules/admin/components/AdminSubNav';

export default function AdminSessionsClient({
  sessions,
  stats,
}: {
  sessions: any[];
  stats: { total: number; upcoming: number; active: number; hidden: number };
}) {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const now = new Date();

  const filtered = sessions.filter(s => {
    if (filter === 'upcoming') return !s.scheduled_at || new Date(s.scheduled_at) >= now;
    if (filter === 'past') return s.scheduled_at && new Date(s.scheduled_at) < now;
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Video className="w-6 h-6 text-[hsl(var(--primary))]" />
          <h1 className="text-2xl font-bold text-gray-900">Faculty Sessions</h1>
        </div>
        <p className="text-gray-500 text-sm">Track all mentor sessions created by faculty — visible to students on Mentors</p>
      </div>

      <AdminSubNav />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Sessions', value: stats.total },
          { label: 'Upcoming', value: stats.upcoming, color: 'text-blue-600' },
          { label: 'Active', value: stats.active, color: 'text-green-600' },
          { label: 'Hidden', value: stats.hidden, color: 'text-gray-500' },
        ].map(m => (
          <div key={m.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${m.color || 'text-gray-900'}`}>{m.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{m.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        {(['all', 'upcoming', 'past'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize ${filter === f ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]' : 'bg-gray-100 text-gray-600'}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <Video className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No sessions found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map(s => {
              const sessionDate = s.scheduled_at ? new Date(s.scheduled_at) : null;
              const isUpcoming = sessionDate && sessionDate >= now;
              const faculty = s.users;
              return (
                <div key={s.id} className={`p-5 ${isUpcoming ? 'bg-blue-50/20' : ''}`}>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isUpcoming ? 'bg-blue-100' : 'bg-gray-100'}`}>
                        <Video className={`w-5 h-5 ${isUpcoming ? 'text-blue-600' : 'text-gray-400'}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-gray-900">{s.title}</p>
                          {isUpcoming && <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">Upcoming</span>}
                          {s.is_active === false && (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 flex items-center gap-1"><EyeOff className="w-3 h-3" /> Hidden</span>
                          )}
                          {s.is_active !== false && (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-green-50 text-green-700 flex items-center gap-1"><Eye className="w-3 h-3" /> Visible</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {faculty?.full_name || 'Faculty'} · {s.programs?.name || 'Programme'}
                        </p>
                        {s.content && <p className="text-sm text-gray-600 mt-2 line-clamp-2">{s.content}</p>}
                        {sessionDate && (
                          <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {sessionDate.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </p>
                        )}
                      </div>
                    </div>
                    {s.meet_link && (
                      <a href={s.meet_link} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 flex-shrink-0">
                        Join link <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

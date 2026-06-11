/**
 * app/(app)/user/mentors/page.tsx
 * 
 * Mentors Page — Students view announcements from faculty.
 * Shows upcoming and past sessions with Zoom/Meet links.
 * Filtered by the program the student is enrolled in.
 */
import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect } from 'next/navigation';
import { GraduationCap, Calendar, ExternalLink, Clock, Video, AlertCircle } from 'lucide-react';

// Server component — no client state needed
export default async function MentorsPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const { data: user } = await supabase.from('users').select('id, role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'user') redirect('/');

  // Get enrolled program
  const { data: enrollment } = await supabase
    .from('program_enrollments')
    .select('program_id, programs(name)')
    .eq('user_id', user.id)
    .single();

  // Get announcements for this program
  let announcements: any[] = [];
  if (enrollment?.program_id) {
    const { data } = await supabase
      .from('announcements')
      .select(`
        id, title, content, scheduled_at, meet_link,
        created_at,
        users!announcements_faculty_id_fkey(full_name)
      `)
      .eq('program_id', enrollment.program_id)
      .or('is_active.eq.true,is_active.is.null')
      .order('scheduled_at', { ascending: true });
    announcements = data || [];
  }

  const now = new Date();
  const upcoming = announcements.filter((a: any) => !a.scheduled_at || new Date(a.scheduled_at) >= now);
  const past = announcements.filter((a: any) => a.scheduled_at && new Date(a.scheduled_at) < now);
  const programName = (enrollment?.programs as any)?.name;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <GraduationCap className="w-5 h-5 text-gray-700" />
          <h1 className="text-2xl font-bold text-gray-900">Mentors & Sessions</h1>
        </div>
        <p className="text-gray-500 text-sm">
          {programName ? `Live sessions and announcements for ${programName}` : 'Announcements from your faculty'}
        </p>
      </div>

      {!enrollment ? (
        <div className="py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
          <AlertCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="font-semibold text-gray-700">No programme enrolled</p>
          <p className="text-sm text-gray-400 mt-1">You must be enrolled in a programme to see faculty sessions.</p>
        </div>
      ) : announcements.length === 0 ? (
        <div className="py-16 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
          <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="font-semibold text-gray-700">No sessions scheduled yet</p>
          <p className="text-sm text-gray-400 mt-1">Your faculty will post sessions and announcements here.</p>
        </div>
      ) : (
        <>
          {/* Upcoming Sessions */}
          {upcoming.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-3">Upcoming Sessions</h2>
              <div className="space-y-3">
                {upcoming.map(a => (
                  <AnnouncementCard key={a.id} a={a} isUpcoming />
                ))}
              </div>
            </div>
          )}

          {/* Past Sessions */}
          {past.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-3">Past Sessions</h2>
              <div className="space-y-3 opacity-70">
                {past.map(a => (
                  <AnnouncementCard key={a.id} a={a} isUpcoming={false} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function AnnouncementCard({ a, isUpcoming }: { a: any; isUpcoming: boolean }) {
  const sessionDate = a.scheduled_at ? new Date(a.scheduled_at) : null;
  const facultyName = a.users?.full_name || 'Faculty';
  const meetLink = a.meet_link;

  return (
    <div className={`bg-white border rounded-2xl p-5 transition-all ${isUpcoming ? 'border-blue-200 hover:shadow-sm hover:border-blue-300' : 'border-gray-200'}`}>
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isUpcoming ? 'bg-blue-50' : 'bg-gray-100'}`}>
          <Video className={`w-5 h-5 ${isUpcoming ? 'text-blue-600' : 'text-gray-400'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-gray-900">{a.title}</p>
              <p className="text-sm text-gray-500 mt-0.5">by {facultyName}</p>
            </div>
            {isUpcoming && (
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0">Upcoming</span>
            )}
          </div>

          {a.content && (
            <p className="text-sm text-gray-700 mt-2 leading-relaxed">{a.content}</p>
          )}

          <div className="flex items-center flex-wrap gap-4 mt-3">
            {sessionDate && (
              <div className="flex items-center gap-1.5 text-sm text-gray-500">
                <Calendar className="w-4 h-4" />
                <span>{sessionDate.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
            )}
            {sessionDate && (
              <div className="flex items-center gap-1.5 text-sm text-gray-500">
                <Clock className="w-4 h-4" />
                <span>{sessionDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            )}
          </div>

          {meetLink && (
            <a
              href={meetLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 mt-3 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                isUpcoming ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-100 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Video className="w-4 h-4" />
              {isUpcoming ? 'Join Session' : 'Recording Link'}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

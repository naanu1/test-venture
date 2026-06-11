'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Target, TrendingUp, BookOpen, BarChart3, Clock, ChevronRight,
  Rocket, Brain, Presentation, Lightbulb, UserPen,
} from 'lucide-react';
import { UserJourneyStepper } from '@/modules/user/components/UserJourneyStepper';
import UserProfileModal from '@/modules/user/components/UserProfileModal';
import type { UserJourneyStage } from '@/modules/user/lib/journey';

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  submitted: 'bg-amber-50 text-amber-700',
  in_review: 'bg-blue-50 text-blue-700',
  approved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
};

export default function SyllabusCompleteClient({
  days,
  progressPercent,
}: {
  days: any[];
  progressPercent: number;
}) {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <Link href="/user/syllabus" className="text-sm text-gray-500 hover:text-gray-900 mb-2 inline-block">← Back to Syllabus</Link>
        <h1 className="text-2xl font-bold text-gray-900">Complete Syllabus</h1>
        <p className="text-gray-500 text-sm mt-1">Work through each activity and submit workbooks for review.</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-5">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-semibold">Overall progress</span>
          <span className="text-[hsl(var(--primary))] font-bold">{progressPercent}% approved</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-[hsl(var(--primary))] rounded-full" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      <div className="space-y-4">
        {days.map(day => (
          <div key={day.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
              <p className="text-xs font-bold text-[hsl(var(--primary))] uppercase">Day {day.day_number}</p>
              <h2 className="font-bold text-gray-900">{day.title}</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {(day.activities || []).map((act: any) => (
                <div key={act.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {act.activity_number}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{act.title}</p>
                    <span className={`inline-block text-[10px] font-bold uppercase mt-1 px-2 py-0.5 rounded-full ${STATUS_COLORS[act.submission_status] || STATUS_COLORS.draft}`}>
                      {(act.submission_status || 'not_started').replace('_', ' ')}
                    </span>
                  </div>
                  <Link
                    href={`/user/syllabus/${day.id}/workbook/${act.id}`}
                    className="flex items-center gap-1 px-3 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-lg text-xs font-semibold hover:opacity-90 flex-shrink-0"
                  >
                    Open <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MyProgressClient({
  firstName,
  userJourneyStage,
  venture,
  syllabusProgress,
  application,
  user,
}: {
  firstName: string;
  userJourneyStage: UserJourneyStage;
  venture: any;
  syllabusProgress: any;
  application: any;
  user: any;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const ideaData = application?.idea_data || {};
  const approved = syllabusProgress?.approvedCount || 0;
  const submitted = syllabusProgress?.submittedCount || 0;
  const total = syllabusProgress?.totalActivities || 0;

  const quickAccess = [
    { href: '/user/venture', icon: Rocket, title: 'Venture Builder', desc: 'Canvas, Biz Model, 5V & Pitch' },
    { href: '/user/idea-analysis', icon: BarChart3, title: 'Idea Analysis', desc: 'AI validation scores & insights' },
    { href: '/user/ai-cofounder', icon: Brain, title: 'AI Co-Founder', desc: 'Chat with your AI partner' },
    { href: '/user/venture?tab=pitch', icon: Presentation, title: 'Pitch Builder', desc: 'Generate & submit your pitch deck' },
  ];

  const fiveV = venture?.lean_canvas?.five_v;
  const fiveVScore = fiveV?.overall_score;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">My Progress</h1>
          <p className="text-gray-500 mt-1">Welcome back, {firstName}! Track your programme progress below.</p>
        </div>
        <button
          onClick={() => setProfileOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:border-[hsl(var(--primary))]/40 hover:text-[hsl(var(--primary))] transition-colors self-start"
        >
          <UserPen className="w-4 h-4" />
          Edit Profile
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Your Journey</p>
        <UserJourneyStepper currentStage={userJourneyStage} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Validation Score', value: venture?.validation_score ?? '—', icon: BarChart3, color: 'text-[hsl(var(--primary))]' },
          { label: 'Readiness Score', value: venture?.readiness_score ?? '—', icon: TrendingUp, color: 'text-blue-600' },
          { label: '5V Framework', value: fiveVScore ? `${fiveVScore}/100` : '—', icon: Target, color: 'text-purple-600' },
          { label: 'Deliverables', value: `${submitted}/${total || 0}`, sub: approved > 0 ? `${approved} approved` : undefined, icon: BookOpen, color: 'text-teal-600' },
        ].map(stat => (
          <div key={stat.label} className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-gray-900 capitalize">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            {'sub' in stat && stat.sub && (
              <p className="text-[10px] text-[hsl(var(--primary))] font-semibold mt-1">{stat.sub}</p>
            )}
          </div>
        ))}
      </div>

      {ideaData.startup_name && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <h2 className="font-bold text-gray-900 mb-2">{ideaData.startup_name}</h2>
          {ideaData.one_liner && <p className="text-sm text-gray-500 italic mb-3">&ldquo;{ideaData.one_liner}&rdquo;</p>}
          {ideaData.problem_statement && (
            <p className="text-sm text-gray-700 leading-relaxed line-clamp-3">{ideaData.problem_statement}</p>
          )}
        </div>
      )}

      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Quick Access</p>
        <div className="grid sm:grid-cols-2 gap-4">
          {quickAccess.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-start gap-4 bg-white border border-gray-200 rounded-2xl p-5 hover:border-[hsl(var(--primary))]/30 hover:shadow-sm transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] flex items-center justify-center flex-shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 group-hover:text-[hsl(var(--primary))] transition-colors">{item.title}</p>
                <p className="text-sm text-gray-500 mt-0.5">{item.desc}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-[hsl(var(--primary))] flex-shrink-0 mt-1" />
            </Link>
          ))}
        </div>
      </div>

      <UserProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        application={application}
      />
    </div>
  );
}

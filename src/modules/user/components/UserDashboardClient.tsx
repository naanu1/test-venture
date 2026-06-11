'use client';

import React from 'react';
import Link from 'next/link';
import {
  Target, TrendingUp, BookOpen, Brain, Presentation, Lightbulb,
  Users, Shield, Zap, FileText, Calendar,
} from 'lucide-react';
import { FounderJourneyTimeline } from '@/modules/user/components/UserJourneyStepper';
import type { FounderJourneyStage } from '@/modules/user/lib/journey';

function MetricCard({
  label, value, icon: Icon, accent, barColor,
}: {
  label: string; value: string | number; icon: React.ElementType; accent: string; barColor: string;
}) {
  const numVal = typeof value === 'number' ? value : null;
  const barWidth = numVal != null ? `${Math.min(numVal, 100)}%` : '0%';

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 relative overflow-hidden">
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-semibold text-gray-500">{label}</p>
        <Icon className={`w-5 h-5 ${accent}`} />
      </div>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-100">
        <div className={`h-full ${barColor} rounded-r transition-all`} style={{ width: barWidth }} />
      </div>
    </div>
  );
}

function QuickTile({ href, icon: Icon, label, color }: {
  href: string; icon: React.ElementType; label: string; color: string;
}) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-200 rounded-2xl hover:border-[hsl(var(--primary))]/30 hover:shadow-sm transition-all text-center flex-1 min-w-[100px]"
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-xs font-semibold text-gray-700 leading-tight">{label}</span>
    </Link>
  );
}

function formatStage(stage?: string) {
  if (!stage) return 'Idea';
  return stage.charAt(0).toUpperCase() + stage.slice(1).replace('_', ' ');
}

export default function UserDashboardClient({
  firstName,
  validationScore,
  readinessScore,
  deliverablesDone,
  deliverablesApproved,
  deliverablesTotal,
  activeSprintLabel,
  founderStage,
  ventureName,
  ideaStage,
}: {
  firstName: string;
  validationScore: number | null;
  readinessScore: number | null;
  deliverablesDone: number;
  deliverablesApproved?: number;
  deliverablesTotal: number;
  activeSprintLabel: string;
  founderStage: FounderJourneyStage;
  ventureName?: string;
  ideaStage?: string;
}) {
  const val = validationScore != null ? validationScore : '—';
  const ready = readinessScore != null ? readinessScore : '—';
  const sprintLabel = activeSprintLabel && activeSprintLabel !== '—' ? activeSprintLabel : '—';

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Welcome back, {firstName} 👋
          </h1>
          <p className="text-gray-500 mt-1">
            {ventureName ? `Working on "${ventureName}"` : 'Ready to build something amazing?'}
          </p>
        </div>
        <span className="flex-shrink-0 text-xs font-bold px-3 py-1.5 rounded-full bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border border-[hsl(var(--primary))]/20 capitalize">
          {formatStage(ideaStage || founderStage)}
        </span>
      </div>

      <div className="flex flex-wrap gap-3">
        <QuickTile href="/user/venture" icon={FileText} label="Lean Canvas" color="bg-blue-50 text-blue-600" />
        <QuickTile href="/user/venture?tab=pitch" icon={Presentation} label="Build Pitch" color="bg-amber-50 text-amber-600" />
        <QuickTile href="/user/ai-cofounder" icon={Brain} label="AI Co-Founder" color="bg-purple-50 text-purple-600" />
        <QuickTile href="/user/idea-analysis" icon={Target} label="Validate Idea" color="bg-green-50 text-green-600" />
        <QuickTile href="/user/mentors" icon={Users} label="Find Mentors" color="bg-pink-50 text-pink-600" />
        <QuickTile href="/user/syllabus" icon={Calendar} label="Syllabus Work" color="bg-emerald-50 text-emerald-600" />
      </div>

      <div className="space-y-2">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Validation Score" value={val} icon={Target} accent="text-[hsl(var(--primary))]" barColor="bg-[hsl(var(--primary))]" />
          <MetricCard label="Investor Readiness" value={ready} icon={TrendingUp} accent="text-blue-600" barColor="bg-blue-400" />
          <MetricCard label="Deliverables Done" value={`${deliverablesDone}/${deliverablesTotal || 0}`} icon={Shield} accent="text-purple-600" barColor="bg-purple-400" />
          <MetricCard label={sprintLabel === '—' ? 'No Active Sprint' : 'Active Sprint'} value={sprintLabel} icon={BookOpen} accent="text-amber-600" barColor="bg-amber-400" />
        </div>
        {deliverablesDone > 0 && (
          <p className="text-xs text-gray-500 px-1">
            {deliverablesApproved ?? 0} approved by admin
            {(deliverablesDone - (deliverablesApproved ?? 0)) > 0 &&
              ` · ${deliverablesDone - (deliverablesApproved ?? 0)} awaiting review`}
          </p>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8">
        <h2 className="font-bold text-gray-900 flex items-center gap-2 mb-6">
          <Zap className="w-5 h-5 text-[hsl(var(--primary))]" /> Your Founder Journey
        </h2>
        <FounderJourneyTimeline currentStage={founderStage} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/user/venture" className="inline-flex items-center gap-2 px-4 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl text-sm font-semibold hover:opacity-90">
          <BookOpen className="w-4 h-4" /> Venture Builder
        </Link>
        <Link href="/user/my-progress" className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-white">
          <Lightbulb className="w-4 h-4" /> My Progress
        </Link>
      </div>
    </div>
  );
}

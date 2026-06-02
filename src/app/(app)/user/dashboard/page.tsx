/**
 * app/(app)/user/dashboard/page.tsx
 * 
 * Student / Founder main dashboard.
 * Shows: welcome, AI scores (validation + readiness), quick actions,
 * idea profile from application, and enrolled program info.
 * 
 * All data fetched server-side. AI scores are from `ventures` table (populated by AI V1/V2).
 */
import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect } from 'next/navigation';
import {
  Target, TrendingUp, BookOpen, Brain, Rocket, Lightbulb,
  Briefcase, MapPin, Tag, ArrowRight, CheckCircle2, Clock
} from 'lucide-react';
import Link from 'next/link';

// --- Score Card Component ---
function ScoreCard({ label, score, icon: Icon, color, bgColor }: {
  label: string; score: number; icon: any; color: string; bgColor: string;
}) {
  const pct = Math.min(Math.max(score, 0), 100);
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bgColor}`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium">{label}</p>
          <p className={`text-2xl font-bold ${color}`}>{pct}<span className="text-sm font-normal text-gray-400">/100</span></p>
        </div>
      </div>
      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${color.replace('text-', 'bg-')}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// --- Quick Action Card ---
function QuickAction({ href, icon: Icon, label, description, badge }: {
  href: string; icon: any; label: string; description: string; badge?: string;
}) {
  return (
    <Link href={href} className="group flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-2xl hover:border-gray-400 hover:shadow-sm transition-all">
      <div className="w-10 h-10 rounded-xl bg-gray-100 group-hover:bg-gray-900 flex items-center justify-center transition-colors flex-shrink-0">
        <Icon className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-gray-900">{label}</p>
          {badge && <span className="text-[10px] px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full font-bold uppercase tracking-wide">{badge}</span>}
        </div>
        <p className="text-xs text-gray-500 truncate">{description}</p>
      </div>
      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-gray-900 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
    </Link>
  );
}

export default async function UserDashboardPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'user') redirect('/');

  // Fetch venture (AI scores)
  const { data: venture } = await supabase
    .from('ventures')
    .select('id, name, description, validation_score, readiness_score, ai_version, stage')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  // Fetch latest application (for idea profile display)
  const { data: application } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', user.id)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .single();

  // Fetch enrolled program
  const { data: enrollment } = await supabase
    .from('program_enrollments')
    .select('*, programs(name, type, description)')
    .eq('user_id', user.id)
    .single();

  // Fetch workbook progress
  const { data: workbooks } = await supabase
    .from('workbooks')
    .select('id, status, day_number')
    .eq('user_id', user.id);

  const completedWorkbooks = workbooks?.filter(w => w.status === 'completed').length || 0;
  const totalWorkbooks = workbooks?.length || 0;

  const firstName = user.full_name?.split(' ')[0] || 'Builder';
  const program = (enrollment?.programs as any);
  const ideaData = application?.idea_data || {};
  const workExp = application?.work_experience || {};

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Welcome header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Welcome back, {firstName} 👋
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            {venture ? `Building "${venture.name}"` : 'Ready to build something amazing?'}
            {program ? ` · ${program.name}` : ''}
          </p>
        </div>
        {venture?.ai_version && venture.ai_version > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-200 rounded-xl flex-shrink-0">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <span className="text-xs font-semibold text-green-700">AI Analysis V{venture.ai_version} Ready</span>
          </div>
        )}
      </div>

      {/* AI Score Cards */}
      {venture ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ScoreCard label="Validation Score" score={venture.validation_score || 0} icon={Target} color="text-blue-600" bgColor="bg-blue-50" />
          <ScoreCard label="Readiness Score" score={venture.readiness_score || 0} icon={TrendingUp} color="text-green-600" bgColor="bg-green-50" />
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Workbooks</p>
                <p className="text-2xl font-bold text-purple-600">{completedWorkbooks}<span className="text-sm font-normal text-gray-400">/{totalWorkbooks}</span></p>
              </div>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-purple-500 transition-all duration-1000"
                style={{ width: totalWorkbooks > 0 ? `${Math.round(completedWorkbooks / totalWorkbooks * 100)}%` : '0%' }} />
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-3 mb-3">
            <Brain className="w-6 h-6 text-gray-300" />
            <p className="font-semibold">Your AI analysis is being prepared</p>
          </div>
          <p className="text-gray-400 text-sm">Once an admin reviews your application, your AI Co-Founder will generate your Lean Canvas, Customer Personas, and Validation Report automatically.</p>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <QuickAction href="/user/syllabus" icon={BookOpen} label="Continue Syllabus" description={program ? `${program.name} — Day ${completedWorkbooks + 1}` : 'Your daily learning modules'} badge="today" />
          <QuickAction href="/user/venture" icon={Rocket} label="Venture Builder" description="Edit your Canvas, Personas, and GTM strategy" />
          <QuickAction href="/user/ai-cofounder" icon={Brain} label="AI Co-Founder" description="Get expert feedback on your startup idea" />
          <QuickAction href="/user/ideas" icon={TrendingUp} label="Ideas & Scoring" description="View your full AI analysis and version history" />
        </div>
      </div>

      {/* Idea Profile */}
      {application && (ideaData.startup_name || ideaData.problem_statement) && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Lightbulb className="w-5 h-5 text-gray-700" />
            <h2 className="font-bold text-gray-900">Your Idea Profile</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 font-medium">From application</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-3">
              {ideaData.startup_name && <p className="text-lg font-bold text-gray-900">{ideaData.startup_name}</p>}
              {ideaData.one_liner && <p className="text-sm text-gray-500 italic">"{ideaData.one_liner}"</p>}
              <div className="space-y-2">
                {workExp.current_role && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Briefcase className="w-4 h-4 text-gray-400" />
                    {workExp.current_role}
                  </div>
                )}
                {(application.city || application.country) && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    {[application.city, application.country].filter(Boolean).join(', ')}
                  </div>
                )}
                {workExp.industry && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Tag className="w-4 h-4 text-gray-400" />
                    {workExp.industry}
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-3">
              {ideaData.problem_statement && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Problem</p>
                  <p className="text-sm text-gray-700 leading-relaxed">{ideaData.problem_statement.slice(0, 200)}{ideaData.problem_statement.length > 200 ? '...' : ''}</p>
                </div>
              )}
              {ideaData.target_customer && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Target Customer</p>
                  <p className="text-sm text-gray-700">{ideaData.target_customer}</p>
                </div>
              )}
              {ideaData.idea_stage && (
                <span className="inline-block text-xs px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-100 rounded-full font-medium capitalize">
                  {ideaData.idea_stage.replace('_', ' ')} stage
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

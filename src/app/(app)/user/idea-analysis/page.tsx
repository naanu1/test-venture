/**
 * app/(app)/user/idea-analysis/page.tsx — Idea Analysis with AI left, user data right
 */
import React from 'react';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { redirect } from 'next/navigation';
import { Sparkles, Clock } from 'lucide-react';
import IdeaAnalysisClient from '@/modules/user/components/IdeaAnalysisClient';

export default async function IdeaAnalysisPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const { data: user } = await supabase.from('users').select('id, role, approval_status').eq('clerk_id', userId).single();
  if (!user || user.role !== 'user') redirect('/');

  const [{ data: venture }, { data: application }] = await Promise.all([
    supabase.from('ventures').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).single(),
    supabase.from('applications').select('idea_data, work_experience, city, country, initial_ai_completed, allow_initial_ai').eq('user_id', user.id).order('submitted_at', { ascending: false }).limit(1).single(),
  ]);

  const hasAnalysis = venture && venture.validation_score != null && venture.validation_score !== undefined;

  if (!hasAnalysis) {
    const waitingApproval = user.approval_status === 'pending';
    const waitingAi = user.approval_status === 'approved' && !application?.initial_ai_completed;

    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <div className="w-20 h-20 rounded-2xl bg-[hsl(var(--primary))]/10 flex items-center justify-center mx-auto">
          <Sparkles className="w-10 h-10 text-[hsl(var(--primary))]" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Idea Analysis</h1>
        <p className="text-gray-500 max-w-md mx-auto leading-relaxed">
          {waitingApproval
            ? 'Once an administrator approves your application, they can run your initial AI analysis to generate your validation report.'
            : waitingAi
              ? 'Your application is approved. An administrator will run your initial AI analysis shortly.'
              : 'Your AI analysis has not been generated yet. Contact your programme admin if this persists.'}
        </p>
        <div className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border ${
          waitingApproval ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-blue-50 border-blue-200 text-blue-700'
        }`}>
          <Clock className="w-4 h-4" />
          {waitingApproval ? 'Waiting for admin approval' : 'Waiting for initial AI analysis'}
        </div>
      </div>
    );
  }

  return <IdeaAnalysisClient venture={venture} application={application} />;
}

/**
 * app/(app)/user/dashboard/page.tsx — Student dashboard (reference UI)
 */
import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { getUserProgressDataAction } from '@/modules/user/actions/progress';
import UserDashboardClient from '@/modules/user/components/UserDashboardClient';

export default async function UserDashboardPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const data = await getUserProgressDataAction().catch(() => null);
  if (!data) redirect('/');

  const firstName = data.user.full_name?.split(' ')[0] || 'Builder';
  const submitted = data.syllabusProgress?.submittedCount || 0;
  const approved = data.syllabusProgress?.approvedCount || 0;
  const total = data.syllabusProgress?.totalActivities || 0;

  const ideaStage = data.application?.idea_data?.idea_stage || data.venture?.stage;

  return (
    <div className="p-6">
      <UserDashboardClient
        firstName={firstName}
        validationScore={data.venture?.validation_score ?? null}
        readinessScore={data.venture?.readiness_score ?? null}
        deliverablesDone={submitted}
        deliverablesApproved={approved}
        deliverablesTotal={total}
        activeSprintLabel={data.program?.name?.slice(0, 18) || '—'}
        founderStage={data.founderJourneyStage}
        ventureName={data.venture?.name}
        ideaStage={ideaStage}
      />
    </div>
  );
}

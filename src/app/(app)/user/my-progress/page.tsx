import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { getUserProgressDataAction } from '@/modules/user/actions/progress';
import { MyProgressClient } from '@/modules/user/components/SyllabusCompleteClient';

export default async function MyProgressPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const data = await getUserProgressDataAction();
  const firstName = data.user.full_name?.split(' ')[0] || 'Builder';

  return (
    <div className="p-6">
      <MyProgressClient
        firstName={firstName}
        userJourneyStage={data.userJourneyStage}
        venture={data.venture}
        syllabusProgress={data.syllabusProgress}
        application={data.application}
        user={data.user}
      />
    </div>
  );
}

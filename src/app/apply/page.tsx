'use client';
/**
 * app/apply/page.tsx — Onboarding router (student / faculty)
 */
import React, { Suspense, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import UserOnboarding from '@/modules/onboarding/components/UserOnboarding';
import FacultyOnboarding from '@/modules/onboarding/components/FacultyOnboarding';

function OnboardingRouter() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const role = searchParams.get('role');

  useEffect(() => {
    if (!role || !['student', 'faculty'].includes(role)) {
      router.replace('/');
    }
  }, [role, router]);

  if (!role) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F4F6]">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (role === 'student') return <UserOnboarding />;
  return <FacultyOnboarding />;
}

export default function ApplyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#F3F4F6]">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    }>
      <OnboardingRouter />
    </Suspense>
  );
}

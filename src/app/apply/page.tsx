'use client';
/**
 * app/apply/page.tsx — Onboarding Router
 * 
 * Reads ?role= from URL and renders the correct independent onboarding form.
 * Admin: simple direct signup, no multi-step form.
 * Student (user): 3-step form with program selection and idea details.
 * Faculty: 2-step form with teaching expertise and program selection.
 * 
 * If no role param, redirects back to landing page.
 */
import React, { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import UserOnboarding from '@/components/onboarding/UserOnboarding';
import FacultyOnboarding from '@/components/onboarding/FacultyOnboarding';

function OnboardingRouter() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const role = searchParams.get('role');

  useEffect(() => {
    // If no role param, send back to landing
    if (!role || !['student', 'faculty'].includes(role)) {
      router.replace('/');
    }
  }, [role, router]);

  if (!role) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header bar - consistent across all onboardings */}
      <div className="bg-gray-900 px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center p-1">
          <img
            src="https://media.base44.com/images/public/69c308cde27b1610be1d49a0/f6d1cf660_vs_logo.png"
            alt="VS"
            className="w-full h-full object-contain"
          />
        </div>
        <span className="text-white text-sm font-semibold">Venture School</span>
        <span className="ml-auto text-gray-400 text-xs uppercase tracking-wider">
          {role === 'student' ? 'Student Application' : 'Faculty Application'}
        </span>
      </div>

      {/* Role-specific onboarding */}
      {role === 'student' && <UserOnboarding />}
      {role === 'faculty' && <FacultyOnboarding />}
    </div>
  );
}

export default function ApplyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    }>
      <OnboardingRouter />
    </Suspense>
  );
}

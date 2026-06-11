import React from 'react';
import Link from 'next/link';
import { VS_LOGO_URL } from '@/lib/auth/clerkAppearance';

export function AuthShell({
  mode,
  children,
}: {
  mode: 'sign-in' | 'sign-up';
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#ECEEF1] py-12 px-4 sm:px-6">
      <div className="w-full max-w-[420px]">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-[72px] h-[72px] rounded-full bg-black flex items-center justify-center mb-5 shadow-lg ring-4 ring-white/80 overflow-hidden p-3.5">
            <img src={VS_LOGO_URL} alt="Venture School" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-[1.35rem] sm:text-2xl font-bold text-gray-900 tracking-tight leading-snug">
            Welcome to Venture School
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            {mode === 'sign-in' ? 'Sign in to continue' : 'Create your account to get started'}
          </p>
        </div>

        <div className="auth-clerk-shell bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-gray-100/90 overflow-hidden">
          <div className="px-6 py-7 sm:px-8 sm:py-8">
            {children}
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          {mode === 'sign-in' ? (
            <>
              Don&apos;t have an account?{' '}
              <Link href="/sign-up" className="text-gray-900 font-semibold hover:underline">
                Sign up
              </Link>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <Link href="/sign-in" className="text-gray-900 font-semibold hover:underline">
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

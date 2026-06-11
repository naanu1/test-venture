'use client';
/**
 * app/page.tsx — Landing Page (Role Selector)
 * 
 * The entry point for all users. 
 * Step 1: Choose role (Student / Faculty / Admin)
 * Step 2: New Application OR Returning User
 * 
 * RETURNING USER LOGIC: We call /api/auth/role to check what role they
 * actually have in the DB, then redirect to the CORRECT dashboard — not
 * just blindly send them somewhere based on their selection.
 */
import React, { useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Rocket, ArrowRight, LogIn, Shield, GraduationCap, ArrowLeft, UserPlus, Loader2, X } from 'lucide-react';
import { useUser, useClerk } from '@clerk/nextjs';

// Toast notification state
type ToastType = { message: string; type: 'error' | 'info' | 'success' } | null;

function Toast({ toast, onClose }: { toast: ToastType; onClose: () => void }) {
  if (!toast) return null;
  const colors = {
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    success: 'bg-green-50 border-green-200 text-green-800',
  };
  return (
    <div className={`fixed top-6 right-6 z-50 max-w-sm px-4 py-3 rounded-xl border shadow-lg flex items-start gap-3 animate-in slide-in-from-top-2 duration-300 ${colors[toast.type]}`}>
      <p className="text-sm font-medium flex-1">{toast.message}</p>
      <button onClick={onClose} className="opacity-60 hover:opacity-100"><X className="w-4 h-4" /></button>
    </div>
  );
}

const ROLE_DASHBOARD: Record<string, string> = {
  admin: '/admin',
  user: '/user/dashboard',
  faculty: '/faculty/dashboard',
};

const ROLE_SETUP_PATH: Record<string, string> = {
  admin: '/admin-setup',
  user: '/apply?role=student',
  faculty: '/apply?role=faculty',
  student: '/apply?role=student',
};

function LandingContent() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [checkingRole, setCheckingRole] = useState(false);
  const [toast, setToast] = useState<ToastType>(null);
  const { isSignedIn, isLoaded } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();

  const showToast = (message: string, type: ToastType['type'] = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Handle "Returning User" click
  const handleReturningUser = async (selectedRole: string) => {
    const targetUrl = `/api/auth/role-redirect?role=${selectedRole}`;
    
    if (!isSignedIn) {
      // Not signed in → route to generic sign in with redirect param
      router.push(`/sign-in?redirect_url=${encodeURIComponent(targetUrl)}`);
      return;
    }
    // Already signed in → route to redirect handler
    router.push(targetUrl);
  };

  // Handle "New Application" click
  const handleNewApplication = async (role: string) => {
    if (isSignedIn) {
      await signOut(); // Force sign out so they can create a new account
    }
    const targetUrl = ROLE_SETUP_PATH[role];
    router.push(`/sign-up?redirect_url=${encodeURIComponent(targetUrl)}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="w-full max-w-sm space-y-8">
        {/* Logo + Header */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-20 h-20 rounded-3xl bg-gray-900 flex items-center justify-center p-4 shadow-xl">
            <img
              src="https://media.base44.com/images/public/69c308cde27b1610be1d49a0/f6d1cf660_vs_logo.png"
              alt="Venture School"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight leading-tight">
              Welcome to<br />
              <span className="text-gray-900">Venture School</span>
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              {selectedRole
                ? `Continue as ${selectedRole === 'student' ? 'Student / Founder' : selectedRole === 'faculty' ? 'Faculty / Mentor' : 'Administrator'}`
                : "Choose how you'd like to continue"}
            </p>
          </div>
        </div>

        {/* Loading */}
        {!isLoaded && (
          <div className="flex justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        )}

        {/* Step 1: Select Role */}
        {isLoaded && !selectedRole && (
          <div className="space-y-3 animate-in fade-in duration-300">
            {/* Student */}
            {/* <button
              id="role-student"
              onClick={() => setSelectedRole('student')}
              className="w-full group rounded-2xl border-2 border-green-200 bg-green-50 hover:border-green-400 hover:bg-green-100 transition-all p-5 text-left flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                <Rocket className="w-5 h-5 text-green-700" />
              </div>
              <div className="flex-1">
                <p className="text-gray-900 font-bold text-base">Student / Founder</p>
                <p className="text-gray-500 text-sm mt-0.5">Apply for a programme & build</p>
              </div>
              <ArrowRight className="w-5 h-5 text-green-600 group-hover:translate-x-0.5 transition-transform flex-shrink-0" />
            </button> */}

            {/* Faculty */}
            {/* <button
              id="role-faculty"
              onClick={() => setSelectedRole('faculty')}
              className="w-full group rounded-2xl border-2 border-purple-200 bg-purple-50 hover:border-purple-400 hover:bg-purple-100 transition-all p-5 text-left flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                <GraduationCap className="w-5 h-5 text-purple-700" />
              </div>
              <div className="flex-1">
                <p className="text-gray-900 font-bold text-base">Faculty / Mentor</p>
                <p className="text-gray-500 text-sm mt-0.5">Teach, mentor & review students</p>
              </div>
              <ArrowRight className="w-5 h-5 text-purple-600 group-hover:translate-x-0.5 transition-transform flex-shrink-0" />
            </button> */}

            {/* Admin */}
            <button
              id="role-admin"
              onClick={() => setSelectedRole('admin')}
              className="w-full group rounded-2xl border-2 border-blue-200 bg-blue-50 hover:border-blue-400 hover:bg-blue-100 transition-all p-5 text-left flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 text-blue-700" />
              </div>
              <div className="flex-1">
                <p className="text-gray-900 font-bold text-base">Administrator</p>
                <p className="text-gray-500 text-sm mt-0.5">Manage users, programs & syllabus</p>
              </div>
              <ArrowRight className="w-5 h-5 text-blue-600 group-hover:translate-x-0.5 transition-transform flex-shrink-0" />
            </button>
          </div>
        )}

        {/* Step 2: New Application vs Returning User */}
        {isLoaded && selectedRole && (
          <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <button
              onClick={() => setSelectedRole(null)}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to roles
            </button>

            {/* New Application */}
            <button
              id="btn-new-application"
              onClick={() => handleNewApplication(selectedRole)}
              className="w-full group rounded-2xl border-2 border-green-200 bg-green-50 hover:border-green-400 hover:bg-green-100 transition-all p-5 text-left flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                <UserPlus className="w-5 h-5 text-green-700" />
              </div>
              <div className="flex-1">
                <p className="text-gray-900 font-bold text-base">New Application</p>
                <p className="text-gray-500 text-sm mt-0.5">Create a new profile & apply</p>
              </div>
              <ArrowRight className="w-5 h-5 text-green-600 group-hover:translate-x-0.5 transition-transform flex-shrink-0" />
            </button>

            {/* Returning User */}
            <button
              id="btn-returning-user"
              onClick={() => handleReturningUser(selectedRole)}
              disabled={checkingRole}
              className="w-full group rounded-2xl border-2 border-gray-200 bg-white hover:border-gray-400 hover:bg-gray-50 transition-all p-5 text-left flex items-center gap-4 disabled:opacity-60"
            >
              <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                {checkingRole
                  ? <Loader2 className="w-5 h-5 text-gray-600 animate-spin" />
                  : <LogIn className="w-5 h-5 text-gray-600" />
                }
              </div>
              <div className="flex-1">
                <p className="text-gray-900 font-bold text-base">Returning User</p>
                <p className="text-gray-500 text-sm mt-0.5">
                  {checkingRole ? 'Verifying your account...' : 'Login to your dashboard'}
                </p>
              </div>
              {!checkingRole && <ArrowRight className="w-5 h-5 text-gray-400 group-hover:translate-x-0.5 transition-transform flex-shrink-0" />}
            </button>
          </div>
        )}

        <p className="text-center text-xs text-gray-400">
          Sign in with Google, Microsoft, Apple or email
        </p>
      </div>
    </div>
  );
}

export default function Welcome() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    }>
      <LandingContent />
    </Suspense>
  );
}

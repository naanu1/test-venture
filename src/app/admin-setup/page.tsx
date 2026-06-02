'use client';

import { useUser } from '@clerk/nextjs';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function AdminSetupPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded) {
      if (user) {
        // We have the session, so call the API to create the admin row
        fetch('/api/auth/admin-setup-api', { method: 'POST' })
          .then(res => res.json())
          .then(data => {
            if (data.success) {
              // Redirect to the admin dashboard on success
              window.location.href = '/admin';
            } else {
              router.push('/?error=admin_setup_failed');
            }
          })
          .catch(() => router.push('/?error=server_error'));
      } else {
        // If they managed to get here without a session, send them to sign in
        router.push('/sign-in?redirect_url=/admin-setup');
      }
    }
  }, [isLoaded, user, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-sm w-full">
        <Loader2 className="w-10 h-10 animate-spin text-gray-900 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Setting up Admin</h2>
        <p className="text-sm text-gray-500">Please wait while we configure your account permissions...</p>
      </div>
    </div>
  );
}

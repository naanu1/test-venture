'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AccountSetupPending() {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => router.refresh(), 3000);
    return () => clearInterval(id);
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-gray-500 mb-2">Setting up your account...</p>
        <p className="text-xs text-gray-400">Checking again in a few seconds.</p>
      </div>
    </div>
  );
}

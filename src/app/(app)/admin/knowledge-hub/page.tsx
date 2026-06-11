import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { Sparkles } from 'lucide-react';

export default async function AdminKnowledgeHubPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'admin') {
    redirect('/?error=mismatch&expected=admin');
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-2">
        <Sparkles className="w-7 h-7 text-[hsl(var(--primary))]" />
        <h1 className="text-2xl font-bold text-gray-900">Knowledge Hub</h1>
      </div>
      <p className="text-gray-500 mb-8">Manage articles, resources, and learning content for students.</p>
      <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-16 text-center">
        <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="font-semibold text-gray-700">Coming soon</p>
        <p className="text-sm text-gray-400 mt-1">Knowledge Hub CMS will be available in the next release.</p>
      </div>
    </div>
  );
}

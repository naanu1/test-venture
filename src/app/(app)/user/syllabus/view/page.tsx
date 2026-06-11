import React from 'react';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';
import { getStudentProgramAction } from '@/modules/user/actions/syllabus';
import SyllabusOverviewClient from '@/modules/user/components/SyllabusOverviewClient';

export default async function SyllabusViewPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const { data: user } = await supabase.from('users').select('id, role').eq('clerk_id', userId).single();
  if (!user || user.role !== 'user') redirect('/?error=mismatch&expected=student');

  const program = await getStudentProgramAction();
  if (!program) redirect('/user/syllabus');

  const { data: modules } = await supabase
    .from('workbook_templates')
    .select('id, title, day_number, syllabus_data')
    .eq('program_id', program.id)
    .order('day_number', { ascending: true });

  const allModules = modules || [];
  const firstModule = allModules[0];
  const sd = firstModule?.syllabus_data || {};

  const meta = {
    badge_label: sd.badge_label,
    syllabus_name: sd.syllabus_name || program.name,
    syllabus_description: sd.syllabus_description || program.description,
    subtitle: sd.subtitle,
    outcomes: sd.outcomes,
  };

  if (allModules.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center py-16">
        <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">Curriculum is being prepared.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <Link href="/user/syllabus" className="text-sm text-gray-500 hover:text-gray-900 mb-4 inline-block">← Back to Syllabus</Link>
      <SyllabusOverviewClient program={program} modules={allModules} meta={meta} />
    </div>
  );
}

import React from 'react';
import { getStudentProgramAction, getSyllabusModulesAction, getStudentAllSubmissionsAction } from '@/app/actions/syllabus';
import Link from 'next/link';
import { BookOpen, Calendar, CheckCircle2, Circle, Clock, Layout, PlayCircle } from 'lucide-react';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/db/supabase';

export default async function SyllabusLandingPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'user') {
    redirect('/?error=mismatch&expected=student');
  }

  const program = await getStudentProgramAction();

  if (!program) {
    return (
      <div className="max-w-4xl mx-auto p-6 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center mb-6 border border-gray-100 shadow-sm">
          <BookOpen className="w-10 h-10 text-gray-300" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">No Active Program</h1>
        <p className="text-gray-500 max-w-md mx-auto mb-8 text-lg">
          You are not enrolled in an active program yet. If you recently applied, please wait for an administrator to approve your application.
        </p>
      </div>
    );
  }

  const modules = await getSyllabusModulesAction(program.id);
  const submissions = await getStudentAllSubmissionsAction();

  const getModuleStatus = (templateId: string) => {
    const sub = submissions.find((s: any) => s.template_id === templateId);
    if (!sub) return 'not_started';
    return sub.status; // 'pending' or 'completed'
  };

  const completedCount = modules.filter(m => getModuleStatus(m.id) === 'completed' || getModuleStatus(m.id) === 'pending').length;
  const progressPercent = modules.length > 0 ? Math.round((completedCount / modules.length) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-3xl p-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Layout className="w-64 h-64" />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              {program.type.replace('-', ' ')}
            </span>
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">{program.name}</h1>
          <p className="text-gray-600 text-lg max-w-2xl leading-relaxed mb-8">{program.description}</p>
          
          {/* Progress Bar */}
          <div className="bg-gray-50 border border-gray-100 p-5 rounded-2xl max-w-md">
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-gray-900">Your Progress</span>
              <span className="font-bold text-blue-600">{progressPercent}%</span>
            </div>
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 rounded-full transition-all duration-1000 ease-out relative"
                style={{ width: `${progressPercent}%` }}
              >
                <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2s_infinite]"></div>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-3 font-medium">
              Completed {completedCount} of {modules.length} modules
            </p>
          </div>
        </div>
      </div>

      {/* Modules List */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900 px-2 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-gray-400" />
          Curriculum Modules
        </h2>
        
        <div className="grid gap-4">
          {modules.map((mod: any, index: number) => {
            const status = getModuleStatus(mod.id);
            const isCompleted = status === 'completed' || status === 'pending';
            const isNext = !isCompleted && (index === 0 || getModuleStatus(modules[index - 1].id) !== 'not_started');

            return (
              <Link 
                href={`/user/syllabus/${mod.id}`}
                key={mod.id}
                className={`group flex items-center gap-6 p-6 rounded-2xl border transition-all duration-200
                  ${isCompleted ? 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm' : ''}
                  ${isNext ? 'bg-blue-50/50 border-blue-200 hover:border-blue-300 hover:shadow-md ring-1 ring-blue-100 ring-offset-0' : ''}
                  ${!isCompleted && !isNext ? 'bg-gray-50 border-gray-100 opacity-75 hover:opacity-100 hover:bg-white' : ''}
                `}
              >
                <div className="flex-shrink-0 relative">
                  {isCompleted ? (
                    <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center border border-green-200">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    </div>
                  ) : isNext ? (
                    <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-200 relative">
                      <PlayCircle className="w-6 h-6 text-white" />
                      <div className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping opacity-20"></div>
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center border-2 border-gray-200">
                      <span className="text-gray-400 font-bold">{mod.day_number}</span>
                    </div>
                  )}
                </div>

                <div className="flex-grow">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-bold uppercase tracking-wider ${isNext ? 'text-blue-600' : 'text-gray-500'}`}>
                      {program.type.includes('week') ? 'Week' : 'Day'} {mod.day_number}
                    </span>
                    {status === 'pending' && (
                      <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded uppercase tracking-wider border border-amber-100">
                        Under Review
                      </span>
                    )}
                  </div>
                  <h3 className={`text-lg font-bold ${isCompleted ? 'text-gray-900' : isNext ? 'text-blue-900' : 'text-gray-600'}`}>
                    {mod.title}
                  </h3>
                </div>

                <div className="flex-shrink-0">
                  <button className={`px-5 py-2 rounded-xl font-semibold text-sm transition-all
                    ${isCompleted ? 'bg-gray-100 text-gray-700 group-hover:bg-gray-200' : ''}
                    ${isNext ? 'bg-blue-600 text-white shadow-md group-hover:bg-blue-700' : ''}
                    ${!isCompleted && !isNext ? 'bg-white border border-gray-200 text-gray-400 group-hover:text-gray-600' : ''}
                  `}>
                    {isCompleted ? 'Review' : isNext ? 'Start Module' : 'View'}
                  </button>
                </div>
              </Link>
            );
          })}

          {modules.length === 0 && (
            <div className="p-12 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
              <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-100">
                <Clock className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-gray-900 font-semibold text-lg mb-1">Coming Soon</h3>
              <p className="text-gray-500 max-w-sm mx-auto">Your instructors are still building out the modules for this program.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

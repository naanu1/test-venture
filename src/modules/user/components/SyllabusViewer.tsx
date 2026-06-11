'use client';

import React, { useState } from 'react';
import { ArrowLeft, BookOpen, FileText, HelpCircle, Link as LinkIcon, Send, Video, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { submitWorkbookAction } from '@/modules/user/actions/syllabus';
import { isWorkbookLocked } from '@/modules/user/lib/workbook';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

export default function SyllabusViewer({ program, moduleData, submissionData }: { program: any, moduleData: any, submissionData: any }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Initialize answers state based on existing submission or empty array
  const [answers, setAnswers] = useState<any[]>(
    submissionData?.sections_data || 
    (Array.isArray(moduleData.workbook_data) ? moduleData.workbook_data.map((q: any) => ({
      question_id: q.id,
      question: q.question,
      type: q.type,
      answer: ''
    })) : [])
  );

  const isLocked = isWorkbookLocked(submissionData?.status);
  const isSubmitted = ['submitted', 'in_review', 'pending'].includes(submissionData?.status || '');
  const isApproved = ['approved', 'completed'].includes(submissionData?.status || '');

  const syllabus = moduleData.syllabus_data || { text: '', videoUrl: '', resources: [] };
  const questions = moduleData.workbook_data || [];

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(answers.map(a => a.question_id === questionId ? { ...a, answer: value } : a));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    setIsSubmitting(true);
    try {
      const activityId = moduleData.id;
      await submitWorkbookAction(moduleData.id, moduleData.day_number, moduleData.title, activityId, answers, 'submit');
      setIsSuccess(true);
      setTimeout(() => {
        router.refresh(); // Refresh to update the server props
      }, 1500);
    } catch (err: any) {
      toast.error(err.message);
      setIsSubmitting(false);
    }
  };

  // Helper to extract YouTube ID
  const getYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url?.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoId = getYoutubeId(syllabus.videoUrl);

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between sticky top-0 bg-gray-50/90 backdrop-blur-md z-10 py-4 -mx-6 px-6 border-b border-gray-200 gap-4">
        <div>
          <Link href="/user/syllabus" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Syllabus
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{moduleData.title}</h1>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
              {program.type.includes('week') ? 'Week' : 'Day'} {moduleData.day_number}
            </span>
            {isSubmitted && (
              <span className="text-xs font-bold text-amber-600 uppercase tracking-wider bg-amber-50 px-2 py-0.5 rounded border border-amber-100 flex items-center gap-1">
                Under Review
              </span>
            )}
            {isApproved && (
              <span className="text-xs font-bold text-green-600 uppercase tracking-wider bg-green-50 px-2 py-0.5 rounded border border-green-100 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Completed
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Syllabus Content */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Syllabus</h2>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            {/* Video Player */}
            {videoId && (
              <div className="aspect-video w-full bg-black relative">
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}`}
                  title="YouTube video player"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                ></iframe>
              </div>
            )}
            
            {/* Text Content */}
            <div className="p-6">
              {syllabus.text ? (
                <div className="prose prose-blue max-w-none text-gray-700 whitespace-pre-wrap">
                  {syllabus.text}
                </div>
              ) : (
                <p className="text-gray-500 italic">No notes provided for this module.</p>
              )}
            </div>

            {/* Resources */}
            {syllabus.resources && syllabus.resources.length > 0 && (
              <div className="border-t border-gray-100 bg-gray-50 p-6">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <LinkIcon className="w-4 h-4 text-gray-400" /> Additional Resources
                </h3>
                <div className="space-y-3">
                  {syllabus.resources.map((res: any, idx: number) => (
                    <a 
                      key={idx} 
                      href={res.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all group"
                    >
                      <span className="font-medium text-gray-700 group-hover:text-blue-600">{res.title}</span>
                      <ArrowLeft className="w-4 h-4 text-gray-300 group-hover:text-blue-400 rotate-135" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Workbook Form */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
              <HelpCircle className="w-4 h-4 text-purple-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Workbook</h2>
          </div>

          <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-8">
            
            {questions.length === 0 ? (
              <div className="py-12 text-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                <p className="text-gray-500 font-medium">No workbook questions for this module.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {questions.map((q: any, index: number) => {
                  const currentAnswer = answers.find(a => a.question_id === q.id)?.answer || '';
                  
                  return (
                    <div key={q.id} className="space-y-3">
                      <label className="flex gap-3">
                        <div className="w-6 h-6 flex-shrink-0 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                          {index + 1}
                        </div>
                        <span className="font-semibold text-gray-900 text-lg">{q.question}</span>
                      </label>
                      
                      <div className="pl-9">
                        {q.type === 'long_answer' ? (
                          <textarea
                            required
                            disabled={isLocked || isSubmitting}
                            rows={4}
                            value={currentAnswer}
                            onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                            placeholder="Type your answer here..."
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none bg-gray-50 focus:bg-white transition-colors disabled:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed resize-y"
                          />
                        ) : (
                          <input
                            required
                            type="text"
                            disabled={isLocked || isSubmitting}
                            value={currentAnswer}
                            onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                            placeholder="Short answer..."
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none bg-gray-50 focus:bg-white transition-colors disabled:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!isLocked && questions.length > 0 && (
              <div className="pt-6 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={isSubmitting || isSuccess}
                  className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm
                    ${isSuccess 
                      ? 'bg-green-600 text-white' 
                      : 'bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50'
                    }
                  `}
                >
                  {isSuccess ? (
                    <>
                      <CheckCircle2 className="w-5 h-5" /> Submitted Successfully!
                    </>
                  ) : isSubmitting ? (
                    'Submitting...'
                  ) : (
                    <>
                      <Send className="w-5 h-5" /> Submit Workbook
                    </>
                  )}
                </button>
              </div>
            )}
            
            {isLocked && (
              <div className="pt-6 border-t border-gray-100 text-center p-4 bg-amber-50 rounded-xl border border-amber-100">
                <h3 className="font-bold text-amber-900 flex items-center justify-center gap-2 mb-1">
                  <CheckCircle2 className="w-5 h-5" /> 
                  Workbook Submitted
                </h3>
                <p className="text-amber-700 text-sm">
                  You have already submitted this workbook. It is currently locked for review by the instructors.
                </p>
              </div>
            )}

          </form>
        </div>

      </div>
    </div>
  );
}

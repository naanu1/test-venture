'use client';

import React, { useState } from 'react';
import { ArrowLeft, Save, Plus, Trash2, Video, FileText, Link as LinkIcon, HelpCircle, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { updateWorkbookTemplateAction } from '@/modules/programs/actions';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

export default function CMSBuilder({ program, template }: { program: any, template: any }) {
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  // Syllabus State
  const [syllabus, setSyllabus] = useState<{
    text: string;
    videoUrl: string;
    resources: { id: string, title: string, url: string }[];
  }>(template.syllabus_data?.text !== undefined ? template.syllabus_data : {
    text: '',
    videoUrl: '',
    resources: []
  });

  // Workbook State
  const [questions, setQuestions] = useState<any[]>(Array.isArray(template.workbook_data) ? template.workbook_data : []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateWorkbookTemplateAction(template.id, {
        syllabus_data: syllabus,
        workbook_data: questions
      });
      toast.error('Module saved successfully!');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const addResource = () => {
    setSyllabus({
      ...syllabus,
      resources: [...syllabus.resources, { id: Date.now().toString(), title: '', url: '' }]
    });
  };

  const removeResource = (id: string) => {
    setSyllabus({
      ...syllabus,
      resources: syllabus.resources.filter(r => r.id !== id)
    });
  };

  const updateResource = (id: string, field: string, value: string) => {
    setSyllabus({
      ...syllabus,
      resources: syllabus.resources.map(r => r.id === id ? { ...r, [field]: value } : r)
    });
  };

  const addQuestion = (type: string) => {
    setQuestions([
      ...questions, 
      { id: Date.now().toString(), type, question: '', options: type === 'multiple_choice' ? [''] : undefined }
    ]);
  };

  const updateQuestion = (id: string, field: string, value: any) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, [field]: value } : q));
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between sticky top-0 bg-gray-50/90 backdrop-blur-md z-10 py-4 -mx-6 px-6 border-b border-gray-200">
        <div>
          <Link href={`/admin/programs/${program.id}`} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to {program.name}
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{template.title}</h1>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded">
              {program.type.includes('week') ? 'Week' : 'Day'} {template.day_number}
            </span>
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-semibold disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving...' : 'Save Module'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Syllabus Editor */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Syllabus Content</h2>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-6">
            
            {/* Video Link */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <Video className="w-4 h-4 text-gray-400" />
                Video Lesson URL (Youtube/Vimeo)
              </label>
              <input
                type="url"
                placeholder="https://youtube.com/watch?v=..."
                value={syllabus.videoUrl}
                onChange={(e) => setSyllabus({ ...syllabus, videoUrl: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-gray-50 focus:bg-white transition-colors"
              />
            </div>

            {/* Main Text Content */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <FileText className="w-4 h-4 text-gray-400" />
                Lesson Notes / Context
              </label>
              <textarea
                rows={8}
                placeholder="Write the main lesson content here..."
                value={syllabus.text}
                onChange={(e) => setSyllabus({ ...syllabus, text: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-gray-50 focus:bg-white transition-colors resize-y"
              />
            </div>

            {/* Resources Links */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <LinkIcon className="w-4 h-4 text-gray-400" />
                  Additional Resources
                </label>
                <button onClick={addResource} className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Add Link
                </button>
              </div>
              
              <div className="space-y-3">
                {syllabus.resources.map((res) => (
                  <div key={res.id} className="flex items-start gap-2 bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        placeholder="Resource Title (e.g. YC Startup Playbook)"
                        value={res.title}
                        onChange={(e) => updateResource(res.id, 'title', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="url"
                        placeholder="URL (https://...)"
                        value={res.url}
                        onChange={(e) => updateResource(res.id, 'url', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <button onClick={() => removeResource(res.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-white">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {syllabus.resources.length === 0 && (
                  <p className="text-sm text-gray-400 italic px-2">No additional resources added.</p>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Right Column: Workbook Editor */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
              <HelpCircle className="w-4 h-4 text-purple-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Workbook Builder</h2>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="space-y-4">
              {questions.map((q, index) => (
                <div key={q.id} className="bg-gray-50 border border-gray-200 rounded-xl p-4 relative group">
                  <div className="absolute -top-3 -left-3 w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-sm">
                    {index + 1}
                  </div>
                  
                  <button 
                    onClick={() => removeQuestion(q.id)}
                    className="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 bg-white rounded-md p-1 shadow-sm border border-gray-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
                      {q.type.replace('_', ' ')}
                    </span>
                  </div>

                  <input
                    type="text"
                    placeholder="Type your question here..."
                    value={q.question}
                    onChange={(e) => updateQuestion(q.id, 'question', e.target.value)}
                    className="w-full px-3 py-2 border-b-2 border-gray-200 bg-transparent focus:border-purple-500 outline-none font-medium text-gray-900 mb-2"
                  />

                  {/* Visual preview of what the user will see */}
                  <div className="mt-4 p-3 bg-white rounded-lg border border-dashed border-gray-200 opacity-60 pointer-events-none">
                    {q.type === 'short_answer' && <div className="h-10 bg-gray-50 rounded border border-gray-100 w-full" />}
                    {q.type === 'long_answer' && <div className="h-24 bg-gray-50 rounded border border-gray-100 w-full" />}
                  </div>
                </div>
              ))}

              {questions.length === 0 && (
                <div className="py-12 text-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                  <p className="text-gray-500 font-medium">No workbook questions yet.</p>
                  <p className="text-sm text-gray-400 mt-1">Add questions for the founders to answer.</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-3">
              <button 
                onClick={() => addQuestion('short_answer')}
                className="flex items-center justify-center gap-2 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm text-sm font-medium"
              >
                <Plus className="w-4 h-4" /> Short Answer
              </button>
              <button 
                onClick={() => addQuestion('long_answer')}
                className="flex items-center justify-center gap-2 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm text-sm font-medium"
              >
                <Plus className="w-4 h-4" /> Long Answer
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

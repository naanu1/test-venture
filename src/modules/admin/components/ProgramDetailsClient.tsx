'use client';

import React, { useState } from 'react';
import { ArrowLeft, Plus, Calendar, Clock, Edit3, Settings, BookOpen, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { createWorkbookTemplateAction, toggleProgramPublishAction } from '@/modules/programs/actions';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

export default function ProgramDetailsClient({ program: initialProgram, initialTemplates }: { program: any, initialTemplates: any[] }) {
  const [program, setProgram] = useState(initialProgram);
  const [templates, setTemplates] = useState(initialTemplates);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState({
    dayNumber: templates.length + 1,
    title: ''
  });

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const newTemplate = await createWorkbookTemplateAction(program.id, formData.dayNumber, formData.title);
      // Insert in order
      const newTemplates = [...templates, newTemplate].sort((a, b) => a.day_number - b.day_number);
      setTemplates(newTemplates);
      setIsModalOpen(false);
      setFormData({ dayNumber: newTemplates.length + 1, title: '' });
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePublish = async () => {
    setIsPublishing(true);
    try {
      const updatedProgram = await toggleProgramPublishAction(program.id, !program.published);
      setProgram(updatedProgram);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Link href="/admin/programs" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Programs
        </Link>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-gray-900">{program.name}</h1>
              {program.published ? (
                <span className="flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 px-2.5 py-1 rounded-full border border-green-200">
                  <CheckCircle className="w-3 h-3" /> Published
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                  <Clock className="w-3 h-3" /> Draft
                </span>
              )}
            </div>
            <p className="text-gray-500 max-w-2xl text-lg">{program.description}</p>
          </div>
          <button 
            onClick={handleTogglePublish}
            disabled={isPublishing}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shadow-sm disabled:opacity-50
              ${program.published 
                ? 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100' 
                : 'bg-green-600 text-white hover:bg-green-700'}`}
          >
            {isPublishing ? 'Updating...' : program.published ? 'Unpublish Program' : 'Publish Program'}
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 p-4 rounded-xl flex flex-col gap-1">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</span>
          <div className="flex items-center gap-2 text-gray-900 font-medium capitalize">
            <Calendar className="w-4 h-4 text-blue-500" />
            {program.type.replace('-', ' ')}
          </div>
        </div>
        <div className="bg-white border border-gray-200 p-4 rounded-xl flex flex-col gap-1">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Modules</span>
          <div className="flex items-center gap-2 text-gray-900 font-medium">
            <BookOpen className="w-4 h-4 text-purple-500" />
            {templates.length} Days/Weeks
          </div>
        </div>
      </div>

      {/* Curriculum / Modules */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-6 py-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Curriculum Structure</h2>
            <p className="text-sm text-gray-500">Manage the daily syllabus and workbook assignments.</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Module</span>
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {templates.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-100">
                <BookOpen className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-gray-900 font-semibold text-lg mb-1">No modules yet</h3>
              <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">Start building this program by adding your first day or week module.</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-900 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Module</span>
              </button>
            </div>
          ) : (
            <div className="p-6">
              <div className="relative border-l-2 border-gray-100 ml-4 space-y-8 pb-4">
                {templates.map((template, index) => (
                  <div key={template.id} className="relative pl-8">
                    {/* Timeline Node */}
                    <div className="absolute w-8 h-8 bg-white border-2 border-gray-200 rounded-full -left-[17px] top-1 flex items-center justify-center font-bold text-xs text-gray-500">
                      {template.day_number}
                    </div>
                    
                    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:border-gray-300 transition-all hover:shadow-sm group">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded">
                              {program.type.includes('week') ? 'Week' : 'Day'} {template.day_number}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-gray-900">{template.title}</h3>
                          
                          <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1.5">
                              <BookOpen className="w-4 h-4" />
                              <span>{Object.keys(template.syllabus_data || {}).length > 0 ? 'Syllabus added' : 'No syllabus'}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Edit3 className="w-4 h-4" />
                              <span>{Array.isArray(template.workbook_data) ? template.workbook_data.length : 0} Questions</span>
                            </div>
                          </div>
                        </div>
                        
                        <Link
                          href={`/admin/programs/${program.id}/builder/${template.id}`}
                          className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg font-medium hover:bg-blue-100 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          Open Builder
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Module Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Add New Module</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleCreateTemplate} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    {program.type.includes('week') ? 'Week #' : 'Day #'}
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={formData.dayNumber}
                    onChange={(e) => setFormData({ ...formData, dayNumber: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Module Title</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Identifying the Problem"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Creating...' : 'Create Module'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

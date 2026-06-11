'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, BookOpen, Calendar, Clock, Layout, CheckCircle, XCircle } from 'lucide-react';
import { createProgramAction } from '@/modules/programs/actions';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

export default function ProgramList({ initialPrograms }: { initialPrograms: any[] }) {
  const [programs, setPrograms] = useState(initialPrograms);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: '',
    type: '10-week',
    description: ''
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const newProgram = await createProgramAction(formData);
      setPrograms([newProgram, ...programs]);
      setIsModalOpen(false);
      setFormData({ name: '', type: '10-week', description: '' });
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* Action Bar */}
      <div className="mb-6 flex justify-end">
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create Program</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {programs.map((program) => (
          <Link href={`/admin/programs/${program.id}`} key={program.id} className="block group">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 h-full hover:shadow-md transition-all hover:border-gray-300 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Layout className="w-6 h-6 text-blue-600" />
                </div>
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
              
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-1">{program.name}</h3>
              <p className="text-sm text-gray-500 mb-6 line-clamp-2 flex-grow">{program.description}</p>
              
              <div className="flex items-center gap-4 text-xs font-medium text-gray-500 pt-4 border-t border-gray-100 mt-auto">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span className="capitalize">{program.type.replace('-', ' ')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  <span>Modules</span>
                </div>
              </div>
            </div>
          </Link>
        ))}

        {programs.length === 0 && (
          <div className="col-span-full py-12 text-center bg-white border border-dashed border-gray-200 rounded-2xl">
            <Layout className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No programs found.</p>
            <p className="text-sm text-gray-400 mt-1">Click 'Create Program' to build your first syllabus.</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Create New Program</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Program Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. 10-Week AI Accelerator"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Program Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
                >
                  <option value="5-day">5-Day Sprint</option>
                  <option value="10-week">10-Week Accelerator</option>
                  <option value="12-week">12-Week Program</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Brief description of what founders will achieve..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Creating...' : 'Create Program'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

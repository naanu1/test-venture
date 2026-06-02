import React from 'react';
import { BookOpen } from 'lucide-react';

export default function KnowledgeHubPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">Knowledge Hub</h1>
      <p className="text-gray-500 mt-1">Resources and guides for founders.</p>
      
      <div className="mt-8 p-12 bg-white border border-dashed border-gray-300 rounded-2xl text-center">
        <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Knowledge Base Coming Soon</h2>
        <p className="text-gray-500">We are curating the best resources for your venture building journey.</p>
      </div>
    </div>
  );
}

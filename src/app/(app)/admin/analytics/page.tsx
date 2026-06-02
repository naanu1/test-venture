import React from 'react';
import { BarChart3 } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">Analytics</h1>
      <p className="text-gray-500 mt-1">Platform metrics and insights.</p>
      
      <div className="mt-8 p-12 bg-white border border-dashed border-gray-300 rounded-2xl text-center">
        <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Advanced Analytics Dashboard</h2>
        <p className="text-gray-500">Detailed reporting and metrics tracking will be available in the next release.</p>
      </div>
    </div>
  );
}

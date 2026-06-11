import React from 'react';

const SEGMENT_LABELS = { founder: 'Founder / Independent', corporate: 'Corporate Innovator' };
const PROGRAM_LABELS = { '5days': '5-Day Intensive', '12weeks': '12-Week Deep Dive', '10weeks': '10-Week Accelerator' };

export default function ConfirmationScreen({ formData }) {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-6">
        {/* Check icon */}
        <div className="w-14 h-14 rounded-full bg-gray-900 flex items-center justify-center mx-auto">
          <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <div>
          <h1 className="text-2xl font-medium text-gray-900">Application received</h1>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed">
            Thanks for completing your application. Admin needs to approve your registration before you can access the programme. You'll receive a confirmation email within 2 working days.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 flex-wrap">
          <span className="text-xs px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 font-medium">
            {SEGMENT_LABELS[formData.segment] || formData.segment}
          </span>
          <span className="text-xs px-3 py-1.5 rounded-full bg-gray-900 text-white font-medium">
            {PROGRAM_LABELS[formData.program] || formData.program}
          </span>
        </div>

        <div className="border-t border-gray-100 pt-5">
          <p className="text-xs text-gray-400">A confirmation has been sent to <span className="text-gray-700">{formData.email}</span></p>
        </div>

        <a href="/" className="inline-block text-sm text-gray-900 underline underline-offset-4 hover:text-gray-600 transition-colors">
          Go to dashboard →
        </a>
      </div>
    </div>
  );
}
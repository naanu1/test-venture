import React from 'react';

export default function ProgressBar({ steps, current }) {
  return (
    <div>
      <div className="flex items-center gap-0">
        {steps.map((label, i) => (
          <React.Fragment key={i}>
            <div className="flex flex-col items-center gap-1.5 flex-1">
              <div className={`h-1 w-full rounded-full transition-all duration-300 ${i <= current ? 'bg-gray-900' : 'bg-gray-200'}`} />
              <span className={`text-xs transition-colors ${i === current ? 'text-gray-900 font-medium' : i < current ? 'text-gray-500' : 'text-gray-300'}`}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && <div className="w-3" />}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
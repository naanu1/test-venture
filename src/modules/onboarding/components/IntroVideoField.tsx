'use client';

import React, { useRef } from 'react';
import { Video, Link2 } from 'lucide-react';

/** Styled upload zone — accepts URL paste (file upload can be wired to storage later) */
export function IntroVideoField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => inputRef.current?.focus()}
        className="w-full border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center gap-2 hover:border-[hsl(var(--primary))]/50 hover:bg-[hsl(var(--primary))]/5 transition-colors text-center"
      >
        <Video className="w-8 h-8 text-gray-300" />
        <p className="text-sm font-medium text-gray-700">Click to add intro video link</p>
        <p className="text-xs text-gray-400 max-w-xs">
          Optional — 60–90 second pitch (YouTube, Loom, or direct MP4 link)
        </p>
      </button>
      <div className="relative">
        <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          ref={inputRef}
          type="url"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="https://youtube.com/watch?v=... or https://loom.com/share/..."
          className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[hsl(var(--primary))] focus:ring-1 focus:ring-[hsl(var(--primary))]/30 transition-colors"
        />
      </div>
    </div>
  );
}

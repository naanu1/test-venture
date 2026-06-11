'use client';

import React from 'react';
import { ExternalLink } from 'lucide-react';

export default function MaterialPill({ name, url }: { name: string; url?: string }) {
  const label = name?.trim() || 'Material';

  if (url?.trim()) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full">
        <span>{label}</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[hsl(var(--primary))] hover:bg-white transition-colors"
          title="Open link"
          onClick={e => e.stopPropagation()}
        >
          <ExternalLink className="w-3 h-3" />
        </a>
      </span>
    );
  }

  return (
    <span className="text-xs px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full">{label}</span>
  );
}

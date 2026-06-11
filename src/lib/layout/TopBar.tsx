'use client';
/**
 * components/layout/TopBar.tsx
 * 
 * Top navigation bar shown on all authenticated pages.
 * Shows: current page breadcrumb, user avatar, notification bell.
 * Role badge color changes based on user role.
 */
import React from 'react';
import { usePathname } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';
import { Bell } from 'lucide-react';

interface TopBarProps {
  user: { full_name?: string; email?: string; role?: string };
  photoUrl?: string;
}

// Map path segments to readable labels
const PATH_LABELS: Record<string, string> = {
  admin: 'Admin', dashboard: 'Dashboard', programs: 'Manage Programs',
  users: 'Manage Users', analytics: 'Analytics', builder: 'CMS Builder',
  syllabi: 'Syllabi', days: 'Day Editor', workbook: 'Workbook Editor',
  syllabus: 'Syllabus', venture: 'Venture Builder', 'ai-cofounder': 'AI Co-Founder',
  'my-progress': 'My Progress', 'idea-analysis': 'Idea Analysis',
  ideas: 'Ideas & Scoring', mentors: 'Mentors', pitch: 'Pitch Module',
  portfolio: 'Proof of Work', 'knowledge-hub': 'Knowledge Hub',
  faculty: 'Manage Faculty', announcements: 'Announcements', students: 'Student Performance',
  user: '',
};

export default function TopBar({ user, photoUrl }: TopBarProps) {
  const pathname = usePathname() || '';
  const segments = pathname.split('/').filter(Boolean);
  // Build breadcrumb — skip UUIDs and 'user' root segment
  const crumbs = segments
    .map(s => PATH_LABELS[s] ?? (s.length < 36 ? s.charAt(0).toUpperCase() + s.slice(1) : ''))
    .filter(Boolean);

  const pageTitle = crumbs[crumbs.length - 1] || 'Dashboard';

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between flex-shrink-0">
      <div>
        <h2 className="text-sm font-semibold text-gray-900">{pageTitle}</h2>
        {crumbs.length > 1 && (
          <p className="text-xs text-gray-400 mt-0.5">{crumbs.join(' › ')}</p>
        )}
      </div>
      <div className="flex items-center gap-3">
        {/* Notification bell placeholder */}
        <button className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        {/* Clerk user button (avatar + sign out menu) */}
        <UserButton />
      </div>
    </header>
  );
}

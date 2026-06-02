'use client';
/**
 * components/layout/Sidebar.tsx
 * 
 * Role-aware sidebar navigation. Renders COMPLETELY different nav for each role:
 * - Admin: Dashboard, Program Builder, Users, Analytics
 * - User (Founder): Dashboard, Syllabus group, AI Co-Founder, Ideas & Scoring, Mentors, Knowledge Hub
 * - Faculty: Dashboard, Announcements, Students
 * 
 * Supports collapse toggle. Active state via usePathname.
 */
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Rocket, GraduationCap, Shield, BookOpen,
  Lightbulb, Presentation, Trophy, Sparkles, ChevronLeft, ChevronRight,
  ChevronDown, Target, TrendingUp, Users, Layers, Megaphone, BarChart3,
  Brain, FileText
} from 'lucide-react';

interface SidebarProps {
  userRole?: string;
  enrolledProgram?: string | null;
  userName?: string;
}

// ─── Nav configs per role ────────────────────────────────
const ADMIN_NAV = [
  { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { path: '/admin/programs', icon: Layers, label: 'Program Builder' },
];

const FACULTY_NAV = [
  { path: '/faculty/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/faculty/announcements', icon: Megaphone, label: 'Announcements' },
  { path: '/faculty/students', icon: Users, label: 'Student Performance' },
];

const USER_TOP_NAV = [
  { path: '/user/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
];

const USER_SYLLABUS_SUBNAV = [
  { path: '/user/syllabus', icon: BookOpen, label: 'My Syllabus' },
  { path: '/user/venture', icon: Rocket, label: 'Venture Builder' },
  { path: '/user/pitch', icon: Presentation, label: 'Pitch Module' },
  { path: '/user/portfolio', icon: Trophy, label: 'Proof of Work' },
];

const USER_BOTTOM_NAV = [
  { path: '/user/ai-cofounder', icon: Brain, label: 'AI Co-Founder' },
  { path: '/user/ideas', icon: TrendingUp, label: 'Ideas & Scoring' },
  { path: '/user/mentors', icon: GraduationCap, label: 'Mentors' },
  { path: '/user/knowledge-hub', icon: Sparkles, label: 'Knowledge Hub' },
];

export default function Sidebar({ userRole = 'user', enrolledProgram, userName }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [syllabusOpen, setSyllabusOpen] = useState(true);
  const pathname = usePathname() || '';

  const isActive = (path: string, exact?: boolean) =>
    exact ? pathname === path : pathname.startsWith(path);

  const NavItem = ({ path, icon: Icon, label, exact }: { path: string; icon: any; label: string; exact?: boolean }) => {
    const active = isActive(path, exact);
    return (
      <Link
        href={path}
        title={collapsed ? label : undefined}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group
          ${active ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'}
          ${collapsed ? 'justify-center' : ''}
        `}
      >
        <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${!active ? 'group-hover:scale-110 transition-transform' : ''}`} />
        {!collapsed && <span className="text-sm font-medium">{label}</span>}
      </Link>
    );
  };

  return (
    <aside className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 z-40 flex flex-col transition-all duration-300 ${collapsed ? 'w-[64px]' : 'w-[240px]'}`}>

      {/* Logo */}
      <div className={`flex items-center h-16 border-b border-gray-200 flex-shrink-0 ${collapsed ? 'justify-center px-3' : 'px-5 gap-3'}`}>
        <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center p-1 flex-shrink-0">
          <img src="https://media.base44.com/images/public/69c308cde27b1610be1d49a0/f6d1cf660_vs_logo.png" alt="VS" className="w-full h-full object-contain" />
        </div>
        {!collapsed && <span className="text-gray-900 font-bold text-[15px] tracking-tight">Venture School</span>}
      </div>

      {/* Role Badge */}
      {!collapsed && (
        <div className="px-4 py-3 border-b border-gray-100">
          <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full ${
            userRole === 'admin' ? 'bg-blue-50 text-blue-700' :
            userRole === 'faculty' ? 'bg-purple-50 text-purple-700' :
            'bg-green-50 text-green-700'
          }`}>
            {userRole === 'admin' ? '🛡 Admin' : userRole === 'faculty' ? '🎓 Faculty' : '🚀 Founder'}
          </span>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">

        {/* ── ADMIN NAV ── */}
        {userRole === 'admin' && (
          <>
            {ADMIN_NAV.map(item => <NavItem key={item.path} {...item} />)}
            <div className="pt-3 pb-1">
              {!collapsed && <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 pb-1">Management</p>}
            </div>
            <NavItem path="/admin/users" icon={Users} label="User Tracking" />
          </>
        )}

        {/* ── FACULTY NAV ── */}
        {userRole === 'faculty' && (
          <>
            {FACULTY_NAV.map(item => <NavItem key={item.path} {...item} />)}
          </>
        )}

        {/* ── USER (FOUNDER) NAV ── */}
        {userRole === 'user' && (
          <>
            {/* Top: Dashboard */}
            {USER_TOP_NAV.map(item => <NavItem key={item.path} {...item} />)}

            {/* Syllabus collapsible group */}
            <div className="pt-2">
              {!collapsed ? (
                <div>
                  <button
                    onClick={() => setSyllabusOpen(o => !o)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-all"
                  >
                    <BookOpen className="w-[18px] h-[18px] flex-shrink-0" />
                    <span className="text-sm font-medium flex-1 text-left">Syllabus</span>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${syllabusOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {syllabusOpen && (
                    <div className="mt-0.5 ml-3 pl-3 border-l border-gray-200 space-y-0.5">
                      {USER_SYLLABUS_SUBNAV.map(item => {
                        const active = isActive(item.path);
                        return (
                          <Link
                            key={item.path}
                            href={item.path}
                            className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-all ${active ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'}`}
                          >
                            <item.icon className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="font-medium">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <button title="Syllabus" onClick={() => setCollapsed(false)} className="w-full flex justify-center py-2.5 rounded-xl text-gray-500 hover:bg-gray-100">
                  <BookOpen className="w-[18px] h-[18px]" />
                </button>
              )}
            </div>

            {/* Bottom items */}
            <div className="pt-2">
              {!collapsed && <div className="h-px bg-gray-100 mx-2 mb-2" />}
              {USER_BOTTOM_NAV.map(item => <NavItem key={item.path} {...item} />)}
            </div>
          </>
        )}
      </nav>

      {/* Collapse toggle */}
      <div className="p-2 border-t border-gray-200 flex-shrink-0">
        <button
          onClick={() => setCollapsed(c => !c)}
          className="w-full p-2 flex justify-center rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Rocket, GraduationCap, BookOpen,
  Lightbulb, Presentation, Trophy, Sparkles, ChevronLeft, ChevronRight,
  ChevronDown, TrendingUp, Users, Layers, Megaphone, Brain,
} from 'lucide-react';

interface SidebarProps {
  userRole?: string;
  enrolledProgram?: string | null;
  userName?: string;
}

const ADMIN_NAV = [
  { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { path: '/admin/programs', icon: Layers, label: 'Manage Programs' },
  { path: '/admin/users', icon: Users, label: 'Manage Users' },
  { path: '/admin/faculty', icon: GraduationCap, label: 'Manage Faculty' },
  { path: '/admin/knowledge-hub', icon: Sparkles, label: 'Knowledge Hub' },
];

const FACULTY_NAV = [
  { path: '/faculty/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/faculty/programs', icon: Layers, label: 'My Programmes' },
  { path: '/faculty/announcements', icon: Megaphone, label: 'Sessions' },
  { path: '/faculty/students', icon: Users, label: 'Students' },
];

const USER_NAV = [
  { path: '/user/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/user/my-progress', icon: Trophy, label: 'My Progress' },
  { path: '/user/idea-analysis', icon: TrendingUp, label: 'Idea Analysis' },
  { path: '/user/syllabus', icon: BookOpen, label: 'Syllabus' },
  { path: '/user/venture', icon: Rocket, label: 'Venture Builder' },
  { path: '/user/ai-cofounder', icon: Brain, label: 'AI Co-Founder' },
  { path: '/user/mentors', icon: GraduationCap, label: 'Mentors' },
  { path: '/user/knowledge-hub', icon: Sparkles, label: 'Knowledge Hub' },
];

export default function Sidebar({ userRole = 'user' }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname() || '';
  const isAdmin = userRole === 'admin';
  const isDarkSidebar = isAdmin || userRole === 'user' || userRole === 'faculty';

  const isActive = (path: string, exact?: boolean) =>
    exact ? pathname === path : pathname.startsWith(path);

  const NavItem = ({
    path, icon: Icon, label, exact, dark = false,
  }: { path: string; icon: React.ElementType; label: string; exact?: boolean; dark?: boolean }) => {
    const active = isActive(path, exact);
    if (dark) {
      return (
        <Link
          href={path}
          title={collapsed ? label : undefined}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group
            ${active ? 'bg-[hsl(var(--sidebar-primary))] text-[hsl(var(--sidebar-primary-foreground))] font-semibold' : 'text-[hsl(var(--sidebar-foreground))] hover:bg-[hsl(var(--sidebar-accent))] hover:text-white'}
            ${collapsed ? 'justify-center' : ''}`}
        >
          <Icon className="w-[18px] h-[18px] flex-shrink-0" />
          {!collapsed && <span className="text-sm">{label}</span>}
        </Link>
      );
    }
    return (
      <Link
        href={path}
        title={collapsed ? label : undefined}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group
          ${active ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'}
          ${collapsed ? 'justify-center' : ''}`}
      >
        <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${!active ? 'group-hover:scale-110 transition-transform' : ''}`} />
        {!collapsed && <span className="text-sm font-medium">{label}</span>}
      </Link>
    );
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-full z-40 flex flex-col transition-all duration-300
        ${collapsed ? 'w-[64px]' : 'w-[240px]'}
        ${isDarkSidebar ? 'bg-[hsl(var(--sidebar-background))] border-r border-[hsl(var(--sidebar-border))]' : 'bg-white border-r border-gray-200'}`}
    >
      {/* Logo */}
      <div className={`flex items-center h-16 flex-shrink-0 border-b ${isDarkSidebar ? 'border-[hsl(var(--sidebar-border))]' : 'border-gray-200'} ${collapsed ? 'justify-center px-3' : 'px-5 gap-3'}`}>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center p-1 flex-shrink-0 ${isDarkSidebar ? 'bg-[hsl(var(--sidebar-primary))]' : 'bg-gray-900'}`}>
          <img src="https://media.base44.com/images/public/69c308cde27b1610be1d49a0/f6d1cf660_vs_logo.png" alt="VS" className="w-full h-full object-contain" />
        </div>
        {!collapsed && (
          <span className={`font-bold text-[15px] tracking-tight ${isDarkSidebar ? 'text-white' : 'text-gray-900'}`}>
            Venture School
          </span>
        )}
      </div>

      {/* Role Badge */}
      {!collapsed && (
        <div className={`px-4 py-3 border-b ${isDarkSidebar ? 'border-[hsl(var(--sidebar-border))]' : 'border-gray-100'}`}>
          <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full ${
            isAdmin ? 'bg-[hsl(var(--sidebar-accent))] text-[hsl(var(--sidebar-primary))]' :
            userRole === 'faculty' ? 'bg-purple-900/40 text-purple-300' :
            'bg-[hsl(var(--sidebar-accent))] text-[hsl(var(--sidebar-primary))]'
          }`}>
            {isAdmin ? '🛡 Admin' : userRole === 'faculty' ? '🎓 Faculty' : '🚀 Founder'}
          </span>
        </div>
      )}

      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {isAdmin && ADMIN_NAV.map(item => (
          <NavItem key={item.path} {...item} dark />
        ))}

        {userRole === 'faculty' && FACULTY_NAV.map(item => <NavItem key={item.path} {...item} dark />)}

        {userRole === 'user' && USER_NAV.map(item => <NavItem key={item.path} {...item} dark />)}
      </nav>

      <div className={`p-2 flex-shrink-0 border-t ${isDarkSidebar ? 'border-[hsl(var(--sidebar-border))]' : 'border-gray-200'}`}>
        <button
          onClick={() => setCollapsed(c => !c)}
          className={`w-full p-2 flex justify-center rounded-xl transition-colors ${isDarkSidebar ? 'text-gray-500 hover:text-white hover:bg-[hsl(var(--sidebar-accent))]' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'}`}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
}

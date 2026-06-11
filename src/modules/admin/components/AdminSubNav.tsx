'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/admin', label: 'Dashboard', exact: true },
  { href: '/admin/users', label: 'Manage Users' },
  { href: '/admin/faculty', label: 'Manage Faculty' },
  { href: '/admin/sessions', label: 'Sessions' },
  { href: '/admin/program-progress', label: 'Program Progress' },
  { href: '/admin/workbooks', label: 'Workbooks' },
  { href: '/admin/ventures', label: 'Ventures' },
];

export default function AdminSubNav() {
  const pathname = usePathname() || '';

  return (
    <div className="flex gap-1 p-1 bg-gray-100 rounded-xl overflow-x-auto">
      {LINKS.map(link => {
        const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              active ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Bell,
  BarChart2,
  Settings,
} from 'lucide-react';
import { listProjects } from '@/lib/api/projects';
import type { Project } from '@/lib/mock-data';

export default function Sidebar() {
  const pathname = usePathname();
  const [projects, setProjects]       = useState<Project[]>([]);
  const [avisosBadge, setAvisosBadge] = useState(0);

  useEffect(() => {
    listProjects().then((ps) => {
      setProjects(ps);
      // WAITING_CLIENT (status='review') siempre tiene magic link activo — sin llamadas extra
      setAvisosBadge(ps.filter((p) => p.status === 'review').length);
    }).catch(() => {});
  }, []);

  const NAV = [
    { href: '/dashboard',  label: 'Dashboard',  icon: LayoutDashboard, badge: 0 },
    { href: '/clientes',   label: 'Clientes',    icon: Users,           badge: 0 },
    { href: '/proyectos',  label: 'Proyectos',   icon: FolderKanban,    badge: 0 },
    { href: '/avisos',     label: 'Avisos',      icon: Bell,            badge: avisosBadge },
    { href: '/reportes',   label: 'Reportes',    icon: BarChart2,       badge: 0 },
  ];

  return (
    <aside className="w-40 shrink-0 h-screen sticky top-0 bg-white border-r border-[rgba(0,0,0,0.08)] flex flex-col py-5 px-3">
      {/* Logo */}
      <Link href="/dashboard" className="flex items-center gap-1.5 px-2 mb-6">
        <span className="w-2 h-2 rounded-full bg-hs-purple-600" />
        <span className="text-sm font-medium text-gray-900">Hermesync</span>
      </Link>

      {/* Navegación principal */}
      <nav className="flex flex-col gap-0.5">
        {NAV.map(({ href, label, icon: Icon, badge }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 px-2 py-2 rounded-md text-sm transition-colors relative ${
                active
                  ? 'bg-white text-hs-purple-600 font-medium shadow-[0_0_0_1px_rgba(83,74,183,0.15)]'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
              {badge > 0 && (
                <span className="ml-auto bg-red-500 text-white text-[9px] font-medium w-4 h-4 rounded-full flex items-center justify-center">
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Proyectos activos */}
      <div className="mt-5 flex flex-col gap-1">
        <span className="text-[10px] uppercase tracking-widest text-gray-400 px-2 mb-1">Proyectos</span>
        {projects.filter(p => p.status !== 'done').map((p) => (
          <Link
            key={p.id}
            href={`/proyectos/${p.id}`}
            className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-gray-500 hover:bg-gray-50 hover:text-gray-800 transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
            <span className="truncate">{p.name}</span>
          </Link>
        ))}
      </div>

      {/* Ajustes al fondo */}
      <div className="mt-auto">
        <Link
          href="/ajustes"
          className={`flex items-center gap-2.5 px-2 py-2 rounded-md text-sm transition-colors ${
            pathname === '/ajustes'
              ? 'bg-white text-hs-purple-600 font-medium shadow-[0_0_0_1px_rgba(83,74,183,0.15)]'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
          }`}
        >
          <Settings className="w-4 h-4" />
          Ajustes
        </Link>
      </div>
    </aside>
  );
}

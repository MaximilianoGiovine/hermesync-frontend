'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TrendingUp, CheckCircle, Clock, Users, FolderOpen } from 'lucide-react';
import { listProjects } from '@/lib/api/projects';
import type { Project } from '@/lib/mock-data';

function daysBetween(a: string, b?: string): number {
  const end = b ? new Date(b) : new Date();
  return Math.max(0, Math.floor((end.getTime() - new Date(a).getTime()) / 86400000));
}

export default function ReportesPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    listProjects(0, 50).then(setProjects).finally(() => setLoading(false));
  }, []);

  const active    = projects.filter((p) => p.status === 'active');
  const review    = projects.filter((p) => p.status === 'review');
  const done      = projects.filter((p) => p.status === 'done');
  const allFiles  = projects.flatMap((p) => p.steps.flatMap((s) => s.files));
  const avgProgress = projects.length
    ? Math.round(projects.reduce((s, p) => s + p.progress, 0) / projects.length)
    : 0;

  const thisMonth = projects.filter((p) => {
    const d = new Date(p.createdAt);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });

  const uniqueClients = new Set(projects.map((p) => p.client.email)).size;

  return (
    <div className="p-8 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-medium text-gray-900">Reportes</h1>
        <p className="text-sm text-gray-400 mt-0.5">Resumen de actividad</p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Cargando...</p>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-4 gap-3 mb-8">
            {[
              { icon: FolderOpen,  label: 'Total proyectos',    value: projects.length,  sub: `${thisMonth.length} este mes`,    color: 'text-hs-purple-600',  bg: 'bg-hs-purple-50' },
              { icon: TrendingUp,  label: 'En progreso',        value: active.length,    sub: `${review.length} en revisión`,    color: 'text-hs-amber-600',   bg: 'bg-hs-amber-50'  },
              { icon: CheckCircle, label: 'Completados',        value: done.length,      sub: `${Math.round((done.length / Math.max(projects.length,1)) * 100)}% del total`, color: 'text-hs-green-600', bg: 'bg-hs-green-50' },
              { icon: Users,       label: 'Clientes únicos',    value: uniqueClients,    sub: `${allFiles.length} archivos subidos`, color: 'text-blue-600',    bg: 'bg-blue-50'      },
            ].map(({ icon: Icon, label, value, sub, color, bg }) => (
              <div key={label} className="border border-[rgba(0,0,0,0.08)] rounded-xl p-4">
                <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center mb-3`}>
                  <Icon className={`w-4 h-4 ${color}`} />
                </div>
                <p className="text-2xl font-semibold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                <p className="text-[11px] text-gray-400 mt-1">{sub}</p>
              </div>
            ))}
          </div>

          {/* Progreso promedio */}
          <div className="border border-[rgba(0,0,0,0.08)] rounded-xl p-5 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-medium text-gray-900">Progreso promedio de proyectos activos</h2>
              <span className="text-sm font-semibold text-hs-purple-600">{avgProgress}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div
                className="bg-hs-purple-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${avgProgress}%` }}
              />
            </div>
          </div>

          {/* Tabla de proyectos */}
          <div className="border border-[rgba(0,0,0,0.08)] rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-[rgba(0,0,0,0.06)] bg-gray-50">
              <h2 className="text-sm font-medium text-gray-700">Todos los proyectos</h2>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgba(0,0,0,0.06)]">
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Proyecto</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Cliente</th>
                  <th className="text-center px-4 py-2.5 text-xs font-medium text-gray-500">Progreso</th>
                  <th className="text-center px-4 py-2.5 text-xs font-medium text-gray-500">Días activo</th>
                  <th className="text-center px-4 py-2.5 text-xs font-medium text-gray-500">Archivos</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Estado</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => {
                  const days = daysBetween(p.createdAt);
                  const fileCount = p.steps.flatMap((s) => s.files).length;
                  const statusLabel: Record<string, string> = { active: 'Activo', review: 'En revisión', done: 'Completado', paused: 'Pausado' };
                  const statusColor: Record<string, string> = { active: 'text-hs-purple-600 bg-hs-purple-50', review: 'text-hs-amber-600 bg-hs-amber-50', done: 'text-hs-green-600 bg-hs-green-50', paused: 'text-gray-500 bg-gray-100' };
                  return (
                    <tr key={p.id} className="border-b border-[rgba(0,0,0,0.06)] last:border-0 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/proyectos/${p.id}`} className="flex items-center gap-2 hover:text-hs-purple-600 transition-colors">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                          <span className="font-medium text-gray-800 truncate max-w-[160px]">{p.name}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{p.client.name}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                            <div className="bg-hs-purple-600 h-1.5 rounded-full" style={{ width: `${p.progress}%` }} />
                          </div>
                          <span className="text-xs text-gray-500 w-8 text-right">{p.progress}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-xs text-gray-500">{days}d</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-xs text-gray-500">{fileCount}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${statusColor[p.status]}`}>
                          {statusLabel[p.status]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

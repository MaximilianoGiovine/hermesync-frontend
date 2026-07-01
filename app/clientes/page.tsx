'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FolderOpen } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import { listProjects } from '@/lib/api/projects';
import type { Project } from '@/lib/mock-data';

interface ClientRow {
  email: string;
  name: string;
  initials: string;
  projects: Project[];
  lastStatus: Project['status'];
  lastProjectId: string;
  lastProjectName: string;
}

export default function ClientesPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    listProjects(0, 50).then(setProjects).finally(() => setLoading(false));
  }, []);

  // Agrupar por email de cliente
  const clientMap = new Map<string, ClientRow>();
  for (const p of projects) {
    const key = p.client.email;
    if (!clientMap.has(key)) {
      clientMap.set(key, {
        email: p.client.email,
        name: p.client.name,
        initials: p.client.initials,
        projects: [],
        lastStatus: p.status,
        lastProjectId: p.id,
        lastProjectName: p.name,
      });
    }
    const row = clientMap.get(key)!;
    row.projects.push(p);
    // actualizar con el proyecto más reciente (mayor createdAt)
    const latest = row.projects.reduce((a, b) => a.createdAt > b.createdAt ? a : b);
    row.lastStatus = latest.status;
    row.lastProjectId = latest.id;
    row.lastProjectName = latest.name;
  }
  const clients = Array.from(clientMap.values()).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-medium text-gray-900">Clientes</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          {loading ? '...' : `${clients.length} clientes en total`}
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Cargando...</p>
      ) : clients.length === 0 ? (
        <p className="text-sm text-gray-400">No hay clientes todavía.</p>
      ) : (
        <div className="border border-[rgba(0,0,0,0.08)] rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgba(0,0,0,0.06)] bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Cliente</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Email</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Proyectos</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Último proyecto</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {clients.map((c, i) => (
                <tr
                  key={c.email}
                  className={`border-b border-[rgba(0,0,0,0.06)] last:border-0 hover:bg-gray-50 transition-colors ${i % 2 === 0 ? '' : 'bg-gray-50/50'}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar initials={c.initials} size="sm" colorIndex={i} />
                      <span className="font-medium text-gray-800">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{c.email}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-medium bg-hs-purple-50 text-hs-purple-600 rounded-full">
                      {c.projects.length}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700 truncate max-w-[180px]">{c.lastProjectName}</td>
                  <td className="px-4 py-3"><Badge variant={c.lastStatus} /></td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/proyectos/${c.lastProjectId}`}
                      className="flex items-center gap-1 text-xs text-hs-purple-600 hover:text-hs-purple-800 transition-colors"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

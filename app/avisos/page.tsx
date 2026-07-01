'use client';

import { useEffect, useState } from 'react';
import { Send, Mail, Clock, CheckCircle } from 'lucide-react';
import Toast from '@/components/ui/Toast';
import { listProjects, getMagicLinks, sendReminder, type MagicLink } from '@/lib/api/projects';
import type { Project } from '@/lib/mock-data';

interface ProjectWithLink {
  project: Project;
  link: MagicLink | null;
  sending: boolean;
  sent: boolean;
}

function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const days = Math.floor(ms / 86400000);
  if (days === 0) return 'hoy';
  if (days === 1) return 'ayer';
  if (days < 7) return `hace ${days} días`;
  if (days < 30) return `hace ${Math.floor(days / 7)} sem.`;
  return `hace ${Math.floor(days / 30)} mes${Math.floor(days / 30) > 1 ? 'es' : ''}`;
}

export default function AvisosPage() {
  const [rows, setRows]   = useState<ProjectWithLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type?: 'success' | 'error' } | null>(null);

  useEffect(() => {
    listProjects(0, 50).then(async (projects) => {
      const nonDone = projects.filter((p) => p.status !== 'done');
      const items: ProjectWithLink[] = await Promise.all(
        nonDone.map(async (project) => {
          const links = await getMagicLinks(project.id).catch(() => []);
          const active = links.find((l) => l.isActive) ?? null;
          return { project, link: active, sending: false, sent: false };
        })
      );
      setRows(items);
    }).finally(() => setLoading(false));
  }, []);

  const handleSend = async (projectId: string, linkId: string) => {
    setRows((prev) => prev.map((r) => r.project.id === projectId ? { ...r, sending: true } : r));
    try {
      await sendReminder(projectId, linkId);
      setRows((prev) => prev.map((r) => r.project.id === projectId ? { ...r, sending: false, sent: true } : r));
      setToast({ msg: 'Recordatorio enviado correctamente' });
    } catch {
      setRows((prev) => prev.map((r) => r.project.id === projectId ? { ...r, sending: false } : r));
      setToast({ msg: 'Error al enviar el recordatorio', type: 'error' });
    }
  };

  const pendingCount = rows.filter((r) => r.link && !r.sent).length;

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-medium text-gray-900">Avisos</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {loading ? '...' : `${pendingCount} proyectos con recordatorio disponible`}
          </p>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Cargando...</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-gray-400">No hay proyectos activos con magic links.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map(({ project, link, sending, sent }) => (
            <div
              key={project.id}
              className="flex items-center justify-between p-4 rounded-xl border border-[rgba(0,0,0,0.08)] bg-white hover:bg-gray-50/50 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: project.color }}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{project.name}</p>
                  <p className="text-xs text-gray-400">{project.client.name} · {project.client.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0 ml-4">
                {link ? (
                  <>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400">
                      <Clock className="w-3.5 h-3.5" />
                      Link enviado {timeAgo(link.expiresAt ? new Date(new Date(link.expiresAt).getTime() - 7 * 86400000).toISOString() : new Date().toISOString())}
                    </div>
                    {sent ? (
                      <div className="flex items-center gap-1.5 text-xs text-hs-green-600">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Enviado
                      </div>
                    ) : (
                      <button
                        onClick={() => handleSend(project.id, link.id)}
                        disabled={sending}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-hs-purple-600 text-white rounded-lg hover:bg-hs-purple-800 disabled:opacity-50 transition-colors"
                      >
                        <Send className="w-3 h-3" />
                        {sending ? 'Enviando...' : 'Enviar recordatorio'}
                      </button>
                    )}
                  </>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs text-gray-400">
                    <Mail className="w-3.5 h-3.5" />
                    Sin magic link activo
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

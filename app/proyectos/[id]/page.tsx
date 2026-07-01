'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, Plus, Calendar, Send, Copy, Trash2, RefreshCw } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import ProgressBar from '@/components/ui/ProgressBar';
import Avatar from '@/components/ui/Avatar';
import StepRow from '@/components/project/StepRow';
import FileCard from '@/components/ui/FileCard';
import CommentThread from '@/components/project/CommentThread';
import ActivityLog, { type ActivityEvent } from '@/components/project/ActivityLog';
import StatCard from '@/components/ui/StatCard';
import Toast from '@/components/ui/Toast';
import { getProject, getComments, postComment, getActivity, getMagicLinks, createMagicLink, deleteProject, createStep, type BackendActivityLog } from '@/lib/api/projects';
import { useRouter } from 'next/navigation';
import { getUser } from '@/lib/api/http';
import type { Project, Comment } from '@/lib/mock-data';

const TABS = ['Pasos', 'Archivos', 'Mensajes', 'Actividad'] as const;

const ACTIVITY_TYPE_MAP: Record<string, ActivityEvent['type']> = {
  FILE_UPLOADED:        'upload',
  FILE_DELETED:         'upload',
  COMMENT_ADDED:        'message',
  STEP_STATUS_CHANGED:  'complete',
  PROJECT_COMPLETED:    'complete',
  MAGIC_LINK_SENT:      'link',
  REMINDER_SENT:        'email',
};

function mapActivityLog(log: BackendActivityLog): ActivityEvent {
  return {
    id: log.id,
    type: ACTIVITY_TYPE_MAP[log.eventType] ?? 'complete',
    text: log.description,
    timestamp: log.createdAt,
  };
}

export default function ProyectoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = getUser();

  const [project, setProject]         = useState<Project | null>(null);
  const [loading, setLoading]         = useState(true);
  const [activeTab, setActiveTab]     = useState<typeof TABS[number]>('Pasos');
  const [openStep, setOpenStep]       = useState<string | null>(null);
  const [comments, setComments]       = useState<Comment[]>([]);
  const [activity, setActivity]       = useState<ActivityEvent[]>([]);
  const [clientToken, setClientToken] = useState<string | null>(null);
  const [magicLinkId, setMagicLinkId] = useState<string | null>(null);
  const [inviting, setInviting]       = useState(false);
  const [deleting, setDeleting]       = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [showNewStep, setShowNewStep] = useState(false);
  const [newStepTitle, setNewStepTitle]   = useState('');
  const [newStepDesc, setNewStepDesc]     = useState('');
  const [savingStep, setSavingStep]       = useState(false);
  const [toast, setToast]                 = useState<{ msg: string; type?: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (!id) return;
    Promise.all([getProject(id), getMagicLinks(id).catch(() => [])]).then(([p, links]) => {
      setProject(p);
      const first = p.steps.find((s) => s.status === 'review' || s.status === 'active');
      setOpenStep(first?.id ?? null);
      const active = links.find((l) => l.isActive);
      if (active) { setClientToken(active.token); setMagicLinkId(active.id); }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  // Polling automático cada 30s para detectar uploads del cliente
  useEffect(() => {
    if (!id) return;
    const interval = setInterval(() => {
      getProject(id).then((p) => { setProject(p); setLastRefresh(new Date()); }).catch(() => {});
    }, 30_000);
    return () => clearInterval(interval);
  }, [id]);

  // Carga diferida de tabs
  useEffect(() => {
    if (!id) return;
    if (activeTab === 'Mensajes' && comments.length === 0) {
      getComments(id).then(setComments);
    }
    if (activeTab === 'Actividad' && activity.length === 0) {
      getActivity(id).then((logs) => setActivity(logs.map(mapActivityLog)));
    }
  }, [activeTab, id]);

  if (loading) return <div className="p-8 text-sm text-gray-400">Cargando proyecto...</div>;
  if (!project) return <div className="p-8 text-sm text-hs-red-600">Proyecto no encontrado.</div>;

  const allFiles    = project.steps.flatMap((s) => s.files);
  const clientMsgs  = comments.filter((c) => c.authorRole === 'client').length;
  const doneCount   = project.steps.filter((s) => s.status === 'done').length;

  const loadProject = async () => {
    const [p, links] = await Promise.all([getProject(id), getMagicLinks(id).catch(() => [])]);
    setProject(p);
    const active = links.find((l) => l.isActive);
    if (active) { setClientToken(active.token); setMagicLinkId(active.id); }
    else { setClientToken(null); setMagicLinkId(null); }
    setLastRefresh(new Date());
  };

  const handleInviteClient = async () => {
    setInviting(true);
    try {
      const link = await createMagicLink(id);
      setClientToken(link.token);
      setMagicLinkId(link.id);
      await navigator.clipboard.writeText(`${window.location.origin}/cliente/${link.token}`).catch(() => {});
      setToast({ msg: 'Invitación creada. Link copiado al portapapeles.' });
      const updated = await getProject(id);
      setProject(updated);
    } catch {
      setToast({ msg: 'Error al crear la invitación.', type: 'error' });
    } finally {
      setInviting(false);
    }
  };

  const handleCopyLink = () => {
    if (!clientToken) return;
    navigator.clipboard.writeText(`${window.location.origin}/cliente/${clientToken}`).catch(() => {});
    setToast({ msg: 'Link copiado al portapapeles.' });
  };

  const handleDeleteProject = async () => {
    if (!confirm('¿Eliminar este proyecto? Esta acción no se puede deshacer.')) return;
    setDeleting(true);
    try {
      await deleteProject(id);
      router.push('/proyectos');
    } catch {
      setToast({ msg: 'Error al eliminar el proyecto.', type: 'error' });
      setDeleting(false);
    }
  };

  const handleRefresh = async () => {
    try {
      await loadProject();
      setToast({ msg: 'Proyecto actualizado.' });
    } catch {
      setToast({ msg: 'Error al actualizar.', type: 'error' });
    }
  };

  const handleSendComment = async (text: string): Promise<Comment | null> => {
    return postComment(id, text).catch(() => null);
  };

  const handleCreateStep = async () => {
    if (!newStepTitle.trim()) return;
    setSavingStep(true);
    try {
      await createStep(id, { title: newStepTitle.trim(), description: newStepDesc.trim() || undefined });
      const updated = await getProject(id);
      setProject(updated);
      setNewStepTitle(''); setNewStepDesc(''); setShowNewStep(false);
      setToast({ msg: 'Paso creado correctamente' });
    } catch {
      setToast({ msg: 'Error al crear el paso.', type: 'error' });
    } finally {
      setSavingStep(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Topbar */}
      <div className="px-8 py-5 border-b border-[rgba(0,0,0,0.08)]">
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
          <Link href="/proyectos" className="hover:text-gray-600 transition-colors flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" />
            Todos los proyectos
          </Link>
          <span>/</span>
          <span className="text-gray-700">{project.name}</span>
        </div>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-medium text-gray-900">{project.name}</h1>
              <Badge variant={project.status} />
            </div>
            <div className="flex items-center gap-3 text-[11px] text-gray-400">
              {project.dueDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Vence {project.dueDate}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Avatar initials={project.client.initials} size="sm" colorIndex={0} />
                {project.client.name} · {project.client.email}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              title={`Actualizado: ${lastRefresh.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>

            {clientToken ? (
              <>
                <Link
                  href={`/cliente/${clientToken}`}
                  target="_blank"
                  className="flex items-center gap-1.5 px-3 py-2 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg hover:bg-gray-50 text-gray-600 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Ver portal
                </Link>
                <button
                  onClick={handleCopyLink}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg hover:bg-gray-50 text-gray-600 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copiar link
                </button>
                <button
                  onClick={handleInviteClient}
                  disabled={inviting}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm border border-hs-purple-200 text-hs-purple-600 rounded-lg hover:bg-hs-purple-50 transition-colors disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {inviting ? 'Enviando...' : 'Reenviar invitación'}
                </button>
              </>
            ) : (
              <button
                onClick={handleInviteClient}
                disabled={inviting}
                className="flex items-center gap-1.5 px-3 py-2 text-sm bg-hs-purple-600 text-white rounded-lg hover:bg-hs-purple-800 transition-colors font-medium disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {inviting ? 'Creando...' : 'Invitar cliente'}
              </button>
            )}

            <button
              onClick={() => setShowNewStep(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm bg-hs-purple-600 text-white rounded-lg hover:bg-hs-purple-800 transition-colors font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              Paso
            </button>

            <button
              onClick={handleDeleteProject}
              disabled={deleting}
              title="Eliminar proyecto"
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-[rgba(0,0,0,0.08)] px-8">
        <div className="flex gap-0">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative px-4 py-3 text-sm transition-colors ${
                activeTab === tab ? 'text-hs-purple-600 font-medium' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {tab}
              {tab === 'Mensajes' && clientMsgs > 0 && (
                <span className="ml-1.5 bg-hs-purple-600 text-white text-[9px] px-1.5 py-0.5 rounded-full">
                  {clientMsgs}
                </span>
              )}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-hs-purple-600 rounded-t-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Contenido */}
      <div className="flex-1 p-8 max-w-3xl">
        {activeTab === 'Pasos' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500">{doneCount} de {project.steps.length} completados</span>
              <ProgressBar value={project.progress} color="#534AB7" height="sm" showLabel className="w-48" />
            </div>
            <div className="flex flex-col gap-2">
              {project.steps.map((step) => (
                <StepRow
                  key={step.id}
                  step={step}
                  projectId={project.id}
                  isOpen={openStep === step.id}
                  onToggle={() => setOpenStep(openStep === step.id ? null : step.id)}
                />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Archivos' && (
          <div>
            <div className="flex flex-col gap-2 mb-4">
              {allFiles.map((f) => <FileCard key={f.id} file={f} showDelete />)}
              {allFiles.length === 0 && (
                <p className="text-sm text-gray-400">No hay archivos en este proyecto aún.</p>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Los archivos son subidos por el cliente desde su portal (magic link). Podés solicitar archivos específicos desde el detalle de cada paso.
            </p>
          </div>
        )}

        {activeTab === 'Mensajes' && (
          <CommentThread
            comments={comments}
            ownerName={user?.fullName ?? 'Maki'}
            onSend={handleSendComment}
          />
        )}

        {activeTab === 'Actividad' && (
          <div>
            <div className="grid grid-cols-3 gap-3 mb-6">
              <StatCard
                label="Días activo"
                value={Math.floor((Date.now() - new Date(project.createdAt).getTime()) / 86400000)}
                subtext="desde el inicio"
              />
              <StatCard label="Archivos subidos" value={allFiles.length} subtext="total del proyecto" />
              <StatCard label="Mensajes"          value={comments.length} subtext="en este proyecto" />
            </div>
            {activity.length === 0
              ? <p className="text-sm text-gray-400">Sin actividad registrada aún.</p>
              : <ActivityLog events={activity} />
            }
          </div>
        )}
      </div>

      {/* Modal nuevo paso */}
      {showNewStep && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center" onClick={() => setShowNewStep(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-base font-medium text-gray-900 mb-4">Nuevo paso</h2>
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Título *</label>
                <input
                  autoFocus
                  value={newStepTitle}
                  onChange={(e) => setNewStepTitle(e.target.value)}
                  placeholder="Ej: Revisión de diseño"
                  className="w-full px-3 py-2.5 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg outline-none focus:border-hs-purple-400"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Descripción</label>
                <textarea
                  value={newStepDesc}
                  onChange={(e) => setNewStepDesc(e.target.value)}
                  placeholder="Descripción opcional del paso..."
                  rows={3}
                  className="w-full px-3 py-2.5 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg outline-none focus:border-hs-purple-400 resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowNewStep(false)} className="px-4 py-2 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg hover:bg-gray-50 text-gray-600 transition-colors">Cancelar</button>
              <button onClick={handleCreateStep} disabled={savingStep || !newStepTitle.trim()} className="px-4 py-2 text-sm bg-hs-purple-600 text-white rounded-lg hover:bg-hs-purple-800 disabled:opacity-50 transition-colors font-medium">
                {savingStep ? 'Creando...' : 'Crear paso'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

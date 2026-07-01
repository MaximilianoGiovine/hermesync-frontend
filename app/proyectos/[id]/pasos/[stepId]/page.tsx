'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight, Copy, Trash2, CheckCircle, CloudUpload } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import FileCard from '@/components/ui/FileCard';
import CommentThread from '@/components/project/CommentThread';
import Toggle from '@/components/ui/Toggle';
import Toast from '@/components/ui/Toast';
import type { StepStatus, Comment } from '@/lib/mock-data';
import { getProject, updateStepStatus, updateStep, getComments, postComment, getMagicLinks, addFileRequest, deleteFileRequest, deleteStep } from '@/lib/api/projects';
import { useRouter } from 'next/navigation';
import type { Project } from '@/lib/mock-data';

const STATUS_OPTIONS: StepStatus[] = ['pending', 'active', 'review', 'done'];

const STATUS_LABELS: Record<StepStatus, string> = {
  pending: 'Pendiente',
  active:  'En progreso',
  review:  'En revisión',
  done:    'Completado',
};

const PILL_STATUS_COLORS: Record<StepStatus, string> = {
  done:    'bg-hs-green-50 text-hs-green-600 border-hs-green-600/20',
  active:  'bg-hs-purple-600 text-white border-hs-purple-600',
  review:  'bg-hs-amber-50 text-hs-amber-600 border-hs-amber-600/20',
  pending: 'bg-gray-100 text-gray-400 border-gray-200',
};

export default function StepDetailPage() {
  const { id, stepId } = useParams<{ id: string; stepId: string }>();
  const router = useRouter();

  const [project, setProject]         = useState<Project | null>(null);
  const [loading, setLoading]         = useState(true);
  const [status, setStatus]           = useState<StepStatus>('pending');
  const [description, setDescription] = useState('');
  const [editingDesc, setEditingDesc] = useState(false);
  const [draftDesc, setDraftDesc]     = useState('');
  const [autoReminder, setAutoReminder]   = useState(true);
  const [copyFeedback, setCopyFeedback]   = useState(false);
  const [toast, setToast]                 = useState<{ msg: string; type?: 'success' | 'error' } | null>(null);
  const [files, setFiles]                 = useState<Project['steps'][number]['files']>([]);
  const [addingFileReq, setAddingFileReq] = useState(false);
  const [fileReqLabel, setFileReqLabel]   = useState('');
  const [savingFileReq, setSavingFileReq] = useState(false);
  const [comments, setComments]           = useState<Comment[]>([]);
  const [clientToken, setClientToken]     = useState<string | null>(null);
  const [deletingStep, setDeletingStep]   = useState(false);

  useEffect(() => {
    if (!id) return;
    getMagicLinks(id).then((links) => {
      const active = links.find((l) => l.isActive);
      if (active) setClientToken(active.token);
    }).catch(() => {});
  }, [id]);

  useEffect(() => {
    if (!id) return;
    Promise.all([getProject(id), getComments(id)]).then(([p, cmts]) => {
      setProject(p);
      const s = p.steps.find((st) => st.id === stepId);
      if (s) {
        setStatus(s.status);
        setDescription(s.description);
        setDraftDesc(s.description);
        setFiles(s.files);
      }
      setComments(cmts);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id, stepId]);

  if (loading) return <div className="p-8 text-sm text-gray-400">Cargando paso...</div>;
  if (!project) return <div className="p-8 text-sm text-hs-red-600">Proyecto no encontrado.</div>;

  const stepIndex = project.steps.findIndex((s) => s.id === stepId);
  if (stepIndex === -1) return <div className="p-8 text-sm text-hs-red-600">Paso no encontrado.</div>;

  const step     = project.steps[stepIndex];
  const prevStep = stepIndex > 0 ? project.steps[stepIndex - 1] : null;
  const nextStep = stepIndex < project.steps.length - 1 ? project.steps[stepIndex + 1] : null;

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => setToast({ msg, type });

  const handleStatusChange = async (newStatus: StepStatus) => {
    const prev = status;
    setStatus(newStatus);
    try {
      await updateStepStatus(id, stepId, newStatus);
    } catch {
      setStatus(prev);
      showToast('Error al cambiar el estado.', 'error');
    }
  };

  const handleSaveDescription = async () => {
    setDescription(draftDesc);
    setEditingDesc(false);
    try {
      await updateStep(id, stepId, { description: draftDesc });
      showToast('Descripción guardada');
    } catch {
      showToast('Error al guardar la descripción.', 'error');
    }
  };

  const handleCopyLink = async () => {
    const url = clientToken
      ? `${window.location.origin}/cliente/${clientToken}`
      : null;
    if (url) {
      await navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 1800);
  };

  const handleAddFileRequest = async () => {
    if (!fileReqLabel.trim()) return;
    setSavingFileReq(true);
    try {
      await addFileRequest(id, stepId, fileReqLabel.trim());
      const updated = await getProject(id);
      const s = updated.steps.find((st) => st.id === stepId);
      if (s) setFiles(s.files);
      setFileReqLabel('');
      setAddingFileReq(false);
      showToast('Solicitud de archivo agregada');
    } catch {
      showToast('Error al agregar la solicitud.', 'error');
    } finally {
      setSavingFileReq(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
    try {
      await deleteFileRequest(id, stepId, fileId);
    } catch {
      showToast('Error al eliminar la solicitud.', 'error');
    }
  };

  const handleSendComment = async (text: string): Promise<Comment | null> => {
    return postComment(id, text).catch(() => null);
  };

  const handleDeleteStep = async () => {
    if (!confirm('¿Eliminar este paso? Esta acción no se puede deshacer.')) return;
    setDeletingStep(true);
    try {
      await deleteStep(id, stepId);
      router.push(`/proyectos/${id}`);
    } catch {
      showToast('Error al eliminar el paso.', 'error');
      setDeletingStep(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Topbar */}
      <div className="px-8 py-4 border-b border-[rgba(0,0,0,0.08)] flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Link href={`/proyectos/${id}`} className="hover:text-gray-600 flex items-center gap-1 transition-colors">
            <ArrowLeft className="w-3 h-3" />
            {project.name}
          </Link>
          <span>/</span>
          <span className="text-gray-700">{step.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyLink}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-md transition-colors ${
              copyFeedback
                ? 'border-hs-green-600 text-hs-green-600 bg-hs-green-50'
                : 'border-[rgba(0,0,0,0.12)] text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Copy className="w-3 h-3" />
            {copyFeedback ? '¡Link copiado!' : 'Copiar link cliente'}
          </button>
          <button
            onClick={handleDeleteStep}
            disabled={deletingStep}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-red-200 text-red-400 rounded-md hover:bg-red-50 disabled:opacity-50 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            {deletingStep ? 'Eliminando...' : 'Eliminar paso'}
          </button>
        </div>
      </div>

      {/* Píldoras de pasos */}
      <div className="px-8 py-3 border-b border-[rgba(0,0,0,0.06)] flex items-center gap-2">
        <button
          onClick={() => prevStep && (window.location.href = `/proyectos/${id}/pasos/${prevStep.id}`)}
          disabled={!prevStep}
          className="p-1 rounded-md hover:bg-gray-50 disabled:opacity-30 text-gray-400 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-1.5">
          {project.steps.map((s) => (
            <Link
              key={s.id}
              href={`/proyectos/${id}/pasos/${s.id}`}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-full border transition-colors ${
                s.id === stepId
                  ? 'bg-hs-purple-600 text-white border-hs-purple-600'
                  : PILL_STATUS_COLORS[s.status]
              } hover:opacity-80`}
            >
              {s.number}
            </Link>
          ))}
        </div>
        <button
          onClick={() => nextStep && (window.location.href = `/proyectos/${id}/pasos/${nextStep.id}`)}
          disabled={!nextStep}
          className="p-1 rounded-md hover:bg-gray-50 disabled:opacity-30 text-gray-400 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Contenido */}
      <div className="flex-1 flex">
        {/* Área principal */}
        <div className="flex-1 p-8 min-w-0">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-gray-400 font-medium">Paso {step.number}</span>
              <Badge variant={status} />
            </div>
            <h1 className="text-2xl font-medium text-gray-900">{step.name}</h1>
          </div>

          {/* Descripción */}
          <section className="mb-6">
            <h2 className="text-xs uppercase tracking-widest text-gray-400 mb-2">Descripción</h2>
            {editingDesc ? (
              <div className="flex flex-col gap-2">
                <textarea
                  value={draftDesc}
                  onChange={(e) => setDraftDesc(e.target.value)}
                  rows={4}
                  className="w-full p-3 text-sm border border-hs-purple-400 rounded-lg outline-none resize-none leading-relaxed"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveDescription}
                    className="px-3 py-1.5 text-xs bg-hs-purple-600 text-white rounded-md hover:bg-hs-purple-800 transition-colors"
                  >
                    Guardar
                  </button>
                  <button
                    onClick={() => { setDraftDesc(description); setEditingDesc(false); }}
                    className="px-3 py-1.5 text-xs border border-[rgba(0,0,0,0.12)] rounded-md hover:bg-gray-50 transition-colors text-gray-600"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-4 flex items-start justify-between gap-4">
                <p className="text-sm text-gray-600 leading-relaxed flex-1">{description || 'Sin descripción.'}</p>
                <button
                  onClick={() => setEditingDesc(true)}
                  className="text-xs text-gray-400 hover:text-gray-600 shrink-0 transition-colors"
                >
                  Editar
                </button>
              </div>
            )}
          </section>

          {/* Archivos */}
          <section className="mb-6">
            <h2 className="text-xs uppercase tracking-widest text-gray-400 mb-2">Archivos entregables</h2>
            <div className="flex flex-col gap-1.5 mb-3">
              {files.map((f) => (
                <FileCard key={f.id} file={f} showDelete onDelete={handleDeleteFile} />
              ))}
              {files.length === 0 && (
                <p className="text-sm text-gray-400 py-2">Sin archivos aún.</p>
              )}
            </div>
            {addingFileReq ? (
              <div className="border border-hs-purple-400 rounded-lg p-4 flex flex-col gap-2">
                <input
                  autoFocus
                  value={fileReqLabel}
                  onChange={(e) => setFileReqLabel(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAddFileRequest(); if (e.key === 'Escape') { setAddingFileReq(false); setFileReqLabel(''); } }}
                  placeholder="Ej: Foto de DNI, Contrato firmado..."
                  className="w-full px-3 py-2 text-sm border border-[rgba(0,0,0,0.12)] rounded-md outline-none focus:border-hs-purple-400"
                />
                <div className="flex gap-2">
                  <button onClick={handleAddFileRequest} disabled={savingFileReq || !fileReqLabel.trim()} className="px-3 py-1.5 text-xs bg-hs-purple-600 text-white rounded-md hover:bg-hs-purple-800 disabled:opacity-50 transition-colors">
                    {savingFileReq ? 'Agregando...' : 'Agregar'}
                  </button>
                  <button onClick={() => { setAddingFileReq(false); setFileReqLabel(''); }} className="px-3 py-1.5 text-xs border border-[rgba(0,0,0,0.12)] rounded-md hover:bg-gray-50 transition-colors text-gray-600">
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setAddingFileReq(true)}
                className="w-full border border-dashed border-gray-200 rounded-lg p-5 flex flex-col items-center gap-1.5 hover:border-hs-purple-400 hover:bg-hs-purple-50/20 transition-colors cursor-pointer"
              >
                <CloudUpload className="w-5 h-5 text-gray-300" />
                <p className="text-xs text-gray-400">Agregar solicitud de archivo al cliente</p>
              </button>
            )}
          </section>

          {/* Comentarios */}
          <section>
            <h2 className="text-xs uppercase tracking-widest text-gray-400 mb-3">Comentarios</h2>
            <CommentThread comments={comments} onSend={handleSendComment} />
          </section>
        </div>

        {/* Sidebar de metadatos */}
        <aside className="w-64 shrink-0 border-l border-[rgba(0,0,0,0.08)] p-5 flex flex-col gap-6">
          {/* Estado */}
          <div>
            <h3 className="text-[10px] uppercase tracking-widest text-gray-400 mb-2">Estado del paso</h3>
            <div className="flex flex-col gap-1">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
                    status === s
                      ? 'bg-hs-purple-50 text-hs-purple-800 font-medium'
                      : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    s === 'done' ? 'bg-hs-green-600' :
                    s === 'review' ? 'bg-hs-amber-600' :
                    s === 'active' ? 'bg-hs-purple-600' : 'bg-gray-300'
                  }`} />
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </div>

          {/* Detalles */}
          <div>
            <h3 className="text-[10px] uppercase tracking-widest text-gray-400 mb-2">Detalles</h3>
            <div className="flex flex-col gap-2 text-xs">
              {[
                ['Fecha límite', step.dueDate || '—'],
                ['Asignado a', project.client.name],
                ['Archivos', `${files.length}`],
                ['Comentarios', `${comments.length}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span className="text-gray-400">{k}</span>
                  <span className="text-gray-700">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recordatorio automático */}
          <div>
            <h3 className="text-[10px] uppercase tracking-widest text-gray-400 mb-2">Recordatorio automático</h3>
            <Toggle checked={autoReminder} onChange={setAutoReminder} />
            <p className="text-[11px] text-gray-400 mt-1.5 leading-relaxed">
              {autoReminder
                ? 'Se enviará un aviso al cliente si no hay actividad en 3 días.'
                : 'Los recordatorios automáticos están desactivados para este paso.'}
            </p>
          </div>

          {/* Historial */}
          <div>
            <h3 className="text-[10px] uppercase tracking-widest text-gray-400 mb-3">Historial</h3>
            <div className="flex flex-col gap-3 relative">
              <div className="absolute left-[5px] top-2 bottom-2 w-px bg-gray-100" />
              {[
                { dot: 'bg-hs-purple-600', text: 'Paso creado', time: project.createdAt },
                step.completedAt
                  ? { dot: 'bg-hs-green-600', text: 'Marcado como completado', time: step.completedAt }
                  : null,
              ].filter(Boolean).map((item, i) => (
                <div key={i} className="flex items-start gap-2.5 relative">
                  <span className={`w-2.5 h-2.5 rounded-full mt-0.5 shrink-0 z-10 ${item!.dot}`} />
                  <div>
                    <p className="text-xs text-gray-700">{item!.text}</p>
                    <p className="text-[10px] text-gray-400">{item!.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          {status !== 'done' && (
            <button
              onClick={() => handleStatusChange('done')}
              className="flex items-center justify-center gap-1.5 w-full py-2.5 bg-hs-green-50 text-hs-green-600 text-sm font-medium rounded-lg border border-hs-green-600/20 hover:bg-hs-green-600 hover:text-white transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
              Marcar como completado
            </button>
          )}
        </aside>
      </div>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

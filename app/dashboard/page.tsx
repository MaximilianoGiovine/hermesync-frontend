'use client';

import { useEffect, useState } from 'react';
import { Plus, AlertTriangle } from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import ProjectCard from '@/components/project/ProjectCard';
import ActivityLog, { type ActivityEvent } from '@/components/project/ActivityLog';
import Toast from '@/components/ui/Toast';
import { listProjects, getActivity, getMagicLinks, sendReminder, createProject, getMyProfile, getPlans, type BackendActivityLog } from '@/lib/api/projects';
import { getUser } from '@/lib/api/http';
import type { Project } from '@/lib/mock-data';

const ACTIVITY_TYPE_MAP: Record<string, ActivityEvent['type']> = {
  FILE_UPLOADED:       'upload',
  FILE_DELETED:        'upload',
  COMMENT_ADDED:       'message',
  STEP_STATUS_CHANGED: 'complete',
  PROJECT_COMPLETED:   'complete',
  MAGIC_LINK_SENT:     'link',
  REMINDER_SENT:       'email',
};

function mapActivity(log: BackendActivityLog): ActivityEvent {
  return {
    id:        log.id,
    type:      ACTIVITY_TYPE_MAP[log.eventType] ?? 'complete',
    text:      log.description,
    timestamp: log.createdAt,
  };
}

export default function DashboardPage() {
  const [projects, setProjects]           = useState<Project[]>([]);
  const [loading, setLoading]             = useState(true);
  const [activity, setActivity]           = useState<ActivityEvent[]>([]);
  const [toast, setToast]                 = useState<{ msg: string; type?: 'success' | 'error' } | null>(null);
  const [sendingReminders, setSendingReminders] = useState(false);
  const [maxProjects, setMaxProjects]     = useState<number | null>(null);

  // Modal nuevo proyecto
  const [showNewProject, setShowNewProject] = useState(false);
  const [npTitle, setNpTitle]               = useState('');
  const [npClientName, setNpClientName]     = useState('');
  const [npClientEmail, setNpClientEmail]   = useState('');
  const [npDesc, setNpDesc]                 = useState('');
  const [npColor, setNpColor]               = useState('#534AB7');
  const [savingProject, setSavingProject]   = useState(false);

  const user = getUser();
  const firstName = user?.fullName?.split(' ')[0] ?? 'allí';

  const loadProjects = async () => {
    const ps = await listProjects();
    setProjects(ps);

    // Actividad de hasta 3 proyectos activos (mezclada y ordenada)
    const active = ps.filter((p) => p.status !== 'done').slice(0, 3);
    if (active.length > 0) {
      const allLogs = await Promise.allSettled(active.map((p) => getActivity(p.id)));
      const merged: ActivityEvent[] = [];
      allLogs.forEach((r) => {
        if (r.status === 'fulfilled') merged.push(...r.value.map(mapActivity));
      });
      merged.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setActivity(merged.slice(0, 8));
    }

    setLoading(false);
  };

  useEffect(() => {
    loadProjects();
    // Obtener límite del plan
    Promise.all([getMyProfile(), getPlans()]).then(([profile, plans]) => {
      const plan = plans.find((p) => p.name === profile.planName);
      if (plan) setMaxProjects(plan.maxActiveProjects);
    }).catch(() => {});
  }, []);

  const active   = projects.filter((p) => p.status !== 'done');
  const inReview = projects.filter((p) => p.status === 'review');
  const activeCount = projects.filter((p) => p.status === 'active' || p.status === 'review').length;
  const atLimit  = maxProjects !== null && activeCount >= maxProjects;

  const handleSendReminders = async () => {
    if (inReview.length === 0) return;
    setSendingReminders(true);
    let sent = 0;
    for (const p of inReview) {
      try {
        const links = await getMagicLinks(p.id);
        const activeLink = links.find((l) => l.isActive);
        if (activeLink) { await sendReminder(p.id, activeLink.id); sent++; }
      } catch { /* continuar */ }
    }
    setSendingReminders(false);
    setToast({ msg: sent > 0 ? `${sent} recordatorio${sent > 1 ? 's' : ''} enviado${sent > 1 ? 's' : ''}` : 'Sin magic links activos para enviar' });
  };

  const handleCreateProject = async () => {
    if (!npTitle.trim() || !npClientName.trim() || !npClientEmail.trim()) return;
    setSavingProject(true);
    try {
      await createProject({ title: npTitle.trim(), clientName: npClientName.trim(), clientEmail: npClientEmail.trim(), description: npDesc.trim() || undefined, color: npColor });
      setNpTitle(''); setNpClientName(''); setNpClientEmail(''); setNpDesc(''); setNpColor('#534AB7');
      setShowNewProject(false);
      setToast({ msg: 'Proyecto creado correctamente' });
      loadProjects();
    } catch (e) {
      setToast({ msg: (e as Error).message ?? 'Error al crear el proyecto.', type: 'error' });
    } finally {
      setSavingProject(false);
    }
  };

  const COLORS = ['#534AB7', '#0F6E56', '#854F0B', '#B7334A', '#1A6FA8', '#6B46C1'];

  return (
    <div className="p-8 max-w-5xl">
      {/* Topbar */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-medium text-gray-900">Buenos días, {firstName}</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Tenés {active.length} proyectos activos{inReview.length > 0 ? ` y ${inReview.length} esperando al cliente.` : '.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNewProject(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm bg-hs-purple-600 text-white rounded-lg hover:bg-hs-purple-800 transition-colors font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            Nuevo proyecto
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-8">
        <StatCard label="Proyectos activos"  value={active.length}              subtext={maxProjects ? `máx. ${maxProjects} en tu plan` : 'en curso'} subtextColor={atLimit ? 'red' : 'gray'} />
        <StatCard label="Clientes totales"   value={new Set(projects.map(p => p.client.email)).size} subtext={`${projects.length} proyectos`} subtextColor="gray" />
        <StatCard label="Completados"        value={projects.filter(p => p.status === 'done').length} subtext="proyectos cerrados" subtextColor="green" />
        <StatCard label="En revisión"        value={inReview.length}            subtext="esperando al cliente" subtextColor={inReview.length > 0 ? 'amber' : 'gray'} />
      </div>

      {/* Proyectos activos */}
      <section className="mb-8">
        <h2 className="text-base font-medium text-gray-900 mb-3">Proyectos activos</h2>
        {loading ? (
          <p className="text-sm text-gray-400">Cargando proyectos...</p>
        ) : active.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed border-[rgba(0,0,0,0.12)] rounded-xl">
            <p className="text-sm text-gray-500 mb-3">Todavía no tenés proyectos activos.</p>
            <button
              onClick={() => setShowNewProject(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm bg-hs-purple-600 text-white rounded-lg hover:bg-hs-purple-800 transition-colors font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              Crear primer proyecto
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {active.map((p) => <ProjectCard key={p.id} project={p} />)}
          </div>
        )}
      </section>

      {/* Panel inferior */}
      <div className="grid grid-cols-2 gap-6">
        <section>
          <h2 className="text-base font-medium text-gray-900 mb-3">Actividad reciente</h2>
          <div className="p-4 rounded-lg border border-[rgba(0,0,0,0.08)]">
            {activity.length === 0
              ? <p className="text-xs text-gray-400">Sin actividad reciente.</p>
              : <ActivityLog events={activity.slice(0, 8)} />
            }
          </div>
        </section>

        <section>
          <h2 className="text-base font-medium text-gray-900 mb-3">Pendientes de revisión</h2>
          <div className="p-4 rounded-lg border border-[rgba(0,0,0,0.08)] flex flex-col gap-3">
            {inReview.length === 0 ? (
              <p className="text-sm text-gray-400">No hay revisiones pendientes.</p>
            ) : (
              inReview.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-[rgba(0,0,0,0.06)] last:border-0">
                  <div>
                    <p className="text-sm text-gray-800">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.client.name}</p>
                  </div>
                  <span className="text-[11px] text-hs-amber-600 bg-hs-amber-50 px-2 py-0.5 rounded-full">Esperando</span>
                </div>
              ))
            )}
            <button
              onClick={handleSendReminders}
              disabled={sendingReminders || inReview.length === 0}
              className="mt-2 w-full py-2 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors text-gray-600"
            >
              {sendingReminders ? 'Enviando...' : 'Enviar recordatorios'}
            </button>
          </div>
        </section>
      </div>

      {/* Modal nuevo proyecto */}
      {showNewProject && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center" onClick={() => setShowNewProject(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-base font-medium text-gray-900 mb-4">Nuevo proyecto</h2>

            {atLimit && (
              <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg mb-4 text-sm text-amber-800">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                <span>Alcanzaste el límite de {maxProjects} proyectos activos del plan gratuito. Completá o eliminá uno antes de crear otro.</span>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Título *</label>
                <input autoFocus value={npTitle} onChange={(e) => setNpTitle(e.target.value)} placeholder="Ej: Rediseño web Acme" className="w-full px-3 py-2.5 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg outline-none focus:border-hs-purple-400" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Nombre del cliente *</label>
                  <input value={npClientName} onChange={(e) => setNpClientName(e.target.value)} placeholder="Juan García" className="w-full px-3 py-2.5 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg outline-none focus:border-hs-purple-400" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Email del cliente *</label>
                  <input type="email" value={npClientEmail} onChange={(e) => setNpClientEmail(e.target.value)} placeholder="juan@empresa.com" className="w-full px-3 py-2.5 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg outline-none focus:border-hs-purple-400" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Descripción</label>
                <textarea value={npDesc} onChange={(e) => setNpDesc(e.target.value)} placeholder="Descripción del proyecto..." rows={2} className="w-full px-3 py-2.5 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg outline-none focus:border-hs-purple-400 resize-none" />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-2 block">Color</label>
                <div className="flex gap-2">
                  {COLORS.map((c) => (
                    <button key={c} onClick={() => setNpColor(c)} className={`w-6 h-6 rounded-full transition-transform ${npColor === c ? 'scale-125 ring-2 ring-offset-1 ring-gray-400' : ''}`} style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowNewProject(false)} className="px-4 py-2 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg hover:bg-gray-50 text-gray-600 transition-colors">Cancelar</button>
              <button onClick={handleCreateProject} disabled={savingProject || !npTitle.trim() || !npClientName.trim() || !npClientEmail.trim() || atLimit} className="px-4 py-2 text-sm bg-hs-purple-600 text-white rounded-lg hover:bg-hs-purple-800 disabled:opacity-50 transition-colors font-medium">
                {savingProject ? 'Creando...' : 'Crear proyecto'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

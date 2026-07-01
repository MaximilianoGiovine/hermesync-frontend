'use client';

import { useEffect, useState } from 'react';
import { Plus, AlertTriangle } from 'lucide-react';
import ProjectCard from '@/components/project/ProjectCard';
import Toast from '@/components/ui/Toast';
import { listProjects, createProject, getMyProfile, getPlans } from '@/lib/api/projects';
import type { Project } from '@/lib/mock-data';

export default function ProyectosPage() {
  const [projects, setProjects]     = useState<Project[]>([]);
  const [loading, setLoading]       = useState(true);
  const [toast, setToast]           = useState<{ msg: string; type?: 'success' | 'error' } | null>(null);
  const [showNew, setShowNew]       = useState(false);
  const [npTitle, setNpTitle]       = useState('');
  const [npClientName, setNpClientName] = useState('');
  const [npClientEmail, setNpClientEmail] = useState('');
  const [npDesc, setNpDesc]         = useState('');
  const [npColor, setNpColor]       = useState('#534AB7');
  const [saving, setSaving]         = useState(false);
  const [maxProjects, setMaxProjects] = useState<number | null>(null);

  const load = () => listProjects().then(setProjects).finally(() => setLoading(false));
  useEffect(() => {
    load();
    Promise.all([getMyProfile(), getPlans()]).then(([profile, plans]) => {
      const plan = plans.find((p) => p.name === profile.planName);
      if (plan) setMaxProjects(plan.maxActiveProjects);
    }).catch(() => {});
  }, []);

  const handleCreate = async () => {
    if (!npTitle.trim() || !npClientName.trim() || !npClientEmail.trim()) return;
    setSaving(true);
    try {
      await createProject({ title: npTitle.trim(), clientName: npClientName.trim(), clientEmail: npClientEmail.trim(), description: npDesc.trim() || undefined, color: npColor });
      setNpTitle(''); setNpClientName(''); setNpClientEmail(''); setNpDesc(''); setNpColor('#534AB7');
      setShowNew(false);
      setToast({ msg: 'Proyecto creado correctamente' });
      load();
    } catch (e) {
      setToast({ msg: (e as Error).message ?? 'Error al crear el proyecto.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const COLORS = ['#534AB7', '#0F6E56', '#854F0B', '#B7334A', '#1A6FA8', '#6B46C1'];
  const activeCount = projects.filter((p) => p.status === 'active' || p.status === 'review').length;
  const atLimit = maxProjects !== null && activeCount >= maxProjects;

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-medium text-gray-900">Proyectos</h1>
          <p className="text-sm text-gray-400 mt-0.5">{loading ? '...' : `${projects.length} proyectos en total`}</p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm bg-hs-purple-600 text-white rounded-lg hover:bg-hs-purple-800 transition-colors font-medium"
        >
          <Plus className="w-3.5 h-3.5" />
          Nuevo proyecto
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Cargando proyectos...</p>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-12 h-12 rounded-full bg-hs-purple-50 flex items-center justify-center mb-4">
            <Plus className="w-6 h-6 text-hs-purple-600" />
          </div>
          <h3 className="text-base font-medium text-gray-900 mb-1">Todavía no tenés proyectos</h3>
          <p className="text-sm text-gray-400 mb-5 max-w-xs">Creá tu primer proyecto para empezar a colaborar con clientes y gestionar entregas.</p>
          <button
            onClick={() => setShowNew(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-hs-purple-600 text-white rounded-lg hover:bg-hs-purple-800 transition-colors font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            Crear primer proyecto
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center" onClick={() => setShowNew(false)}>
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
              <button onClick={() => setShowNew(false)} className="px-4 py-2 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg hover:bg-gray-50 text-gray-600 transition-colors">Cancelar</button>
              <button onClick={handleCreate} disabled={saving || !npTitle.trim() || !npClientName.trim() || !npClientEmail.trim() || atLimit} className="px-4 py-2 text-sm bg-hs-purple-600 text-white rounded-lg hover:bg-hs-purple-800 disabled:opacity-50 transition-colors font-medium">
                {saving ? 'Creando...' : 'Crear proyecto'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

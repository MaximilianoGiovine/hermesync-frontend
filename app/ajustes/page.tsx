'use client';

import { useEffect, useState } from 'react';
import { User, Lock, CreditCard } from 'lucide-react';
import Toast from '@/components/ui/Toast';
import { http } from '@/lib/api/http';

interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  planName: string;
  storageUsedBytes: number;
}

function formatBytes(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

const PLAN_LABELS: Record<string, string> = { free: 'Free', pro: 'Pro', business: 'Business' };

export default function AjustesPage() {
  const [profile, setProfile]       = useState<UserProfile | null>(null);
  const [loading, setLoading]       = useState(true);
  const [currentPw, setCurrentPw]   = useState('');
  const [newPw, setNewPw]           = useState('');
  const [confirmPw, setConfirmPw]   = useState('');
  const [savingPw, setSavingPw]     = useState(false);
  const [toast, setToast]           = useState<{ msg: string; type?: 'success' | 'error' } | null>(null);

  useEffect(() => {
    http.get<UserProfile>('/api/users/me').then(setProfile).finally(() => setLoading(false));
  }, []);

  const handleChangePassword = async () => {
    if (!currentPw || !newPw || !confirmPw) return;
    if (newPw !== confirmPw) { setToast({ msg: 'Las contraseñas no coinciden', type: 'error' }); return; }
    if (newPw.length < 8) { setToast({ msg: 'La contraseña debe tener al menos 8 caracteres', type: 'error' }); return; }
    setSavingPw(true);
    try {
      await http.patch('/api/users/me/password', { currentPassword: currentPw, newPassword: newPw });
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
      setToast({ msg: 'Contraseña actualizada correctamente' });
    } catch (e) {
      setToast({ msg: (e as Error).message ?? 'Error al cambiar la contraseña', type: 'error' });
    } finally {
      setSavingPw(false);
    }
  };

  if (loading) return <div className="p-8 text-sm text-gray-400">Cargando...</div>;

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-medium text-gray-900">Ajustes</h1>
        <p className="text-sm text-gray-400 mt-0.5">Configuración de tu cuenta</p>
      </div>

      {/* Perfil */}
      <section className="border border-[rgba(0,0,0,0.08)] rounded-xl p-5 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <User className="w-4 h-4 text-gray-500" />
          <h2 className="text-sm font-medium text-gray-900">Perfil</h2>
        </div>
        <div className="flex flex-col gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Nombre completo</label>
            <p className="text-sm text-gray-800 px-3 py-2.5 bg-gray-50 rounded-lg border border-[rgba(0,0,0,0.08)]">
              {profile?.fullName}
            </p>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Email</label>
            <p className="text-sm text-gray-800 px-3 py-2.5 bg-gray-50 rounded-lg border border-[rgba(0,0,0,0.08)]">
              {profile?.email}
            </p>
          </div>
        </div>
      </section>

      {/* Contraseña */}
      <section className="border border-[rgba(0,0,0,0.08)] rounded-xl p-5 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-4 h-4 text-gray-500" />
          <h2 className="text-sm font-medium text-gray-900">Cambiar contraseña</h2>
        </div>
        <div className="flex flex-col gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Contraseña actual</label>
            <input
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg outline-none focus:border-hs-purple-400"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Nueva contraseña</label>
              <input
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg outline-none focus:border-hs-purple-400"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Confirmar contraseña</label>
              <input
                type="password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[rgba(0,0,0,0.12)] rounded-lg outline-none focus:border-hs-purple-400"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              onClick={handleChangePassword}
              disabled={savingPw || !currentPw || !newPw || !confirmPw}
              className="px-4 py-2 text-sm bg-hs-purple-600 text-white rounded-lg hover:bg-hs-purple-800 disabled:opacity-50 transition-colors font-medium"
            >
              {savingPw ? 'Guardando...' : 'Cambiar contraseña'}
            </button>
          </div>
        </div>
      </section>

      {/* Plan */}
      <section className="border border-[rgba(0,0,0,0.08)] rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="w-4 h-4 text-gray-500" />
          <h2 className="text-sm font-medium text-gray-900">Plan actual</h2>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-base font-semibold text-gray-900">
              {PLAN_LABELS[profile?.planName ?? 'free'] ?? profile?.planName}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Almacenamiento utilizado: {formatBytes(profile?.storageUsedBytes ?? 0)}
            </p>
          </div>
          <span className="text-xs text-hs-purple-600 bg-hs-purple-50 px-2.5 py-1 rounded-full font-medium border border-hs-purple-100">
            {PLAN_LABELS[profile?.planName ?? 'free']}
          </span>
        </div>
      </section>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

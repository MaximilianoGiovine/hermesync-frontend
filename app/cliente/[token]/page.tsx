'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import ClientTopbar from '@/components/layout/ClientTopbar';
import StepTimeline from '@/components/project/StepTimeline';
import CommentThread from '@/components/project/CommentThread';
import ProgressBar from '@/components/ui/ProgressBar';
import Badge from '@/components/ui/Badge';
import Toast from '@/components/ui/Toast';
import { Calendar, Upload, CheckCircle, Trash2, Loader } from 'lucide-react';
import {
  getClientPortal,
  postClientComment,
  uploadClientFile,
  deleteClientUpload,
  type ClientPortalData,
  type UploadResult,
} from '@/lib/api/clientPortal';
import type { Comment } from '@/lib/mock-data';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface FileRequestState {
  id: string;
  label: string;
  required: boolean;
  status: string;
  upload?: UploadResult;
  uploading?: boolean;
  uploadProgress?: number;
  error?: string;
}

export default function ClientePage() {
  const { token } = useParams<{ token: string }>();

  const [data, setData]       = useState<ClientPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(false);
  const [toast, setToast]     = useState<{ msg: string; type?: 'success' | 'error' } | null>(null);
  // fileRequests keyed by id, with upload state
  const [fileStates, setFileStates] = useState<Record<string, FileRequestState>>({});
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const reload = () =>
    getClientPortal(token)
      .then((d) => {
        setData(d);
        // inicializar fileStates a partir de los datos
        const initial: Record<string, FileRequestState> = {};
        d.steps.forEach((s) => {
          s.fileRequests.forEach((fr) => {
            initial[fr.id] = { id: fr.id, label: fr.label, required: fr.required, status: fr.status };
          });
        });
        setFileStates((prev) => {
          // mantener uploads existentes si ya los teníamos
          const merged = { ...initial };
          Object.keys(prev).forEach((k) => {
            if (merged[k]) merged[k] = { ...merged[k], upload: prev[k].upload };
          });
          return merged;
        });
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));

  useEffect(() => { if (token) reload(); }, [token]);

  const handleUpload = async (frId: string, file: File) => {
    setFileStates((prev) => ({ ...prev, [frId]: { ...prev[frId], uploading: true, uploadProgress: 0, error: undefined } }));
    try {
      const result = await uploadClientFile(token, frId, file, (pct) => {
        setFileStates((prev) => ({ ...prev, [frId]: { ...prev[frId], uploadProgress: pct } }));
      });
      setFileStates((prev) => ({
        ...prev,
        [frId]: { ...prev[frId], status: 'UPLOADED', upload: result, uploading: false, uploadProgress: undefined },
      }));
      setToast({ msg: 'Archivo subido correctamente' });
      reload();
    } catch (e) {
      setFileStates((prev) => ({
        ...prev,
        [frId]: { ...prev[frId], uploading: false, uploadProgress: undefined, error: (e as Error).message ?? 'Error al subir' },
      }));
      setToast({ msg: (e as Error).message ?? 'Error al subir el archivo', type: 'error' });
    }
  };

  const handleDelete = async (frId: string, uploadId: string) => {
    try {
      await deleteClientUpload(token, frId, uploadId);
      setFileStates((prev) => ({
        ...prev,
        [frId]: { ...prev[frId], status: 'PENDING', upload: undefined },
      }));
      setToast({ msg: 'Archivo eliminado' });
      reload();
    } catch {
      setToast({ msg: 'Error al eliminar el archivo', type: 'error' });
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-sm text-gray-400">Cargando tu proyecto...</p>
    </div>
  );

  if (error || !data) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <p className="text-sm text-gray-700 mb-1">El link no es válido o ya expiró.</p>
        <p className="text-xs text-gray-400">Pedile a tu freelancer que te envíe un nuevo link de acceso.</p>
      </div>
    </div>
  );

  const stepsForTimeline = data.steps.map((s) => ({
    id: s.id, number: s.number, name: s.name, description: s.description,
    status: s.status, dueDate: s.dueDate, completedAt: undefined, files: [], comments: [],
  }));

  const allFileRequests = data.steps.flatMap((s) =>
    s.fileRequests.map((fr) => ({ ...fr, stepName: s.name, stepNumber: s.number }))
  );

  const handleSendComment = async (text: string): Promise<Comment | null> =>
    postClientComment(token, text).catch(() => null);

  return (
    <div className="min-h-screen bg-gray-50">
      <ClientTopbar email={data.clientEmail} />

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Banner de bienvenida */}
        <div className="bg-hs-purple-50 rounded-lg p-5 flex items-center justify-between mb-6 border border-hs-purple-100">
          <div>
            <h2 className="text-base font-medium text-hs-purple-900">
              Hola, {data.clientName.split(' ')[0]} 👋
            </h2>
            <p className="text-sm text-hs-purple-800 mt-0.5">
              Acá podés seguir el avance de tu proyecto y subir los documentos requeridos.
            </p>
          </div>
        </div>

        {/* Card del proyecto */}
        <div className="bg-white rounded-lg border border-[rgba(0,0,0,0.08)] p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-lg font-medium text-gray-900">{data.title}</h1>
                <Badge variant={data.status} />
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                {data.dueDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Vence {data.dueDate}
                  </span>
                )}
              </div>
            </div>
            <span className="text-sm font-medium text-gray-700">{data.progress}%</span>
          </div>

          <ProgressBar value={data.progress} color="#534AB7" height="sm" className="mb-6" />
          <StepTimeline steps={stepsForTimeline} />
        </div>

        {/* Documentos requeridos */}
        {allFileRequests.length > 0 && (
          <div className="bg-white rounded-lg border border-[rgba(0,0,0,0.08)] p-6 mb-6">
            <h2 className="text-sm font-medium text-gray-900 mb-4">Documentos requeridos</h2>
            <div className="flex flex-col gap-3">
              {allFileRequests.map((fr) => {
                const state = fileStates[fr.id];
                const uploaded = state?.status === 'UPLOADED';
                return (
                  <div key={fr.id} className={`flex items-center justify-between p-3 rounded-lg border ${uploaded ? 'border-hs-green-600/20 bg-hs-green-50' : 'border-[rgba(0,0,0,0.08)]'}`}>
                    <div className="flex items-center gap-3 min-w-0">
                      {uploaded
                        ? <CheckCircle className="w-4 h-4 text-hs-green-600 shrink-0" />
                        : <div className="w-4 h-4 rounded-full border-2 border-gray-300 shrink-0" />
                      }
                      <div className="min-w-0">
                        <p className="text-sm text-gray-800 font-medium truncate">
                          {fr.label}
                          {fr.required && <span className="ml-1 text-hs-red-600 text-xs">*</span>}
                        </p>
                        {uploaded && state?.upload && (
                          <p className="text-xs text-gray-400 truncate">
                            {state.upload.originalName} · {formatBytes(state.upload.sizeBytes)}
                          </p>
                        )}
                        {state?.error && <p className="text-xs text-hs-red-600">{state.error}</p>}
                        <p className="text-[11px] text-gray-400">Paso {fr.stepNumber}: {fr.stepName}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-4">
                      {state?.uploading ? (
                        <div className="flex items-center gap-2">
                          <Loader className="w-4 h-4 text-hs-purple-600 animate-spin shrink-0" />
                          {state.uploadProgress !== undefined && state.uploadProgress > 0 && (
                            <span className="text-xs text-hs-purple-600 tabular-nums">{state.uploadProgress}%</span>
                          )}
                        </div>
                      ) : uploaded && state?.upload ? (
                        <button
                          onClick={() => handleDelete(fr.id, state.upload!.id)}
                          className="flex items-center gap-1 px-2 py-1 text-xs text-red-400 border border-red-200 rounded-md hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                          Reemplazar
                        </button>
                      ) : (
                        <>
                          <input
                            ref={(el) => { inputRefs.current[fr.id] = el; }}
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUpload(fr.id, file);
                              e.target.value = '';
                            }}
                          />
                          <button
                            onClick={() => inputRefs.current[fr.id]?.click()}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-hs-purple-600 text-white rounded-md hover:bg-hs-purple-800 transition-colors"
                          >
                            <Upload className="w-3 h-3" />
                            Subir
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Mensajes */}
        <div className="bg-white rounded-lg border border-[rgba(0,0,0,0.08)] p-5">
          <h2 className="text-sm font-medium text-gray-900 mb-3">Mensajes</h2>
          <CommentThread
            comments={data.comments}
            ownerName={data.clientName}
            onSend={handleSendComment}
          />
        </div>
      </div>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

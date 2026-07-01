import { publicGet, publicPost, publicDelete, rawPut } from './http';
import { mapComment } from './projects';
import type { Comment, ProjectStatus, StepStatus } from '@/lib/mock-data';

interface BackendClientView {
  title: string;
  description: string;
  clientName: string;
  clientEmail: string;
  status: string;
  dueDate: string | null;
  color: string | null;
  progress: number;
  steps: Array<{
    id: string;
    title: string;
    description: string;
    orderIndex: number;
    status: string;
    dueDate: string | null;
    completedAt: string | null;
    fileRequests: Array<{ id: string; label: string; description: string; required: boolean; status: string }>;
  }>;
  comments: Array<{
    id: string;
    authorType: string;
    authorName: string;
    text: string;
    isAutomatic: boolean;
    createdAt: string;
  }>;
}

interface BackendComment {
  id: string;
  authorType: string;
  authorName: string;
  text: string;
  isAutomatic: boolean;
  createdAt: string;
}

function mapProjectStatus(s: string): ProjectStatus {
  const map: Record<string, ProjectStatus> = {
    ACTIVE: 'active', WAITING_CLIENT: 'review', COMPLETED: 'done', EXPIRED: 'paused',
  };
  return map[s] ?? 'active';
}

function mapStepStatus(s: string): StepStatus {
  const map: Record<string, StepStatus> = { PENDING: 'pending', IN_PROGRESS: 'active', COMPLETED: 'done' };
  return map[s] ?? 'pending';
}

export interface ClientPortalData {
  title: string;
  clientName: string;
  clientEmail: string;
  status: ProjectStatus;
  dueDate: string;
  color: string;
  progress: number;
  steps: Array<{
    id: string;
    number: number;
    name: string;
    description: string;
    status: StepStatus;
    dueDate: string;
    fileRequests: Array<{ id: string; label: string; required: boolean; status: string }>;
  }>;
  comments: Comment[];
}

export async function getClientPortal(token: string): Promise<ClientPortalData> {
  const data = await publicGet<BackendClientView>(`/api/client/${token}`);
  return {
    title: data.title,
    clientName: data.clientName,
    clientEmail: data.clientEmail,
    status: mapProjectStatus(data.status),
    dueDate: data.dueDate ?? '',
    color: data.color ?? '#534AB7',
    progress: data.progress ?? 0,
    steps: data.steps.map((s) => ({
      id: s.id,
      number: s.orderIndex + 1,
      name: s.title,
      description: s.description ?? '',
      status: mapStepStatus(s.status),
      dueDate: s.dueDate ?? '',
      fileRequests: s.fileRequests.map((fr) => ({
        id: fr.id, label: fr.label, required: fr.required, status: fr.status,
      })),
    })),
    comments: data.comments.map(mapComment),
  };
}

export async function postClientComment(token: string, text: string): Promise<Comment> {
  const data = await publicPost<BackendComment>(`/api/client/${token}/comments`, { text });
  return mapComment(data);
}

export interface UploadResult {
  id: string;
  fileRequestId: string;
  originalName: string;
  sizeBytes: number;
  mimeType: string;
  uploadedAt: string;
}

/**
 * Sube un archivo directamente a R2 en tres pasos:
 * 1. Pide al backend una URL firmada (prepare)
 * 2. Sube el archivo directo a R2 (nunca pasa por el servidor)
 * 3. Notifica al backend que la subida completó (confirm)
 */
export async function uploadClientFile(
  token: string,
  fileRequestId: string,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<UploadResult> {
  // Paso 1: obtener URL firmada de R2
  const { presignedUrl, key } = await publicPost<{ presignedUrl: string; key: string }>(
    `/api/client/${token}/file-requests/${fileRequestId}/prepare-upload`,
    { filename: file.name, contentType: file.type || 'application/octet-stream', sizeBytes: file.size },
  );

  // Paso 2: subir directo a R2 (con progreso)
  await rawPut(presignedUrl, file, onProgress);

  // Paso 3: confirmar al backend
  return publicPost<UploadResult>(
    `/api/client/${token}/file-requests/${fileRequestId}/confirm-upload`,
    { key, originalName: file.name, mimeType: file.type || 'application/octet-stream', sizeBytes: file.size },
  );
}

export async function deleteClientUpload(token: string, fileRequestId: string, uploadId: string): Promise<void> {
  return publicDelete(`/api/client/${token}/file-requests/${fileRequestId}/uploads/${uploadId}`);
}

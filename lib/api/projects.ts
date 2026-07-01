import { http } from './http';
import type { Project, Step, Comment, FileItem, StepStatus, ProjectStatus } from '@/lib/mock-data';

// ── Backend response types ──────────────────────────────────────────────────

interface BackendProject {
  id: string;
  title: string;
  description: string;
  clientName: string;
  clientEmail: string;
  status: string;
  dueDate: string | null;
  color: string | null;
  progress: number;
  totalSteps?: number;
  completedSteps?: number;
  steps?: BackendStep[];
  createdAt: string;
  completedAt: string | null;
}

interface BackendStep {
  id: string;
  title: string;
  description: string;
  orderIndex: number;
  status: string;
  dueDate: string | null;
  completedAt: string | null;
  fileRequests: BackendFileRequest[];
}

interface BackendFileRequest {
  id: string;
  label: string;
  description: string;
  required: boolean;
  status: string;
}

interface BackendComment {
  id: string;
  authorType: string;
  authorName: string;
  text: string;
  isAutomatic: boolean;
  createdAt: string;
}

export interface BackendActivityLog {
  id: string;
  eventType: string;
  description: string;
  actor: string;
  createdAt: string;
}

interface PageResult<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
}

// ── Mappers ─────────────────────────────────────────────────────────────────

function initials(name: string): string {
  return (name ?? '')
    .split(' ')
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function mapProjectStatus(s: string): ProjectStatus {
  const map: Record<string, ProjectStatus> = {
    ACTIVE: 'active',
    WAITING_CLIENT: 'review',
    COMPLETED: 'done',
    EXPIRED: 'paused',
  };
  return map[s] ?? 'active';
}

function mapStepStatus(s: string): StepStatus {
  const map: Record<string, StepStatus> = {
    PENDING: 'pending',
    IN_PROGRESS: 'active',
    COMPLETED: 'done',
  };
  return map[s] ?? 'pending';
}

export function toBackendStepStatus(s: StepStatus): string {
  const map: Record<StepStatus, string> = {
    pending: 'PENDING',
    active: 'IN_PROGRESS',
    review: 'IN_PROGRESS',
    done: 'COMPLETED',
  };
  return map[s];
}

function mapFileRequest(fr: BackendFileRequest): FileItem {
  return {
    id: fr.id,
    name: fr.label,
    size: fr.status === 'UPLOADED' ? 'Subido' : 'Pendiente',
    uploadedAt: '',
    type: 'other',
  };
}

function mapStep(s: BackendStep): Step {
  return {
    id: s.id,
    number: s.orderIndex + 1,
    name: s.title,
    description: s.description ?? '',
    status: mapStepStatus(s.status),
    dueDate: s.dueDate ?? '',
    completedAt: s.completedAt ?? undefined,
    files: (s.fileRequests ?? []).map(mapFileRequest),
    comments: [],
  };
}

function mapProject(p: BackendProject): Project {
  return {
    id: p.id,
    name: p.title,
    client: {
      id: p.id,
      name: p.clientName,
      company: '',
      email: p.clientEmail,
      initials: initials(p.clientName),
    },
    status: mapProjectStatus(p.status),
    progress: p.progress ?? 0,
    dueDate: p.dueDate ?? '',
    color: p.color ?? '#534AB7',
    steps: (p.steps ?? []).map(mapStep),
    createdAt: p.createdAt,
  };
}

export function mapComment(c: BackendComment): Comment {
  return {
    id: c.id,
    authorName: c.authorName,
    authorInitials: initials(c.authorName),
    authorRole: c.authorType === 'OWNER' ? 'owner' : 'client',
    text: c.text,
    timestamp: c.createdAt,
    isAutomatic: c.isAutomatic || c.authorType === 'SYSTEM',
  };
}

// ── API functions ─────────────────────────────────────────────────────────────

export interface PlanInfo {
  name: string;
  maxActiveProjects: number;
  priceUsd: number;
}

export async function getPlans(): Promise<PlanInfo[]> {
  return http.get<PlanInfo[]>('/api/plans');
}

export async function getMyProfile(): Promise<{ email: string; fullName: string; planName: string; storageUsedBytes: number }> {
  return http.get('/api/users/me');
}

export async function listProjects(page = 0, size = 20): Promise<Project[]> {
  const data = await http.get<PageResult<BackendProject>>(`/api/projects?page=${page}&size=${size}`);
  return data.content.map(mapProject);
}

export async function getProject(id: string): Promise<Project> {
  const data = await http.get<BackendProject>(`/api/projects/${id}`);
  return mapProject(data);
}

export async function updateStepStatus(projectId: string, stepId: string, status: StepStatus): Promise<void> {
  await http.patch(`/api/projects/${projectId}/steps/${stepId}/status`, { status: toBackendStepStatus(status) });
}

export async function getComments(projectId: string): Promise<Comment[]> {
  const data = await http.get<BackendComment[]>(`/api/projects/${projectId}/comments`);
  return data.map(mapComment);
}

export async function postComment(projectId: string, text: string): Promise<Comment> {
  const data = await http.post<BackendComment>(`/api/projects/${projectId}/comments`, { text });
  return mapComment(data);
}

export async function getActivity(projectId: string): Promise<BackendActivityLog[]> {
  return http.get<BackendActivityLog[]>(`/api/projects/${projectId}/activity`);
}

export interface MagicLink {
  id: string;
  token: string;
  clientEmail?: string;
  expiresAt: string | null;
  isActive: boolean;
  revoked?: boolean;
}

export async function getMagicLinks(projectId: string): Promise<MagicLink[]> {
  return http.get<MagicLink[]>(`/api/projects/${projectId}/magic-links`);
}

export async function createMagicLink(projectId: string): Promise<MagicLink> {
  return http.post<MagicLink>(`/api/projects/${projectId}/magic-links`);
}

export async function revokeMagicLink(projectId: string, linkId: string): Promise<void> {
  await http.delete(`/api/projects/${projectId}/magic-links/${linkId}`);
}

export async function deleteProject(projectId: string): Promise<void> {
  await http.delete(`/api/projects/${projectId}`);
}

export async function sendReminder(projectId: string, magicLinkId: string): Promise<void> {
  await http.post(`/api/projects/${projectId}/magic-links/${magicLinkId}/remind`, {});
}

export async function createProject(data: {
  title: string;
  clientName: string;
  clientEmail: string;
  description?: string;
  dueDate?: string;
  color?: string;
}): Promise<Project> {
  const raw = await http.post<BackendProject>('/api/projects', data);
  return mapProject(raw);
}

export async function createStep(projectId: string, data: { title: string; description?: string; dueDate?: string }): Promise<void> {
  await http.post(`/api/projects/${projectId}/steps`, data);
}

export async function updateStep(projectId: string, stepId: string, data: { title?: string; description?: string }): Promise<void> {
  await http.patch(`/api/projects/${projectId}/steps/${stepId}`, data);
}

export async function addFileRequest(projectId: string, stepId: string, label: string, required = false): Promise<void> {
  await http.post(`/api/projects/${projectId}/steps/${stepId}/file-requests`, { label, required });
}

export async function deleteFileRequest(projectId: string, stepId: string, fileRequestId: string): Promise<void> {
  await http.delete(`/api/projects/${projectId}/steps/${stepId}/file-requests/${fileRequestId}`);
}

export async function deleteStep(projectId: string, stepId: string): Promise<void> {
  await http.delete(`/api/projects/${projectId}/steps/${stepId}`);
}

/** Obtiene una URL firmada de R2 válida 15 minutos para descargar el archivo. */
export async function downloadUpload(projectId: string, uploadId: string): Promise<string> {
  const data = await http.get<{ url: string }>(`/api/projects/${projectId}/uploads/${uploadId}/download`);
  return data.url;
}

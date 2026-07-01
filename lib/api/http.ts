// Las requests van a /api/* (mismo origen) → Next.js proxy → backend.
// Los JWT viajan en httpOnly cookies; el browser los maneja automáticamente.

let isRefreshing = false;
let pendingRefresh: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  if (isRefreshing && pendingRefresh) return pendingRefresh;
  isRefreshing = true;
  pendingRefresh = fetch('/api/auth/refresh', { method: 'POST', credentials: 'same-origin' })
    .then((r) => {
      if (r.ok) return r.json().then((data) => { saveUserInfo(data); return true; });
      return false;
    })
    .catch(() => false)
    .finally(() => { isRefreshing = false; pendingRefresh = null; });
  return pendingRefresh;
}

async function request<T>(path: string, options: RequestInit = {}, isRetry = false): Promise<T> {
  const res = await fetch(path, {
    ...options,
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  });

  if (res.status === 401 && !isRetry) {
    const refreshed = await tryRefresh();
    if (refreshed) return request<T>(path, options, true);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('hs_user');
      window.location.href = '/login';
    }
    throw new Error('Sesión expirada');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string; message?: string }).error
      ?? (err as { message?: string }).message
      ?? `Error ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ── Sesión (solo datos de display, sin tokens) ────────────────────────────────

function saveUserInfo(data: { email: string; fullName: string }) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('hs_user', JSON.stringify({ email: data.email, fullName: data.fullName }));
}

export function saveSession(data: { email: string; fullName: string }) {
  saveUserInfo(data);
}

export async function clearSession() {
  if (typeof window !== 'undefined') {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    localStorage.removeItem('hs_user');
  }
}

export function getUser(): { email: string; fullName: string } | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('hs_user');
  return raw ? JSON.parse(raw) : null;
}

export function isAuthenticated(): boolean {
  return !!getUser();
}

// ── Cliente autenticado ───────────────────────────────────────────────────────

export const http = {
  get:   <T>(path: string)                 => request<T>(path),
  post:  <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST',  body: body != null ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PATCH', body: body != null ? JSON.stringify(body) : undefined }),
  delete:<T>(path: string)                 => request<T>(path, { method: 'DELETE' }),
};

// ── Cliente público (portal cliente sin auth) ─────────────────────────────────

export async function publicGet<T>(path: string): Promise<T> {
  const res = await fetch(path, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' } });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string; message?: string }).error ?? `Error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function publicPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string; message?: string }).error ?? `Error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/** PUT directo a una URL firmada de R2 — sin cookies, sin proxy, el archivo va directo al storage. */
export async function rawPut(url: string, file: File, onProgress?: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    if (onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
      };
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Error al subir a R2: ${xhr.status}`));
    };
    xhr.onerror = () => reject(new Error('Error de red al subir el archivo'));
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    xhr.send(file);
  });
}

export async function publicDelete(path: string): Promise<void> {
  const res = await fetch(path, { method: 'DELETE', credentials: 'same-origin' });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string; message?: string }).error ?? `Error ${res.status}`);
  }
}

import { http, saveSession } from './http';

interface UserInfo {
  email: string;
  fullName: string;
}

export async function login(email: string, password: string): Promise<void> {
  const data = await http.post<UserInfo>('/api/auth/login', { email, password });
  saveSession(data);
}

export async function register(email: string, password: string, fullName: string): Promise<void> {
  const data = await http.post<UserInfo>('/api/auth/register', { email, password, fullName });
  saveSession(data);
}

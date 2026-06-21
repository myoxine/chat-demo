import axios, { AxiosError } from 'axios';
import type {
  AuthResponse,
  LoginRequest,
  MessageHistoryResponse,
  RegisterRequest,
  UserPublic,
} from '@chat-demo/shared-types';
import { API_URL } from './config';
import { clearSession, getToken } from './auth-store';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request.
api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize errors and auto-clear session on 401.
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<{ message?: string | string[] }>) => {
    if (error.response?.status === 401) {
      await clearSession();
    }
    return Promise.reject(new Error(extractMessage(error)));
  },
);

/** Pull a human-readable message out of a NestJS error response. */
export function extractMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as { message?: string | string[] } | undefined;
    if (data?.message) {
      return Array.isArray(data.message) ? data.message.join('\n') : data.message;
    }
    if (error.code === 'ECONNABORTED') return 'Koneksi timeout. Coba lagi.';
    if (!error.response) return 'Tidak dapat terhubung ke server.';
    return error.message;
  }
  return error instanceof Error ? error.message : 'Terjadi kesalahan.';
}

// ---- Endpoints ----

export async function register(body: RegisterRequest): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/register', body);
  return data;
}

export async function login(body: LoginRequest): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', body);
  return data;
}

export async function fetchUsers(): Promise<UserPublic[]> {
  const { data } = await api.get<UserPublic[]>('/users');
  return data;
}

export async function fetchHistory(
  userId: string,
): Promise<MessageHistoryResponse> {
  const { data } = await api.get<MessageHistoryResponse>(`/messages/${userId}`);
  return data;
}

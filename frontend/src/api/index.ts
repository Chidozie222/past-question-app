import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import {
  ApiResponse, AuthResponse, Course, Paper, Question,
  Attempt, AttemptResult, Resource, ProgressSummary, AttemptMode, ResourceType,
} from '../types';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const TOKEN_KEY = 'pq_access_token';
const REFRESH_KEY = 'pq_refresh_token';

// Optional callback invoked when token refresh fails so auth store can reset
let onSessionExpired: (() => void) | null = null;
export const setOnSessionExpired = (cb: () => void) => {
  onSessionExpired = cb;
};

// ─── Secure Token Storage (expo-secure-store on native, localStorage on web) ───
async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  }
  return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const tokenStorage = {
  getAccess: () => getItem(TOKEN_KEY),
  getRefresh: () => getItem(REFRESH_KEY),
  set: async (access: string, refresh: string) => {
    await Promise.all([setItem(TOKEN_KEY, access), setItem(REFRESH_KEY, refresh)]);
  },
  clear: async () => {
    await Promise.all([deleteItem(TOKEN_KEY), deleteItem(REFRESH_KEY)]);
  },
};

// ─── Core fetch with auto-refresh ───────────────────────────
let isRefreshing = false;

async function request<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const access = await tokenStorage.getAccess();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (access) headers['Authorization'] = `Bearer ${access}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401 && retry && !isRefreshing) {
    isRefreshing = true;
    try {
      const refresh = await tokenStorage.getRefresh();
      if (!refresh) throw new Error('No refresh token');

      const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: refresh }),
      });

      if (!refreshRes.ok) {
        await tokenStorage.clear();
        onSessionExpired?.();
        throw new Error('Session expired');
      }

      const { data } = await refreshRes.json() as ApiResponse<{ accessToken: string; refreshToken: string }>;
      await tokenStorage.set(data!.accessToken, data!.refreshToken);
      isRefreshing = false;
      return request<T>(path, options, false);
    } catch {
      isRefreshing = false;
      await tokenStorage.clear();
      onSessionExpired?.();
      throw new Error('Session expired');
    }
  }

  const json = await res.json() as ApiResponse<T>;
  if (!json.success) throw new Error(json.message || 'Request failed');
  return json.data as T;
}

// ─── Auth ────────────────────────────────────────────────────
export const authApi = {
  register: (name: string, email: string, password: string) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    request('/auth/logout', { method: 'POST' }),

  forgotPassword: (email: string) =>
    request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (code: string, newPassword: string) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ code, newPassword }),
    }),
};

// ─── Courses ─────────────────────────────────────────────────
export const coursesApi = {
  getAll: () => request<Course[]>('/courses'),
  getPapers: (courseId: string) => request<Paper[]>(`/courses/${courseId}/papers`),
};

// ─── Attempts ────────────────────────────────────────────────
export const attemptsApi = {
  start: (paperId: string, mode: AttemptMode) =>
    request<{ attemptId: string; endTime?: string }>('/attempts', {
      method: 'POST',
      body: JSON.stringify({ paperId, mode }),
    }),

  getQuestions: (attemptId: string) =>
    request<Question[]>(`/attempts/${attemptId}/questions`),

  checkAnswer: (attemptId: string, questionId: string, answer: string) =>
    request<{ isCorrect?: boolean; correctOption?: string; explanation?: string; modelAnswer?: string; aiFeedback?: string }>(
      `/attempts/${attemptId}/check`,
      { method: 'POST', body: JSON.stringify({ questionId, answer }) },
    ),

  saveAnswer: (attemptId: string, questionId: string, answer: string) =>
    request(`/attempts/${attemptId}/answers`, {
      method: 'POST',
      body: JSON.stringify({ questionId, answer }),
    }),

  submit: (attemptId: string) =>
    request<{ status: string }>(`/attempts/${attemptId}/submit`, { method: 'POST' }),

  getStatus: (attemptId: string) =>
    request<{ status: string }>(`/attempts/${attemptId}`),

  getResult: (attemptId: string) =>
    request<AttemptResult>(`/attempts/${attemptId}/result`),

  getMyAttempts: (courseId?: string, year?: number) => {
    const params = new URLSearchParams();
    if (courseId) params.set('courseId', courseId);
    if (year) params.set('year', String(year));
    return request<Attempt[]>(`/attempts/me?${params.toString()}`);
  },
};

// ─── Progress ────────────────────────────────────────────────
export const progressApi = {
  getSummary: (courseId?: string) => {
    const params = courseId ? `?courseId=${courseId}` : '';
    return request<ProgressSummary>(`/progress/summary${params}`);
  },
};

// ─── Resources ───────────────────────────────────────────────
export const resourcesApi = {
  getAll: (filters?: { courseId?: string; type?: ResourceType; q?: string }) => {
    const params = new URLSearchParams();
    if (filters?.courseId) params.set('courseId', filters.courseId);
    if (filters?.type) params.set('type', filters.type);
    if (filters?.q) params.set('q', filters.q);
    return request<Resource[]>(`/resources?${params.toString()}`);
  },
  getById: (id: string) => request<Resource>(`/resources/${id}`),
};

// ─── Users ───────────────────────────────────────────────────
export const usersApi = {
  getMe: () => request<{ id: string; name: string; email: string; role: string }>('/users/me'),
  changePassword: (currentPassword: string, newPassword: string) =>
    request('/users/me/password', {
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};

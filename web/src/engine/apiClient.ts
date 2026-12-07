import type { BotRival, UserAccount, UserProgressSnapshot } from '../types/models';
import { sanitizeSnapshot } from './storage';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function isCloudConfigured(): boolean {
  return API_BASE.length > 0;
}

export interface AuthResponse {
  token: string;
  user: UserAccount;
  progress: UserProgressSnapshot;
}

async function apiJson<T>(
  path: string,
  options: { method?: string; token?: string | null; body?: unknown } = {}
): Promise<T> {
  if (!API_BASE) {
    throw new Error('Cloud server URL is not configured in this build.');
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Server error (${res.status})`);
  }
  return data;
}

export async function registerAccount(payload: {
  username: string;
  password: string;
  displayName: string;
  gradeLevel: string;
  schoolId: string;
  activeCourseId: string;
  dailyGoalMinutes: number;
  initialProgress?: UserProgressSnapshot;
}): Promise<AuthResponse> {
  const res = await apiJson<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: payload,
  });
  return {
    token: res.token,
    user: res.user,
    progress: sanitizeSnapshot({
      ...res.progress,
      accountUsername: res.user.username,
      displayName: res.user.displayName,
      gradeLevelLabel: res.user.gradeLevel,
      schoolId: undefined,
      selectedSchoolId: res.user.schoolId,
      activeCourseId: res.user.activeCourseId,
      dailyGoalMinutes: res.user.dailyGoalMinutes,
      hasCompletedOnboarding: true,
    } as Partial<UserProgressSnapshot>),
  };
}

export async function loginAccount(username: string, password: string): Promise<AuthResponse> {
  const res = await apiJson<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: { username, password },
  });
  return {
    token: res.token,
    user: res.user,
    progress: sanitizeSnapshot({
      ...res.progress,
      accountUsername: res.user.username,
      displayName: res.user.displayName,
      gradeLevelLabel: res.user.gradeLevel,
      selectedSchoolId: res.user.schoolId,
      activeCourseId: res.user.activeCourseId,
      dailyGoalMinutes: res.user.dailyGoalMinutes,
      hasCompletedOnboarding: true,
    }),
  };
}

export async function fetchMe(token: string): Promise<{
  user: UserAccount;
  progress: UserProgressSnapshot;
}> {
  const res = await apiJson<{ user: UserAccount; progress: UserProgressSnapshot }>('/api/auth/me', {
    token,
  });
  return {
    user: res.user,
    progress: sanitizeSnapshot({
      ...res.progress,
      accountUsername: res.user.username,
      displayName: res.user.displayName,
      gradeLevelLabel: res.user.gradeLevel,
      selectedSchoolId: res.user.schoolId,
      activeCourseId: res.user.activeCourseId,
      dailyGoalMinutes: res.user.dailyGoalMinutes,
      hasCompletedOnboarding: true,
    }),
  };
}

export async function pushProgressToCloud(
  token: string,
  progress: UserProgressSnapshot
): Promise<{ user: UserAccount; progress: UserProgressSnapshot }> {
  // Strip large drawing bitmaps for compact payload while preserving everything else
  const compactProgress: UserProgressSnapshot = {
    ...progress,
    savedDrawings: progress.savedDrawings.slice(0, 4),
  };

  const res = await apiJson<{ user: UserAccount; progress: UserProgressSnapshot }>(
    '/api/progress',
    {
      method: 'PUT',
      token,
      body: {
        progress: compactProgress,
        profile: {
          displayName: progress.displayName,
          gradeLevel: progress.gradeLevelLabel,
          schoolId: progress.selectedSchoolId,
          activeCourseId: progress.activeCourseId,
          dailyGoalMinutes: progress.dailyGoalMinutes,
        },
      },
    }
  );

  return {
    user: res.user,
    progress: sanitizeSnapshot({
      ...res.progress,
      savedDrawings: progress.savedDrawings,
      accountUsername: res.user.username,
      hasCompletedOnboarding: true,
    }),
  };
}

export async function fetchCloudLeaderboard(token: string): Promise<BotRival[]> {
  const res = await apiJson<{ entries: BotRival[] }>('/api/leaderboard', { token });
  return Array.isArray(res.entries) ? res.entries : [];
}

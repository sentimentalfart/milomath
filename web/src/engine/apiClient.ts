import type {
  AdminInviteItem,
  AdminInvitesOverview,
  ArcadeGameId,
  ArcadeOverview,
  BotRival,
  ChatGroupItem,
  ChatMessageItem,
  FriendsOverview,
  GameLeaderboardEntry,
  UserAccount,
  UserProgressSnapshot,
  UserSearchResult,
} from '../types/models';
import { sanitizeSnapshot } from './storage';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function isCloudConfigured(): boolean {
  return API_BASE.length > 0;
}

export function getWebSocketUrl(): string | null {
  if (!API_BASE) return null;
  const wsBase = API_BASE.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');
  return `${wsBase}/ws`;
}

export interface AuthResponse {
  token: string;
  user: UserAccount;
  progress: UserProgressSnapshot;
}

export class ApiError extends Error {
  status: number;
  isNetworkError: boolean;

  constructor(message: string, status: number, isNetworkError = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

export async function checkCloudHealth(timeoutMs = 5000): Promise<boolean> {
  if (!API_BASE) return false;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer =
    controller && typeof window !== 'undefined'
      ? window.setTimeout(() => controller.abort(), timeoutMs)
      : null;
  try {
    const res = await fetch(`${API_BASE}/api/health`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller?.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    if (timer !== null && typeof window !== 'undefined') window.clearTimeout(timer);
  }
}

async function apiJson<T>(
  path: string,
  options: { method?: string; token?: string | null; body?: unknown; timeoutMs?: number } = {}
): Promise<T> {
  if (!API_BASE) {
    throw new ApiError('Cloud server URL is not configured in this build.', 0, true);
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const timeoutMs = options.timeoutMs ?? 10_000;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer =
    controller && typeof window !== 'undefined'
      ? window.setTimeout(() => controller.abort(), timeoutMs)
      : null;

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: options.method || 'GET',
      headers,
      cache: 'no-store',
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller?.signal,
    });

    const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
    if (!res.ok) {
      throw new ApiError(data.error || `Server error (${res.status})`, res.status, false);
    }
    return data;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const isAbort = err instanceof Error && err.name === 'AbortError';
    throw new ApiError(
      isAbort
        ? 'Cloud server timed out. Check WiFi or cellular connection.'
        : 'Cannot reach cloud server on this network.',
      0,
      true
    );
  } finally {
    if (timer !== null && typeof window !== 'undefined') window.clearTimeout(timer);
  }
}

export async function registerAccount(payload: {
  username: string;
  password: string;
  inviteCode: string;
  displayName: string;
  gradeLevel: string;
  schoolId: string;
  activeCourseId: string;
  dailyGoalMinutes: number;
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

export async function fetchCloudLeaderboard(
  token: string,
  scope: 'global' | 'friends' = 'global'
): Promise<{ totalPlayers: number; entries: BotRival[] }> {
  const res = await apiJson<{ totalPlayers?: number; entries: BotRival[] }>(
    `/api/leaderboard?scope=${scope}`,
    { token }
  );
  const entries = Array.isArray(res.entries) ? res.entries : [];
  return {
    totalPlayers: typeof res.totalPlayers === 'number' ? res.totalPlayers : entries.length,
    entries,
  };
}

export async function fetchFriendsOverview(token: string): Promise<FriendsOverview> {
  return apiJson<FriendsOverview>('/api/friends', { token });
}

export async function searchUsers(token: string, query: string): Promise<UserSearchResult[]> {
  if (!query.trim()) return [];
  const res = await apiJson<{ results: UserSearchResult[] }>(
    `/api/friends/search?q=${encodeURIComponent(query.trim())}`,
    { token }
  );
  return Array.isArray(res.results) ? res.results : [];
}

export async function sendFriendRequest(
  token: string,
  username: string
): Promise<{ status: string; message: string }> {
  return apiJson('/api/friends/request', {
    method: 'POST',
    token,
    body: { username },
  });
}

export async function respondFriendRequest(
  token: string,
  requestId: number,
  action: 'accept' | 'decline'
): Promise<{ ok: boolean; status: string }> {
  return apiJson('/api/friends/respond', {
    method: 'POST',
    token,
    body: { requestId, action },
  });
}

export async function removeFriend(token: string, friendUserId: number): Promise<void> {
  await apiJson(`/api/friends/${friendUserId}`, {
    method: 'DELETE',
    token,
  });
}

export async function purchaseShopItem(
  token: string,
  itemId: string
): Promise<UserProgressSnapshot> {
  const res = await apiJson<{ progress: UserProgressSnapshot }>('/api/shop/purchase', {
    method: 'POST',
    token,
    body: { itemId },
  });
  return sanitizeSnapshot(res.progress);
}

export async function equipShopItem(
  token: string,
  category: 'theme' | 'character' | 'fish',
  itemId: string
): Promise<UserProgressSnapshot> {
  const res = await apiJson<{ progress: UserProgressSnapshot }>('/api/shop/equip', {
    method: 'POST',
    token,
    body: { category, itemId },
  });
  return sanitizeSnapshot(res.progress);
}

export async function fetchArcadeOverview(token: string): Promise<ArcadeOverview> {
  return apiJson<ArcadeOverview>('/api/arcade/overview', { token });
}

export async function submitArcadeScore(
  token: string,
  payload: {
    gameId: ArcadeGameId;
    score: number;
    revivesCompleted: number;
    earnedXp: number;
    earnedGems: number;
  }
): Promise<{ bestScore: number; progress: UserProgressSnapshot }> {
  const res = await apiJson<{ bestScore: number; progress: UserProgressSnapshot }>(
    '/api/arcade/score',
    {
      method: 'POST',
      token,
      body: payload,
    }
  );
  return {
    bestScore: res.bestScore,
    progress: sanitizeSnapshot(res.progress),
  };
}

export async function spendArcadeGems(
  token: string,
  amount: number,
  reason: string
): Promise<UserProgressSnapshot> {
  const res = await apiJson<{ progress: UserProgressSnapshot }>('/api/arcade/spend-gems', {
    method: 'POST',
    token,
    body: { amount, reason },
  });
  return sanitizeSnapshot(res.progress);
}

export async function fetchGameLeaderboard(
  token: string,
  gameId: ArcadeGameId
): Promise<GameLeaderboardEntry[]> {
  const res = await apiJson<{ entries: GameLeaderboardEntry[] }>(
    `/api/arcade/leaderboard/${gameId}`,
    { token }
  );
  return Array.isArray(res.entries) ? res.entries : [];
}

export async function fetchChatGroups(token: string): Promise<ChatGroupItem[]> {
  const res = await apiJson<{ groups: ChatGroupItem[] }>('/api/chat/groups', { token });
  return Array.isArray(res.groups) ? res.groups : [];
}

export async function createChatGroup(
  token: string,
  payload: { name: string; memberUserIds: number[] }
): Promise<ChatGroupItem> {
  const res = await apiJson<{ group: ChatGroupItem }>('/api/chat/groups', {
    method: 'POST',
    token,
    body: payload,
  });
  return res.group;
}

export async function addChatGroupMember(
  token: string,
  groupId: number,
  friendUserId: number
): Promise<ChatGroupItem> {
  const res = await apiJson<{ group: ChatGroupItem }>(`/api/chat/groups/${groupId}/members`, {
    method: 'POST',
    token,
    body: { friendUserId },
  });
  return res.group;
}

export async function leaveChatGroup(token: string, groupId: number): Promise<void> {
  await apiJson(`/api/chat/groups/${groupId}/leave`, {
    method: 'DELETE',
    token,
  });
}

export async function fetchChatMessages(
  token: string,
  opts:
    | { channel: 'lounge' }
    | { channel: 'friends' }
    | { channel: 'dm'; friendUserId: number }
    | { channel: 'group'; groupId: number }
): Promise<{ messages: ChatMessageItem[]; serverNow: number }> {
  const qs =
    opts.channel === 'dm'
      ? `channel=dm&friendUserId=${opts.friendUserId}`
      : opts.channel === 'group'
        ? `channel=group&groupId=${opts.groupId}`
        : opts.channel === 'friends'
          ? 'channel=friends'
          : 'channel=lounge';
  const res = await apiJson<{ messages: ChatMessageItem[]; serverNow?: number }>(
    `/api/chat/messages?${qs}`,
    { token }
  );
  return {
    messages: Array.isArray(res.messages) ? res.messages : [],
    serverNow: typeof res.serverNow === 'number' ? res.serverNow : Date.now(),
  };
}

export async function sendChatMessageRest(
  token: string,
  payload: {
    channel: 'lounge' | 'friends' | 'dm' | 'group';
    friendUserId?: number;
    groupId?: number;
    text: string;
  }
): Promise<{ message: ChatMessageItem; serverNow: number }> {
  const res = await apiJson<{ message: ChatMessageItem; serverNow?: number }>('/api/chat/send', {
    method: 'POST',
    token,
    body: payload,
  });
  return {
    message: res.message,
    serverNow: typeof res.serverNow === 'number' ? res.serverNow : Date.now(),
  };
}

export async function fetchAdminInvites(token: string): Promise<AdminInvitesOverview> {
  return apiJson<AdminInvitesOverview>('/api/admin/invites', { token });
}

export async function createAdminInvite(
  token: string,
  payload: { note?: string; maxUses?: number; expiresInHours?: number }
): Promise<{ code: string; invite: AdminInviteItem }> {
  return apiJson<{ code: string; invite: AdminInviteItem }>('/api/admin/invites', {
    method: 'POST',
    token,
    body: payload,
  });
}

export async function revokeAdminInvite(token: string, inviteId: number): Promise<void> {
  await apiJson(`/api/admin/invites/${inviteId}`, {
    method: 'DELETE',
    token,
  });
}

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  Clock,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { CHARACTER_FRAMES } from './MiloAvatar';
import {
  addChatGroupMember,
  createChatGroup,
  fetchChatGroups,
  fetchChatMessages,
  leaveChatGroup,
  sendChatMessageRest,
} from '../engine/apiClient';
import type { MiloRealtimeClient, WsConnectionStatus } from '../engine/realtimeClient';
import type { ChatGroupItem, ChatMessageItem, FriendProfile } from '../types/models';

const QUICK_CHEERS = [
  'GG! Great match!',
  'Good luck on your streak!',
  'Who wants to play Puffer Party?',
  'Check out Deep Reef Daily Dive!',
  'Nice solve!',
];

const CHAT_TTL_MS = 60 * 60 * 1000;

export type ChatTarget =
  | { kind: 'friends' }
  | { kind: 'lounge' }
  | { kind: 'group'; groupId: number }
  | { kind: 'dm'; friendUserId: number };

const FRIENDS_LOCK_KEY = 'milomath_chat_friends_only_lock_v1';
const FRIEND_ALERTS_KEY = 'milomath_friend_alerts_v1';

function channelKeyForTarget(target: ChatTarget, currentUserId: number): string {
  if (target.kind === 'friends') return 'friends_feed';
  if (target.kind === 'lounge') return 'lounge';
  if (target.kind === 'group') return `group_${target.groupId}`;
  const low = Math.min(currentUserId, target.friendUserId);
  const high = Math.max(currentUserId, target.friendUserId);
  return `dm_${low}_${high}`;
}

function formatAgeAndExpiry(createdAt: number, expiresAt: number | undefined, nowMs: number) {
  const ageMin = Math.max(0, Math.floor((nowMs - createdAt) / 60_000));
  const ageLabel = ageMin === 0 ? 'Just now' : `${ageMin}m ago`;
  const exp = expiresAt ?? createdAt + CHAT_TTL_MS;
  const remMin = Math.max(1, Math.ceil((exp - nowMs) / 60_000));
  return `${ageLabel} • ${remMin}m left`;
}

export function FriendlyChat({
  authToken,
  currentUserId,
  friends,
  realtime,
  initialTarget = null,
  onConsumeInitialTarget,
}: {
  authToken: string | null;
  currentUserId: number;
  friends: FriendProfile[];
  realtime: MiloRealtimeClient;
  initialTarget?: ChatTarget | null;
  onConsumeInitialTarget?: () => void;
}) {
  const [alertsEnabled, setAlertsEnabled] = useState<boolean>(() => {
    try {
      return typeof localStorage === 'undefined' || localStorage.getItem(FRIEND_ALERTS_KEY) !== '0';
    } catch {
      return true;
    }
  });
  const [browserPerm, setBrowserPerm] = useState<string>(() => {
    if (typeof window === 'undefined' || typeof Notification === 'undefined') return 'unsupported';
    return Notification.permission;
  });
  const [friendsOnlyLock, setFriendsOnlyLock] = useState<boolean>(() => {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem(FRIENDS_LOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [target, setTarget] = useState<ChatTarget>(() => {
    try {
      if (typeof localStorage !== 'undefined' && localStorage.getItem(FRIENDS_LOCK_KEY) === '1') {
        return { kind: 'friends' };
      }
    } catch {
      // ignore
    }
    return { kind: 'friends' };
  });
  const [groups, setGroups] = useState<ChatGroupItem[]>([]);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [draft, setDraft] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [wsStatus, setWsStatus] = useState<WsConnectionStatus>(() => realtime.getStatus());
  const [nowMs, setNowMs] = useState(() => Date.now());
  const serverClockOffsetRef = useRef(0);

  const syncClockAndGetNow = (serverNow?: number): number => {
    if (typeof serverNow === 'number' && Number.isFinite(serverNow)) {
      serverClockOffsetRef.current = serverNow - Date.now();
    }
    return Date.now() + serverClockOffsetRef.current;
  };

  // New private group creator modal state
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedFriendIds, setSelectedFriendIds] = useState<number[]>([]);
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [addMemberFriendId, setAddMemberFriendId] = useState<number | ''>('');

  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return realtime.subscribeStatus((next) => setWsStatus(next));
  }, [realtime]);

  useEffect(() => {
    if (!initialTarget) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setTarget(initialTarget);
      setStatusError(null);
      onConsumeInitialTarget?.();
    });
    return () => {
      cancelled = true;
    };
  }, [initialTarget, onConsumeInitialTarget]);

  // Prune messages past 1-hour TTL using server-synchronized clock offset
  useEffect(() => {
    const t = setInterval(() => {
      const now = Date.now() + serverClockOffsetRef.current;
      setNowMs(now);
      setMessages((prev) => prev.filter((m) => (m.expiresAt ?? m.createdAt + CHAT_TTL_MS) > now));
    }, 30_000);
    return () => clearInterval(t);
  }, []);

  const activeChannelKey = useMemo(
    () => channelKeyForTarget(target, currentUserId),
    [target, currentUserId]
  );

  const selectedGroup = useMemo(
    () => (target.kind === 'group' ? (groups.find((g) => g.id === target.groupId) ?? null) : null),
    [groups, target]
  );

  const selectedFriend = useMemo(
    () =>
      target.kind === 'dm' ? (friends.find((f) => f.userId === target.friendUserId) ?? null) : null,
    [friends, target]
  );

  // Load user's private groups
  useEffect(() => {
    if (!authToken) return;
    let cancelled = false;
    fetchChatGroups(authToken)
      .then((list) => {
        if (!cancelled) setGroups(list);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authToken]);

  // Load 1-hour volatile RAM buffer when switching channel
  useEffect(() => {
    if (!authToken) return;
    let cancelled = false;
    Promise.resolve()
      .then(() => {
        if (!cancelled) setLoading(true);
        if (target.kind === 'friends') {
          return fetchChatMessages(authToken, { channel: 'friends' });
        }
        if (target.kind === 'lounge') {
          return fetchChatMessages(authToken, { channel: 'lounge' });
        }
        if (target.kind === 'group') {
          return fetchChatMessages(authToken, { channel: 'group', groupId: target.groupId });
        }
        return fetchChatMessages(authToken, { channel: 'dm', friendUserId: target.friendUserId });
      })
      .then(({ messages: rows, serverNow }) => {
        if (cancelled) return;
        const now = syncClockAndGetNow(serverNow);
        setNowMs(now);
        setMessages(rows.filter((m) => (m.expiresAt ?? m.createdAt + CHAT_TTL_MS) > now));
        setStatusError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setMessages([]);
        setStatusError(err instanceof Error ? err.message : 'Unable to load chat messages.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authToken, target]);

  // Fallback HTTP polling every 4s when WebSocket is blocked (e.g., strict school WiFi)
  useEffect(() => {
    if (!authToken || wsStatus === 'connected') return;
    const poll = window.setInterval(() => {
      const req =
        target.kind === 'friends'
          ? fetchChatMessages(authToken, { channel: 'friends' })
          : target.kind === 'lounge'
            ? fetchChatMessages(authToken, { channel: 'lounge' })
            : target.kind === 'group'
              ? fetchChatMessages(authToken, { channel: 'group', groupId: target.groupId })
              : fetchChatMessages(authToken, {
                  channel: 'dm',
                  friendUserId: target.friendUserId,
                });
      req
        .then(({ messages: rows, serverNow }) => {
          const now = syncClockAndGetNow(serverNow);
          setNowMs(now);
          setMessages(rows.filter((m) => (m.expiresAt ?? m.createdAt + CHAT_TTL_MS) > now));
        })
        .catch(() => {});
    }, 4000);
    return () => window.clearInterval(poll);
  }, [authToken, wsStatus, target]);

  useEffect(() => {
    const unsub = realtime.subscribe((ev) => {
      if (ev.type === 'chat:message' && ev.message) {
        const msg = ev.message as ChatMessageItem;
        const srvNow =
          typeof ev.serverNow === 'number' && Number.isFinite(ev.serverNow)
            ? ev.serverNow
            : msg.createdAt;
        const now = syncClockAndGetNow(srvNow);
        if (msg.channelKey === activeChannelKey) {
          setNowMs(now);
          setMessages((prev) => {
            if (prev.some((m) => String(m.id) === String(msg.id))) return prev;
            return [...prev, msg].slice(-80);
          });
        }
      } else if (ev.type === 'chat:blocked') {
        const reason =
          typeof ev.reason === 'string'
            ? ev.reason
            : 'Message blocked by MiloMath Friendly Filter.';
        setStatusError(reason);
      }
    });
    return unsub;
  }, [realtime, activeChannelKey]);

  const visibleMessages = useMemo(
    () => messages.filter((m) => (m.expiresAt ?? m.createdAt + CHAT_TTL_MS) > nowMs),
    [messages, nowMs]
  );

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [visibleMessages.length, activeChannelKey]);

  const switchTarget = (next: ChatTarget) => {
    setTarget(next);
    setStatusError(null);
    setAddMemberFriendId('');
  };

  const sendText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || !authToken || sending) return;
    setStatusError(null);
    setSending(true);
    try {
      const { message: msg, serverNow } = await sendChatMessageRest(
        authToken,
        target.kind === 'dm'
          ? { channel: 'dm', friendUserId: target.friendUserId, text: trimmed }
          : target.kind === 'group'
            ? { channel: 'group', groupId: target.groupId, text: trimmed }
            : target.kind === 'friends'
              ? { channel: 'friends', text: trimmed }
              : { channel: 'lounge', text: trimmed }
      );
      const now = syncClockAndGetNow(serverNow);
      setNowMs(now);
      setMessages((prev) => {
        if (prev.some((m) => String(m.id) === String(msg.id))) return prev;
        return [...prev, msg].slice(-80);
      });
      setDraft('');
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || creatingGroup || newGroupName.trim().length < 2) return;
    setCreatingGroup(true);
    setStatusError(null);
    try {
      const grp = await createChatGroup(authToken, {
        name: newGroupName.trim(),
        memberUserIds: selectedFriendIds,
      });
      setGroups((prev) => [grp, ...prev.filter((g) => g.id !== grp.id)]);
      setNewGroupName('');
      setSelectedFriendIds([]);
      setShowNewGroup(false);
      switchTarget({ kind: 'group', groupId: grp.id });
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Could not create private group.');
    } finally {
      setCreatingGroup(false);
    }
  };

  const handleAddMemberToGroup = async () => {
    if (!authToken || !selectedGroup || !addMemberFriendId) return;
    try {
      const updated = await addChatGroupMember(
        authToken,
        selectedGroup.id,
        Number(addMemberFriendId)
      );
      setGroups((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
      setAddMemberFriendId('');
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Unable to add friend to group.');
    }
  };

  const handleLeaveGroup = async (groupId: number) => {
    if (!authToken) return;
    try {
      await leaveChatGroup(authToken, groupId);
      setGroups((prev) => prev.filter((g) => g.id !== groupId));
      if (target.kind === 'group' && target.groupId === groupId) {
        switchTarget({ kind: 'lounge' });
      }
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Unable to leave group.');
    }
  };

  const invitableFriendsForSelectedGroup = useMemo(() => {
    if (!selectedGroup) return [];
    const existingIds = new Set(selectedGroup.members.map((m) => m.userId));
    return friends.filter((f) => !existingIds.has(f.userId));
  }, [selectedGroup, friends]);

  if (!authToken) {
    return (
      <div className="milo-card rounded-3xl p-5">
        <div className="flex items-center gap-2 text-sm font-black">
          <MessageCircle className="h-4 w-4 text-sky-400" />
          Friendly Study Chat
        </div>
        <p className="mt-2 text-xs text-[var(--milo-text-muted)]">
          Sign in with an invited MiloMath account to chat in the Study Lounge, Private Groups, and
          friend DMs.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-[var(--milo-border)] bg-[var(--milo-surface)]">
      {/* Header + Safe Filter + 1-Hour Expiry Notice */}
      <div className="border-b border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <MessageCircle className="h-4 w-4 text-sky-400" />
            <h3 className="text-sm font-black">Friendly Chat</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
              <ShieldCheck className="h-3 w-3" /> Safe Filter On
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300">
              <Clock className="h-3 w-3" /> Auto-Deletes in 1h • No DB Storage
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                if (!alertsEnabled) {
                  setAlertsEnabled(true);
                  try {
                    localStorage.setItem(FRIEND_ALERTS_KEY, '1');
                  } catch {
                    // ignore
                  }
                  if (
                    typeof window !== 'undefined' &&
                    typeof Notification !== 'undefined' &&
                    Notification.permission === 'default'
                  ) {
                    try {
                      const perm = await Notification.requestPermission();
                      setBrowserPerm(perm);
                    } catch {
                      // ignore
                    }
                  }
                } else if (
                  typeof window !== 'undefined' &&
                  typeof Notification !== 'undefined' &&
                  Notification.permission === 'default'
                ) {
                  try {
                    const perm = await Notification.requestPermission();
                    setBrowserPerm(perm);
                  } catch {
                    // ignore
                  }
                } else {
                  setAlertsEnabled(false);
                  try {
                    localStorage.setItem(FRIEND_ALERTS_KEY, '0');
                  } catch {
                    // ignore
                  }
                }
              }}
              title="Sound + popup notifications whenever a friend texts you"
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold transition ${
                alertsEnabled
                  ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                  : 'border-[var(--milo-border)] bg-[var(--milo-surface)] text-[var(--milo-text-muted)]'
              }`}
            >
              {alertsEnabled ? <Bell className="h-3 w-3" /> : <BellOff className="h-3 w-3" />}
              {!alertsEnabled
                ? 'Alerts Off'
                : browserPerm === 'granted'
                  ? 'OS + Sound Alerts ON'
                  : 'Enable Popup Alerts'}
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !friendsOnlyLock;
                setFriendsOnlyLock(next);
                try {
                  localStorage.setItem(FRIENDS_LOCK_KEY, next ? '1' : '0');
                } catch {
                  // ignore
                }
                if (next && target.kind === 'lounge') {
                  switchTarget({ kind: 'friends' });
                }
              }}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold transition ${
                friendsOnlyLock
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-[var(--milo-border)] bg-[var(--milo-surface)] text-[var(--milo-text-muted)]'
              }`}
            >
              <Lock className="h-3 w-3" />
              {friendsOnlyLock ? 'Friends-Only Lock ON' : 'Friends-Only Lock OFF'}
            </button>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--milo-text-muted)]">
              {wsStatus === 'connected' ? (
                <>
                  <Wifi className="h-3.5 w-3.5 text-emerald-400" /> Live
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-amber-400" /> Syncing
                </>
              )}
            </span>
          </div>
        </div>
        <p className="mt-1 text-[11px] text-[var(--milo-text-muted)]">
          Messages automatically disappear after 1 hour and are never saved to disk. Profanity,
          bullying, personal info, and links are blocked.
        </p>
      </div>

      {/* New Private Group Form */}
      {showNewGroup && (
        <form
          onSubmit={handleCreateGroup}
          className="space-y-3 border-b border-[var(--milo-border)] bg-[#2563EB]/10 p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-sky-300 uppercase">
              Create Private Friend Group
            </span>
            <button
              type="button"
              onClick={() => setShowNewGroup(false)}
              className="rounded-lg p-1 text-[var(--milo-text-muted)] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <input
            type="text"
            minLength={2}
            maxLength={32}
            required
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            placeholder="Group name (e.g. Period 3 Math Squad)"
            className="w-full rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-xs font-bold outline-none focus:border-blue-500"
          />
          {friends.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {friends.map((fr) => {
                const checked = selectedFriendIds.includes(fr.userId);
                return (
                  <button
                    key={fr.userId}
                    type="button"
                    onClick={() =>
                      setSelectedFriendIds((curr) =>
                        curr.includes(fr.userId)
                          ? curr.filter((id) => id !== fr.userId)
                          : [...curr, fr.userId]
                      )
                    }
                    className={`rounded-full border px-3 py-1 text-[11px] font-bold ${
                      checked
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : 'border-[var(--milo-border)] bg-[var(--milo-surface)] text-[var(--milo-text-muted)]'
                    }`}
                  >
                    {checked ? '✓ ' : '+ '}
                    {fr.displayName} (@{fr.username})
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-[11px] text-[var(--milo-text-muted)]">
              Add friends first to invite them, or create a group now and add friends later.
            </div>
          )}
          <button
            type="submit"
            disabled={creatingGroup || newGroupName.trim().length < 2}
            className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-2 text-xs font-black text-white disabled:opacity-45"
          >
            <Plus className="h-3.5 w-3.5" />
            {creatingGroup ? 'Creating…' : 'Create Private Group'}
          </button>
        </form>
      )}

      {/* Responsive Split: Channels Sidebar + Thread */}
      <div className="grid min-h-[420px] lg:grid-cols-[235px_minmax(0,1fr)]">
        {/* Channels Sidebar */}
        <div className="flex gap-2 overflow-x-auto border-b border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]/60 p-2.5 lg:flex-col lg:border-r lg:border-b-0">
          {/* Friends-Only Feed (Strict Accepted Friends Only) */}
          <button
            type="button"
            onClick={() => switchTarget({ kind: 'friends' })}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
              target.kind === 'friends'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-[var(--milo-surface)] text-[var(--milo-text-muted)] hover:text-white'
            }`}
          >
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Friends-Only Chat</span>
          </button>

          {/* Public Study Lounge (hidden when Friends-Only Lock is ON) */}
          {!friendsOnlyLock && (
            <button
              type="button"
              onClick={() => switchTarget({ kind: 'lounge' })}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                target.kind === 'lounge'
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'bg-[var(--milo-surface)] text-[var(--milo-text-muted)] hover:text-white'
              }`}
            >
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Study Lounge</span>
            </button>
          )}

          {/* Private Groups Section */}
          <div className="flex shrink-0 items-center gap-1.5 lg:mt-2 lg:w-full lg:justify-between lg:px-1">
            <span className="hidden text-[10px] font-extrabold text-[var(--milo-text-muted)] uppercase lg:inline">
              Private Groups ({groups.length})
            </span>
            <button
              type="button"
              onClick={() => setShowNewGroup((s) => !s)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-500/15 px-2 py-1 text-[10px] font-extrabold text-sky-300 hover:bg-sky-500/25"
            >
              <Plus className="h-3 w-3" /> New Group
            </button>
          </div>

          {groups.map((grp) => {
            const active = target.kind === 'group' && target.groupId === grp.id;
            return (
              <button
                key={`g_${grp.id}`}
                type="button"
                onClick={() => switchTarget({ kind: 'group', groupId: grp.id })}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'bg-[var(--milo-surface)] text-[var(--milo-text-muted)] hover:text-white'
                }`}
              >
                <Lock className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span className="max-w-[125px] truncate">{grp.name}</span>
                <span className="ml-auto rounded-full bg-black/25 px-1.5 py-0.5 text-[10px]">
                  {grp.members.length}
                </span>
              </button>
            );
          })}

          {/* Friend Direct Messages */}
          {friends.length > 0 && (
            <div className="hidden text-[10px] font-extrabold text-[var(--milo-text-muted)] uppercase lg:mt-2 lg:block lg:px-1">
              Direct Messages ({friends.length})
            </div>
          )}

          {friends.map((friend) => {
            const active = target.kind === 'dm' && target.friendUserId === friend.userId;
            return (
              <button
                key={`dm_${friend.userId}`}
                type="button"
                onClick={() => switchTarget({ kind: 'dm', friendUserId: friend.userId })}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'bg-[var(--milo-surface)] text-[var(--milo-text-muted)] hover:text-white'
                }`}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    friend.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                  }`}
                />
                <span className="max-w-[120px] truncate">{friend.displayName}</span>
                <Lock className="ml-auto h-3 w-3 shrink-0 opacity-65" />
              </button>
            );
          })}
        </div>

        {/* Message Feed + Composer */}
        <div className="flex min-w-0 flex-col">
          {/* Active Room Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--milo-border)] px-4 py-2.5 text-xs font-bold">
            <div>
              {selectedGroup ? (
                <div>
                  <span className="font-black">🔒 {selectedGroup.name}</span>
                  <div className="mt-0.5 text-[10px] font-semibold text-[var(--milo-text-muted)]">
                    Members: {selectedGroup.members.map((m) => m.displayName).join(', ')}
                  </div>
                </div>
              ) : selectedFriend ? (
                <span>
                  🔒 Direct Message with {selectedFriend.displayName} (@{selectedFriend.username})
                </span>
              ) : target.kind === 'friends' ? (
                <span>
                  🔒 Friends-Only Chat (Visible ONLY to Your {friends.length} Accepted Friend
                  {friends.length === 1 ? '' : 's'} • 1h Expiry)
                </span>
              ) : (
                <span>Friendly Study Lounge (All Learners • 1h Expiry)</span>
              )}
            </div>

            {selectedGroup && (
              <div className="flex flex-wrap items-center gap-1.5">
                {selectedGroup.createdBy === currentUserId &&
                  invitableFriendsForSelectedGroup.length > 0 && (
                    <>
                      <select
                        value={addMemberFriendId}
                        onChange={(e) =>
                          setAddMemberFriendId(e.target.value ? Number(e.target.value) : '')
                        }
                        className="rounded-lg border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-2 py-1 text-[11px] font-bold"
                      >
                        <option value="">Add friend…</option>
                        {invitableFriendsForSelectedGroup.map((fr) => (
                          <option key={fr.userId} value={fr.userId}>
                            {fr.displayName} (@{fr.username})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={!addMemberFriendId}
                        onClick={() => void handleAddMemberToGroup()}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-extrabold text-white disabled:opacity-45"
                      >
                        <UserPlus className="h-3 w-3" /> Add
                      </button>
                    </>
                  )}
                <button
                  type="button"
                  onClick={() => void handleLeaveGroup(selectedGroup.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-extrabold text-rose-300 hover:bg-rose-500/25"
                >
                  <LogOut className="h-3 w-3" /> Leave
                </button>
              </div>
            )}
          </div>

          <div className="max-h-[310px] flex-1 space-y-2.5 overflow-y-auto p-3.5">
            {loading && visibleMessages.length === 0 ? (
              <div className="py-10 text-center text-xs text-[var(--milo-text-muted)]">
                Loading messages from the past hour…
              </div>
            ) : visibleMessages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--milo-border)] p-6 text-center text-xs text-[var(--milo-text-muted)]">
                No active messages from the last hour! Say hello to get things started.
              </div>
            ) : (
              visibleMessages.map((msg) => {
                const isMine = msg.senderId === currentUserId;
                const charInfo = CHARACTER_FRAMES[msg.senderChar] ?? CHARACTER_FRAMES.milo_classic;
                return (
                  <div
                    key={String(msg.id)}
                    className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isMine && (
                      <div
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--milo-surface-elevated)] text-xs font-black"
                        title={`From ${msg.senderName} (@${msg.senderUsername})`}
                      >
                        {charInfo?.badge || '🦊'}
                      </div>
                    )}
                    <div
                      className={`max-w-[84%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                        isMine
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] text-[var(--milo-text-primary)]'
                      }`}
                    >
                      <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="font-black">
                          {msg.senderName || `@${msg.senderUsername}`}
                        </span>
                        <span className="font-semibold opacity-75">@{msg.senderUsername}</span>
                        {isMine && (
                          <span className="rounded bg-white/20 px-1.5 py-0.2 font-extrabold">
                            You
                          </span>
                        )}
                        <span className="ml-auto font-semibold opacity-70">
                          {formatAgeAndExpiry(msg.createdAt, msg.expiresAt, nowMs)}
                        </span>
                      </div>
                      <div className="break-words">{msg.body}</div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={listEndRef} />
          </div>

          {/* Quick Positive Cheers */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]/40 px-3 py-2">
            {QUICK_CHEERS.map((cheer) => (
              <button
                key={cheer}
                type="button"
                onClick={() => void sendText(cheer)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--milo-border)] bg-[var(--milo-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--milo-text-muted)] hover:border-sky-400 hover:text-white"
              >
                <Sparkles className="h-3 w-3 text-sky-400" />
                {cheer}
              </button>
            ))}
          </div>

          {statusError && (
            <div className="mx-3 mt-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300">
              {statusError}
            </div>
          )}

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendText(draft);
            }}
            className="flex gap-2 p-3"
          >
            <input
              type="text"
              maxLength={240}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (statusError) setStatusError(null);
              }}
              placeholder={
                selectedGroup
                  ? `Message ${selectedGroup.name} (expires in 1h)…`
                  : selectedFriend
                    ? `DM ${selectedFriend.displayName} (expires in 1h)…`
                    : 'Say hello to the Study Lounge (expires in 1h)…'
              }
              className="min-w-0 flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={!draft.trim() || sending}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-black text-white disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

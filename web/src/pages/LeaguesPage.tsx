import { useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  Globe,
  Medal,
  Search,
  Swords,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  fetchCloudLeaderboard,
  fetchFriendsOverview,
  removeFriend,
  respondFriendRequest,
  searchUsers,
  sendFriendRequest,
} from '../engine/apiClient';
import { FriendlyChat, type ChatTarget } from '../components/FriendlyChat';
import { CHARACTER_FRAMES } from '../components/MiloAvatar';
import type { MiloRealtimeClient } from '../engine/realtimeClient';
import { buildWeeklyLeaderboard, evaluateBadges } from '../engine/socialAndBadges';
import type {
  BotRival,
  FriendsOverview,
  UserProgressSnapshot,
  UserSearchResult,
} from '../types/models';

export function LeaguesPage({
  progress,
  currentUserId,
  authToken,
  realtime,
  initialChatTarget = null,
  onConsumeChatTarget,
  onJumpToMultiplayer,
}: {
  progress: UserProgressSnapshot;
  currentUserId: number;
  authToken: string | null;
  realtime: MiloRealtimeClient;
  initialChatTarget?: ChatTarget | null;
  onConsumeChatTarget?: () => void;
  onJumpToMultiplayer: () => void;
}) {
  const { tierName } = buildWeeklyLeaderboard(progress);
  const badges = evaluateBadges(progress);

  const [scope, setScope] = useState<'global' | 'friends'>('global');
  const [mobileSection, setMobileSection] = useState<'all' | 'leaderboard' | 'friends' | 'chat'>(
    'all'
  );
  const [cloudEntries, setCloudEntries] = useState<BotRival[]>([]);
  const [refreshTick, setRefreshTick] = useState(0);

  const [friendsData, setFriendsData] = useState<FriendsOverview>({
    friends: [],
    incoming: [],
    outgoing: [],
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [friendStatusMsg, setFriendStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!authToken) return;
    let cancelled = false;
    Promise.all([fetchCloudLeaderboard(authToken, scope), fetchFriendsOverview(authToken)])
      .then(([lb, fr]) => {
        if (cancelled) return;
        setCloudEntries(lb.entries);
        setFriendsData(fr);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authToken, scope, progress.weeklyXp, refreshTick]);

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (!authToken || !q.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await searchUsers(authToken, q);
      setSearchResults(res);
    } catch {
      setSearchResults([]);
    }
  };

  const handleAddFriend = async (username: string) => {
    if (!authToken) return;
    try {
      const res = await sendFriendRequest(authToken, username);
      setFriendStatusMsg(res.message);
      setRefreshTick((t) => t + 1);
      if (searchQuery.trim()) {
        await handleSearch(searchQuery);
      }
    } catch (err) {
      setFriendStatusMsg(err instanceof Error ? err.message : 'Unable to send request.');
    }
  };

  const handleRespond = async (requestId: number, action: 'accept' | 'decline') => {
    if (!authToken) return;
    try {
      await respondFriendRequest(authToken, requestId, action);
      setFriendStatusMsg(action === 'accept' ? 'Friend added!' : 'Request declined.');
      setRefreshTick((t) => t + 1);
    } catch {
      // ignore
    }
  };

  const handleRemoveFriend = async (friendUserId: number) => {
    if (!authToken) return;
    try {
      await removeFriend(authToken, friendUserId);
      setFriendStatusMsg('Removed friend.');
      setRefreshTick((t) => t + 1);
    } catch {
      // ignore
    }
  };

  const effectiveEntries: BotRival[] = authToken
    ? cloudEntries
    : [
        {
          id: 'guest_self',
          name: progress.displayName || 'You (Guest)',
          badgeTag: `${progress.currentStreak}d Streak`,
          weeklyXp: progress.weeklyXp,
          isUser: true,
          isOnline: true,
          equippedCharacterId: progress.equippedCharacterId,
          personality: 'Sign in with a cloud account to join the live online leaderboard',
        },
      ];

  const showLeaderboard = mobileSection === 'all' || mobileSection === 'leaderboard';
  const showFriends = mobileSection === 'all' || mobileSection === 'friends';
  const showChat = mobileSection === 'all' || mobileSection === 'chat';

  return (
    <div className="space-y-5">
      {/* Mobile / Compact Quick Section Switcher */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 xl:hidden">
        {(
          [
            ['all', 'All Social'],
            ['leaderboard', 'Leaderboard'],
            ['friends', `Friends (${friendsData.friends.length})`],
            ['chat', 'Friendly Chat'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMobileSection(id)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-extrabold ${
              mobileSection === id
                ? 'border-[#2563EB] bg-[#2563EB] text-white'
                : 'border-[var(--milo-border)] bg-[var(--milo-surface)] text-[var(--milo-text-secondary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
        <div className="space-y-6">
          {/* Online Competitive Leaderboard (Supports 2–Unlimited Real Players, Zero Fake Bots) */}
          {showLeaderboard && (
            <div className="milo-card space-y-4 rounded-3xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Trophy className="h-5 w-5 text-amber-400" />
                  <div>
                    <div className="text-xs font-extrabold text-amber-400 uppercase">
                      {tierName}
                    </div>
                    <h2 className="text-lg font-extrabold">
                      Competitive Online Leaderboard{' '}
                      {authToken && (
                        <span className="ml-1 text-xs font-bold text-[#38BDF8]">
                          ({effectiveEntries.length}{' '}
                          {effectiveEntries.length === 1 ? 'player' : 'players'})
                        </span>
                      )}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setScope('global')}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-extrabold ${
                      scope === 'global'
                        ? 'border-[#2563EB] bg-[#2563EB] text-white'
                        : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] text-[var(--milo-text-secondary)]'
                    }`}
                  >
                    <Globe className="h-3.5 w-3.5" /> Global
                  </button>
                  <button
                    type="button"
                    onClick={() => setScope('friends')}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-extrabold ${
                      scope === 'friends'
                        ? 'border-[#10B981] bg-[#10B981] text-white'
                        : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] text-[var(--milo-text-secondary)]'
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" /> Friends ({friendsData.friends.length})
                  </button>
                </div>
              </div>

              {!authToken && (
                <div className="rounded-2xl border border-blue-500/40 bg-blue-500/10 px-4 py-3 text-xs font-bold text-blue-200">
                  Create or sign into a free MiloMath account in Settings to compete online against
                  friends and classmates.
                </div>
              )}

              <div className="space-y-2">
                {effectiveEntries.map((row, idx) => {
                  const charFrame =
                    CHARACTER_FRAMES[row.equippedCharacterId || 'milo_classic'] ||
                    CHARACTER_FRAMES.milo_classic;
                  const rankBadge =
                    idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                  return (
                    <div
                      key={row.id}
                      className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3 ${
                        row.isUser
                          ? 'border-[#2563EB] bg-[#2563EB]/15'
                          : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-math w-7 text-center text-sm font-extrabold">
                          {rankBadge}
                        </span>
                        <div className="relative">
                          <span
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 bg-slate-900 text-sm font-extrabold ${charFrame.borderClass}`}
                          >
                            {charFrame.badge || '🦊'}
                          </span>
                          {row.isOnline && (
                            <span
                              title="Online now"
                              className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-slate-950 bg-emerald-400"
                            />
                          )}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold">
                            <span>{row.name}</span>
                            {row.username && (
                              <span className="text-[11px] font-bold text-[var(--milo-text-muted)]">
                                @{row.username}
                              </span>
                            )}
                            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-blue-300">
                              {row.badgeTag}
                            </span>
                            {row.isOnline && (
                              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
                                LIVE
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[var(--milo-text-muted)]">
                            {row.personality}
                          </div>
                        </div>
                      </div>
                      <div className="font-mono-math text-sm font-extrabold text-amber-400">
                        {row.weeklyXp} XP
                      </div>
                    </div>
                  );
                })}
              </div>

              {authToken && effectiveEntries.length < 2 && (
                <div className="rounded-2xl border border-dashed border-cyan-500/40 bg-cyan-500/10 p-3.5 text-xs font-bold text-cyan-200">
                  <Cloud className="mr-1.5 inline h-4 w-4 text-cyan-400" />
                  Invite a friend in the Friends tab using their username! This leaderboard adapts
                  automatically for 2+ players with real scores.
                </div>
              )}
            </div>
          )}

          {/* Achievement Badges */}
          {showLeaderboard && (
            <div className="milo-card space-y-3 rounded-3xl p-5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-purple-300 uppercase">
                <Medal className="h-4 w-4" />
                Achievement Badges ({badges.filter((b) => b.unlocked).length}/{badges.length})
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {badges.map((b) => (
                  <div
                    key={b.id}
                    className={`rounded-2xl border p-3.5 ${
                      b.unlocked
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] opacity-60'
                    }`}
                  >
                    <div className="text-sm font-extrabold">
                      {b.unlocked ? '★ ' : '🔒 '}
                      {b.title}
                    </div>
                    <div className="mt-1 text-xs text-[var(--milo-text-muted)]">
                      {b.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {/* Friendly Moderated Chat (Study Lounge + Private Friend DMs) */}
          {showChat && (
            <FriendlyChat
              authToken={authToken}
              currentUserId={currentUserId}
              friends={friendsData.friends}
              realtime={realtime}
              initialTarget={initialChatTarget}
              onConsumeInitialTarget={onConsumeChatTarget}
            />
          )}

          {/* Friends Hub */}
          {showFriends && (
            <div className="milo-card space-y-4 rounded-3xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-cyan-400 uppercase">
                  <Users className="h-4 w-4" />
                  Friends &amp; Classmates ({friendsData.friends.length})
                </div>
                <button
                  type="button"
                  onClick={onJumpToMultiplayer}
                  className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-3 py-1.5 text-xs font-extrabold text-white"
                >
                  <Swords className="h-3.5 w-3.5" />
                  Play Live Multiplayer
                </button>
              </div>

              {authToken ? (
                <>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--milo-text-muted)]" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                        placeholder="Search classmates by username or name..."
                        className="w-full rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] py-2 pr-3 pl-9 text-xs font-bold"
                      />
                    </div>
                  </div>

                  {friendStatusMsg && (
                    <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300">
                      {friendStatusMsg}
                    </div>
                  )}

                  {searchResults.length > 0 && (
                    <div className="space-y-2 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3">
                      <div className="text-[11px] font-extrabold text-[var(--milo-text-muted)] uppercase">
                        Search Results
                      </div>
                      {searchResults.map((u) => (
                        <div
                          key={u.userId}
                          className="flex items-center justify-between gap-2 py-1"
                        >
                          <div>
                            <div className="text-xs font-extrabold">
                              {u.displayName}{' '}
                              <span className="text-[var(--milo-text-muted)]">@{u.username}</span>
                            </div>
                            <div className="text-[11px] text-[var(--milo-text-muted)]">
                              {u.gradeLevel} • {u.weeklyXp} weekly XP
                            </div>
                          </div>
                          {u.relation === 'none' ? (
                            <button
                              type="button"
                              onClick={() => handleAddFriend(u.username)}
                              className="inline-flex items-center gap-1 rounded-xl bg-[#2563EB] px-3 py-1.5 text-xs font-extrabold text-white hover:brightness-110"
                            >
                              <UserPlus className="h-3.5 w-3.5" /> Add
                            </button>
                          ) : (
                            <span className="rounded-xl border border-[var(--milo-border)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--milo-text-muted)] capitalize">
                              {u.relation}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {friendsData.incoming.length > 0 && (
                    <div className="space-y-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5">
                      <div className="text-xs font-extrabold text-amber-300">
                        Incoming Friend Requests ({friendsData.incoming.length})
                      </div>
                      {friendsData.incoming.map((req) => (
                        <div
                          key={req.requestId}
                          className="flex items-center justify-between gap-2 rounded-xl bg-slate-950/40 px-3 py-2"
                        >
                          <div>
                            <div className="text-xs font-extrabold">
                              {req.displayName} (@{req.username})
                            </div>
                            <div className="text-[11px] text-[var(--milo-text-muted)]">
                              {req.gradeLevel}
                            </div>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleRespond(req.requestId, 'accept')}
                              className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-500"
                              aria-label="Accept"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRespond(req.requestId, 'decline')}
                              className="rounded-lg bg-slate-700 p-1.5 text-slate-200 hover:bg-rose-600"
                              aria-label="Decline"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {friendsData.friends.length === 0 ? (
                    <p className="text-xs text-[var(--milo-text-muted)]">
                      No friends added yet. Search by username above to race together in Multiplayer
                      Rooms!
                    </p>
                  ) : (
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {friendsData.friends.map((fr) => (
                        <div
                          key={fr.userId}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-xs font-extrabold">
                              <span
                                className={`h-2.5 w-2.5 rounded-full ${
                                  fr.isOnline ? 'bg-emerald-400' : 'bg-slate-600'
                                }`}
                              />
                              <span className="truncate">{fr.displayName}</span>
                              <span className="text-[11px] text-[var(--milo-text-muted)]">
                                @{fr.username}
                              </span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-[var(--milo-text-muted)]">
                              {fr.weeklyXp} XP • {fr.currentStreak}d streak • {fr.gradeLevel}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveFriend(fr.userId)}
                            className="rounded-lg border border-[var(--milo-border)] px-2 py-1 text-[10px] font-bold text-[var(--milo-text-muted)] hover:border-rose-400 hover:text-rose-300"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-xs text-[var(--milo-text-muted)]">
                  Sign in with a free MiloMath account to add friends, send requests, and race in
                  live multiplayer rooms.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

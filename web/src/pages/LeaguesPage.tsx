import { useEffect, useState } from 'react';
import { Cloud, Medal, Trophy } from 'lucide-react';
import { fetchCloudLeaderboard } from '../engine/apiClient';
import { buildWeeklyLeaderboard, evaluateBadges } from '../engine/socialAndBadges';
import type { BotRival, UserProgressSnapshot } from '../types/models';

export function LeaguesPage({
  progress,
  authToken,
}: {
  progress: UserProgressSnapshot;
  authToken: string | null;
}) {
  const { tierName, entries: botEntries } = buildWeeklyLeaderboard(progress);
  const badges = evaluateBadges(progress);

  const [cloudEntries, setCloudEntries] = useState<BotRival[] | null>(null);

  useEffect(() => {
    if (!authToken) return;
    let cancelled = false;
    fetchCloudLeaderboard(authToken)
      .then((list) => {
        if (!cancelled) setCloudEntries(list);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authToken, progress.weeklyXp]);

  const effectiveEntries: BotRival[] = (() => {
    if (!cloudEntries || cloudEntries.length === 0) return botEntries;
    if (cloudEntries.length >= 5) return cloudEntries;
    const fillerBots = botEntries.filter((b) => !b.isUser).slice(0, 5 - cloudEntries.length);
    return [...cloudEntries, ...fillerBots].sort((a, b) => b.weeklyXp - a.weeklyXp);
  })();

  const isLiveCloud = Boolean(cloudEntries && cloudEntries.length > 0);

  return (
    <div className="space-y-6">
      <div className="milo-card space-y-4 rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-400" />
            <div>
              <div className="text-xs font-extrabold text-amber-400 uppercase">{tierName}</div>
              <h2 className="text-lg font-extrabold">Weekly Practice League</h2>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${
              isLiveCloud
                ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
            }`}
          >
            {isLiveCloud ? (
              <>
                <Cloud className="h-3.5 w-3.5" /> Live Server League
              </>
            ) : (
              'Practice League'
            )}
          </span>
        </div>

        <div className="space-y-2">
          {effectiveEntries.map((row, idx) => (
            <div
              key={row.id}
              className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3 ${
                row.isUser
                  ? 'border-[#2563EB] bg-[#2563EB]/15'
                  : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-mono-math w-6 text-sm font-extrabold text-[var(--milo-text-muted)]">
                  #{idx + 1}
                </span>
                <div>
                  <div className="text-sm font-extrabold">
                    {row.name}{' '}
                    <span className="ml-1 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-blue-300">
                      {row.badgeTag}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--milo-text-muted)]">{row.personality}</div>
                </div>
              </div>
              <div className="font-mono-math text-sm font-extrabold text-amber-400">
                {row.weeklyXp} XP
              </div>
            </div>
          ))}
        </div>
      </div>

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
              <div className="mt-1 text-xs text-[var(--milo-text-muted)]">{b.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Calculator,
  Crown,
  ExternalLink,
  Gem,
  Globe,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import type { ArcadeGameId, GameLeaderboardEntry, MathQuestion } from '../../types/models';
import { fetchGameLeaderboard } from '../../engine/apiClient';
import type { MiloRealtimeClient, WsConnectionStatus } from '../../engine/realtimeClient';
import { MathReviveGate } from '../MathReviveGate';

export interface OssPowerupAction {
  action: string;
  label: string;
  badge: string;
}

interface PendingChallenge {
  requestId: string;
  kind: string;
  requiredCount: number;
  title: string;
  subtitle: string;
}

export interface LiveArenaPlayer {
  userId: number;
  displayName: string;
  nick: string;
  score: number;
}

export function OpenSourceGameHost({
  gameId,
  title,
  subtitle,
  iframeSrc,
  repoAttribution,
  repoUrl,
  controlsHint,
  powerups,
  instantGemLabel = 'Gem Boost',
  instantGemCost = 10,
  questionPool,
  userGems,
  leaderboard,
  authToken,
  realtime,
  wsStatus = 'offline',
  currentUserId,
  displayName,
  gamerTag,
  difficultyLabel,
  hasBots = false,
  multiplayerMode = 'solo',
  onLeaderboardUpdate,
  onSpendGems,
  onBonusReward,
  onMathSolved,
  onCreditRewards,
  onExit,
}: {
  gameId: ArcadeGameId;
  title: string;
  subtitle: string;
  iframeSrc: string;
  repoAttribution: string;
  repoUrl: string;
  controlsHint: string;
  powerups: OssPowerupAction[];
  instantGemLabel?: string;
  instantGemCost?: number;
  questionPool: MathQuestion[];
  userGems: number;
  leaderboard: GameLeaderboardEntry[];
  authToken?: string | null;
  realtime?: MiloRealtimeClient;
  wsStatus?: WsConnectionStatus;
  currentUserId?: number;
  displayName?: string;
  gamerTag?: string;
  difficultyLabel?: string;
  hasBots?: boolean;
  multiplayerMode?: 'live_arena' | 'online_rival_lobby' | 'solo';
  onLeaderboardUpdate?: (gameId: ArcadeGameId, rows: GameLeaderboardEntry[]) => void;
  onSpendGems: (amount: number, reason: string) => Promise<void>;
  onBonusReward?: (xp: number, gems: number) => void;
  onMathSolved?: (count?: number) => void;
  onCreditRewards: (payload: {
    score: number;
    revivesCompleted: number;
    earnedXp: number;
    earnedGems: number;
  }) => Promise<void>;
  onExit: () => void;
}) {
  const effectiveGamerTag = gamerTag || displayName || 'Player';
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [iframeKey, setIframeKey] = useState(0);
  const [liveScore, setLiveScore] = useState(0);
  const [revivesCount, setRevivesCount] = useState(0);
  const [challenge, setChallenge] = useState<PendingChallenge | null>(null);
  const [nextMathSec, setNextMathSec] = useState(45);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [wideMode, setWideMode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [rivalLobbyOnline, setRivalLobbyOnline] = useState(false);
  const [liveRivals, setLiveRivals] = useState<LiveArenaPlayer[]>([]);
  const [remoteLeaderboard, setRemoteLeaderboard] = useState<GameLeaderboardEntry[] | null>(null);
  const [lastRewardBanner, setLastRewardBanner] = useState<{
    score: number;
    xp: number;
    gems: number;
  } | null>(null);

  const activeLeaderboard = remoteLeaderboard ?? leaderboard;

  const toastTimerRef = useRef<number | null>(null);
  const highestReportedScoreRef = useRef(0);
  const creditedCurrentRunRef = useRef(false);
  const joinedArenaRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!authToken) return;
    let cancelled = false;
    fetchGameLeaderboard(authToken, gameId)
      .then((rows) => {
        if (!cancelled) {
          setRemoteLeaderboard(rows);
          onLeaderboardUpdate?.(gameId, rows);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authToken, gameId, onLeaderboardUpdate]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const creditRunIfEligible = useCallback(
    async (finalScore: number, revives: number) => {
      if (creditedCurrentRunRef.current) return;
      const cleanScore = Math.max(0, Math.floor(finalScore));
      const earnedXp = Math.min(220, Math.max(15, 15 + Math.floor(cleanScore / 60)));
      const earnedGems = Math.min(45, 5 + Math.floor(cleanScore / 250) + revives * 4);
      creditedCurrentRunRef.current = true;
      setLastRewardBanner({ score: cleanScore, xp: earnedXp, gems: earnedGems });
      await onCreditRewards({
        score: cleanScore,
        revivesCompleted: revives,
        earnedXp,
        earnedGems,
      });
      if (authToken) {
        fetchGameLeaderboard(authToken, gameId)
          .then((rows) => {
            setRemoteLeaderboard(rows);
            onLeaderboardUpdate?.(gameId, rows);
          })
          .catch(() => {});
      }
    },
    [authToken, gameId, onCreditRewards, onLeaderboardUpdate]
  );

  const sendToIframe = useCallback((payload: Record<string, unknown>) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(payload, window.location.origin);
  }, []);

  // Sync realtime WebSocket status + Gamer Username into iframe whenever connection state changes
  useEffect(() => {
    sendToIframe({
      type: 'MILO_ARENA_MSG',
      event: {
        type: 'ws_status',
        status: wsStatus,
        selfUserId: currentUserId || null,
        displayName: effectiveGamerTag,
      },
    });
  }, [wsStatus, currentUserId, effectiveGamerTag, sendToIframe]);

  // Subscribe to realtime arena events for this gameId
  useEffect(() => {
    if (!realtime) return;
    const unsub = realtime.subscribe((ev) => {
      if (
        (ev.type === 'arena:joined' || ev.type === 'arena:snapshot' || ev.type === 'arena:event') &&
        ev.gameId === gameId
      ) {
        if (ev.type === 'arena:joined' || ev.type === 'arena:snapshot') {
          const players = Array.isArray(ev.players) ? (ev.players as LiveArenaPlayer[]) : [];
          setLiveRivals(players);
        }
        sendToIframe({ type: 'MILO_ARENA_MSG', event: ev });
      }
    });
    return () => {
      unsub();
    };
  }, [realtime, gameId, sendToIframe]);

  // Manage Online + Bots Rival Lobby presence for bot games
  useEffect(() => {
    if (!realtime || multiplayerMode !== 'online_rival_lobby' || !rivalLobbyOnline) return;
    if (wsStatus !== 'connected') return;
    joinedArenaRef.current = true;
    realtime.send({
      type: 'arena:join',
      gameId,
      nick: effectiveGamerTag,
      hue: 195,
      includeBots: true,
      state: { mode: 'online_rival_lobby', score: highestReportedScoreRef.current },
    });
    const pingId = window.setInterval(() => {
      realtime.send({
        type: 'arena:state',
        gameId,
        score: highestReportedScoreRef.current,
        state: { mode: 'online_rival_lobby', score: highestReportedScoreRef.current },
      });
    }, 2000);
    return () => {
      window.clearInterval(pingId);
      joinedArenaRef.current = false;
      realtime.send({ type: 'arena:leave', gameId });
      setLiveRivals([]);
    };
  }, [realtime, multiplayerMode, rivalLobbyOnline, wsStatus, gameId, effectiveGamerTag]);

  // Leave any active arena on unmount
  useEffect(() => {
    return () => {
      if (joinedArenaRef.current && realtime) {
        joinedArenaRef.current = false;
        realtime.send({ type: 'arena:leave', gameId });
      }
    };
  }, [realtime, gameId]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!iframeRef.current || event.source !== iframeRef.current.contentWindow) return;
      const data = event.data as Record<string, unknown> | null;
      if (!data || typeof data.type !== 'string') return;

      if (data.type === 'MILO_SCORE') {
        const s = Math.max(0, Math.floor(Number(data.score) || 0));
        setLiveScore(s);
        if (s > highestReportedScoreRef.current) {
          highestReportedScoreRef.current = s;
        }
      } else if (data.type === 'MILO_READY') {
        sendToIframe({
          type: 'MILO_ARENA_MSG',
          event: {
            type: 'ws_status',
            status: wsStatus,
            selfUserId: currentUserId || null,
            displayName: effectiveGamerTag,
          },
        });
      } else if (data.type === 'MILO_MATH_CHALLENGE') {
        setChallenge({
          requestId: String(data.requestId || ''),
          kind: String(data.kind || 'revive'),
          requiredCount: Math.max(1, Math.min(5, Number(data.requiredCount) || 3)),
          title: String(data.title || 'Solve Math to Continue'),
          subtitle: String(
            data.subtitle || 'Solve correctly to unlock your boost or reboot in-game!'
          ),
        });
      } else if (data.type === 'MILO_GAME_OVER') {
        const finalScore = Math.max(
          highestReportedScoreRef.current,
          Math.floor(Number(data.score) || 0)
        );
        const revives = Math.max(0, Math.floor(Number(data.revivesCompleted) || 0));
        setLiveScore(finalScore);
        void creditRunIfEligible(finalScore, revives);
      } else if (data.type === 'MILO_ARENA_JOIN' && realtime) {
        joinedArenaRef.current = true;
        realtime.send({
          type: 'arena:join',
          gameId: String(data.gameId || gameId),
          nick: data.nick,
          hue: data.hue,
          includeBots: data.includeBots,
          state: data.state,
        });
      } else if (data.type === 'MILO_ARENA_LEAVE' && realtime) {
        joinedArenaRef.current = false;
        realtime.send({
          type: 'arena:leave',
          gameId: String(data.gameId || gameId),
        });
        setLiveRivals([]);
      } else if (data.type === 'MILO_ARENA_STATE' && realtime) {
        realtime.send({
          type: 'arena:state',
          gameId: String(data.gameId || gameId),
          state: data.state,
          score: data.score,
          includeBots: data.includeBots,
        });
      } else if (data.type === 'MILO_ARENA_EVENT' && realtime) {
        const evt = (data.event as Record<string, unknown>) || {};
        realtime.send({
          type: 'arena:event',
          gameId: String(data.gameId || gameId),
          ...evt,
        });
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [
    creditRunIfEligible,
    realtime,
    gameId,
    sendToIframe,
    wsStatus,
    currentUserId,
    effectiveGamerTag,
  ]);

  const openMidGameCheckpoint = useCallback(() => {
    if (challenge) return;
    sendToIframe({ type: 'MILO_PAUSE', paused: true });
    setChallenge({
      requestId: `checkpoint_${Date.now()}`,
      kind: 'checkpoint',
      requiredCount: 1,
      title: '⚡ Mid-Game Math Checkpoint!',
      subtitle: `${difficultyLabel || 'Course Difficulty'} — Solve 1 question for +150 Score, +15 XP, +5 Gems & In-Game Boost!`,
    });
  }, [challenge, difficultyLabel, sendToIframe]);

  // Continuous 45-second mid-game math checkpoint across every hosted game
  useEffect(() => {
    if (challenge) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      setNextMathSec((prev) => {
        if (prev <= 1) {
          window.setTimeout(() => {
            openMidGameCheckpoint();
          }, 0);
          return 45;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [challenge, openMidGameCheckpoint]);

  const focusIframe = useCallback(() => {
    window.setTimeout(() => {
      try {
        iframeRef.current?.focus();
        iframeRef.current?.contentWindow?.focus();
      } catch {
        // ignore focus error
      }
    }, 60);
  }, []);

  const resolveChallenge = (passed: boolean) => {
    if (!challenge) return;
    const reqId = challenge.requestId;
    const kind = challenge.kind;
    const solvedAmt = challenge.requiredCount;
    setChallenge(null);
    if (kind === 'checkpoint') {
      sendToIframe({ type: 'MILO_PAUSE', paused: false });
      setNextMathSec(45);
      if (passed) {
        onMathSolved?.(solvedAmt);
        const nextScore = Math.max(highestReportedScoreRef.current, liveScore) + 150;
        highestReportedScoreRef.current = nextScore;
        setLiveScore(nextScore);
        onBonusReward?.(15, 5);
        sendToIframe({ type: 'MILO_TRIGGER_POWERUP', action: 'checkpoint_bonus' });
        showToast('Checkpoint Cleared! +150 Score, +15 XP & +5 Gems!');
      } else {
        showToast('Checkpoint skipped — next math gate in 45s.');
      }
      focusIframe();
      return;
    }

    sendToIframe({
      type: 'MILO_MATH_RESULT',
      requestId: reqId,
      passed,
    });
    if (passed) {
      onMathSolved?.(solvedAmt);
    }
    if (passed && kind === 'revive') {
      setRevivesCount((c) => c + 1);
      showToast('Rebooted! Keep pushing your score!');
    } else if (passed) {
      showToast('Math Boost Activated inside game!');
    }
    focusIframe();
  };

  const handlePowerupClick = (action: string) => {
    sendToIframe({ type: 'MILO_TRIGGER_POWERUP', action });
  };

  const handleGemBoostClick = async () => {
    if (userGems < instantGemCost) {
      showToast(`Need ${instantGemCost} Gems!`);
      return;
    }
    try {
      await onSpendGems(instantGemCost, `${title}: ${instantGemLabel}`);
      sendToIframe({ type: 'MILO_TRIGGER_POWERUP', action: 'instant_powerup' });
      showToast(`${instantGemLabel} triggered!`);
      focusIframe();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not spend Gems.');
    }
  };

  const handleRestartGame = () => {
    highestReportedScoreRef.current = 0;
    creditedCurrentRunRef.current = false;
    setLiveScore(0);
    setRevivesCount(0);
    setChallenge(null);
    setLastRewardBanner(null);
    setIframeKey((k) => k + 1);
    focusIframe();
  };

  const handleToggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      showToast('Fullscreen not supported here.');
    }
  };

  const handleSaveAndExit = async () => {
    if (joinedArenaRef.current && realtime) {
      joinedArenaRef.current = false;
      realtime.send({ type: 'arena:leave', gameId });
    }
    const best = Math.max(highestReportedScoreRef.current, liveScore);
    if (best > 0 && !creditedCurrentRunRef.current) {
      await creditRunIfEligible(best, revivesCount);
    }
    onExit();
  };

  return (
    <div className="space-y-4">
      {challenge && (
        <MathReviveGate
          reasonTitle={challenge.title}
          subtitle={challenge.subtitle}
          questionPool={questionPool}
          requiredCount={challenge.requiredCount}
          onReviveComplete={() => resolveChallenge(true)}
          onGiveUp={() => resolveChallenge(false)}
        />
      )}

      {/* Top Header */}
      <div className="milo-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleSaveAndExit()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Save &amp; Back
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-extrabold sm:text-xl">{title}</h1>
              <a
                href={repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-300 hover:bg-emerald-500/25"
              >
                {repoAttribution}
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
            <p className="text-xs text-[var(--milo-text-secondary)]">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300">
            🎮 {effectiveGamerTag}
          </span>
          {difficultyLabel && (
            <span className="hidden rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-1 text-[11px] font-extrabold text-purple-200 sm:inline-flex">
              {difficultyLabel}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-300">
            <Trophy className="h-3.5 w-3.5" />
            Score {liveScore.toLocaleString()}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-3 py-1 text-xs font-extrabold text-cyan-300">
            <Gem className="h-3.5 w-3.5" /> {userGems}
          </span>
          <button
            type="button"
            onClick={handleRestartGame}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
          <button
            type="button"
            onClick={() => setWideMode((w) => !w)}
            className="hidden items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800 lg:inline-flex"
          >
            {wideMode ? 'Show Ranks' : 'Wide View'}
          </button>
          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
            {isFullscreen ? 'Windowed' : 'Fullscreen'}
          </button>
        </div>
      </div>

      {/* Math Power-Up & Gem Boost Controls */}
      <div className="milo-card flex flex-wrap items-center justify-between gap-2 rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          {powerups.map((pw) => (
            <button
              key={pw.action}
              type="button"
              onClick={() => handlePowerupClick(pw.action)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/50 bg-purple-600/20 px-3 py-2 text-xs font-extrabold text-purple-200 hover:bg-purple-600/35"
            >
              <Calculator className="h-3.5 w-3.5 text-purple-300" />
              {pw.label}
              <span className="rounded-md bg-purple-500/30 px-1.5 py-0.5 text-[10px] text-purple-100">
                {pw.badge}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={openMidGameCheckpoint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/55 bg-emerald-500/20 px-3 py-2 text-xs font-extrabold text-emerald-200 hover:bg-emerald-500/35"
          >
            <Calculator className="h-3.5 w-3.5 text-emerald-300" />
            Math Gate ({nextMathSec}s) · Boost Now
          </button>
          <button
            type="button"
            onClick={() => void handleGemBoostClick()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-500/15 px-3 py-2 text-xs font-extrabold text-amber-200 hover:bg-amber-500/30"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            {instantGemLabel} (-{instantGemCost} 💎)
          </button>
        </div>

        <span className="text-[11px] font-semibold text-slate-400">{controlsHint}</span>
      </div>

      {/* Online + Bots Match Mode Switcher (for AI Bot games) */}
      {hasBots && multiplayerMode === 'online_rival_lobby' && (
        <div className="milo-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border-cyan-500/35 px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-extrabold tracking-wide text-cyan-300 uppercase">
              Match Mode:
            </span>
            <button
              type="button"
              onClick={() => setRivalLobbyOnline(false)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                !rivalLobbyOnline
                  ? 'bg-sky-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Bot className="h-3.5 w-3.5" /> Solo vs AI Bots
            </button>
            <button
              type="button"
              disabled={!authToken || wsStatus !== 'connected'}
              onClick={() => setRivalLobbyOnline(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition disabled:opacity-45 ${
                rivalLobbyOnline
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Globe className="h-3.5 w-3.5" /> Online + Bots Rival Lobby
            </button>
          </div>
          {rivalLobbyOnline ? (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-extrabold text-emerald-300">
                <Users className="h-3.5 w-3.5" /> {liveRivals.length} Live:
              </span>
              {liveRivals
                .slice()
                .sort((a, b) => b.score - a.score)
                .slice(0, 4)
                .map((r) => (
                  <span
                    key={r.userId}
                    className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200"
                  >
                    {r.nick || r.displayName}: {r.score.toLocaleString()}
                  </span>
                ))}
            </div>
          ) : (
            <span className="text-[11px] font-semibold text-slate-400">
              {wsStatus === 'connected'
                ? 'Switch to Online + Bots to race classmates’ live scores alongside the AI!'
                : 'Play offline vs AI Bots (connect online to sync rival scores live)'}
            </span>
          )}
        </div>
      )}

      {toast && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-extrabold text-emerald-300">
          {toast}
        </div>
      )}

      {lastRewardBanner && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-2.5 text-xs font-extrabold text-cyan-200">
          <span>
            Run Complete! Final Score: {lastRewardBanner.score.toLocaleString()} • +
            {lastRewardBanner.xp} XP &amp; +{lastRewardBanner.gems} Gems synced!
          </span>
          <button
            type="button"
            onClick={handleRestartGame}
            className="rounded-xl bg-cyan-500 px-3 py-1 text-xs font-extrabold text-slate-950"
          >
            Play Again
          </button>
        </div>
      )}

      {/* Main Game Stage + Leaderboard */}
      <div
        ref={stageRef}
        className={`grid gap-4 ${wideMode ? 'grid-cols-1' : 'lg:grid-cols-[1fr_270px]'}`}
      >
        <div className="relative overflow-hidden rounded-3xl border border-slate-700/80 bg-black shadow-2xl">
          <iframe
            key={iframeKey}
            ref={iframeRef}
            title={title}
            src={iframeSrc}
            onLoad={focusIframe}
            className={`block w-full border-0 bg-black ${
              isFullscreen ? 'h-screen' : 'h-[70vh] min-h-[480px] max-h-[780px]'
            }`}
            allow="fullscreen"
          />
        </div>

        {!wideMode && (
          <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl p-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-amber-400 uppercase">
                <Crown className="h-4 w-4" />
                {gameId.replace(/_/g, ' ')} Top Scores
              </div>
              {activeLeaderboard.length === 0 ? (
                <p className="text-xs text-[var(--milo-text-secondary)]">
                  No scores synced yet—set the first record right now!
                </p>
              ) : (
                <div className="space-y-1.5">
                  {activeLeaderboard.slice(0, 8).map((entry, idx) => (
                    <div
                      key={`${entry.userId}-${idx}`}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-2.5 py-2 text-xs"
                    >
                      <div className="min-w-0 truncate">
                        <span className="mr-1.5 font-extrabold text-amber-400">#{idx + 1}</span>
                        <span className="font-bold text-slate-100">{entry.displayName}</span>
                      </div>
                      <span className="ml-2 shrink-0 font-mono font-extrabold text-cyan-300">
                        {entry.bestScore.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3 text-[11px] leading-relaxed text-[var(--milo-text-secondary)]">
              <div className="font-extrabold text-slate-200">How Math Mod Works</div>
              <p className="mt-1">
                Trigger Math Power-Ups anytime above for instant advantages, and solve the
                3-question revive when you wipe out to keep your run &amp; score alive!
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

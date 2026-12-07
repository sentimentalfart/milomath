import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  Play,
  Plus,
  Rocket,
  Send,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import type { MiloRealtimeClient } from '../../engine/realtimeClient';
import { soundFx } from '../../engine/soundFx';
import type {
  CourseSpec,
  MathQuestion,
  MultiplayerRoomState,
  MultiplayerRoomSummary,
  UnitSpec,
} from '../../types/models';
import { CHARACTER_FRAMES } from '../MiloAvatar';

const QUICK_REACTIONS = ['🔥 Nice!', '🚀 Fast!', '🧠 Big Brain!', '👏 GG!', '❄️ Cool!'];

export function MathGrandPrix({
  units,
  course,
  questionPool,
  authToken,
  userGems,
  realtime,
  publicRooms,
  onSpendGems,
  onCompleteMatch,
  onExit,
}: {
  units: UnitSpec[];
  course: CourseSpec | undefined;
  questionPool: MathQuestion[];
  authToken: string | null;
  userGems: number;
  realtime: MiloRealtimeClient;
  publicRooms: MultiplayerRoomSummary[];
  onSpendGems: (amount: number, reason: string) => Promise<void>;
  onCompleteMatch: (payload: {
    score: number;
    earnedXp: number;
    earnedGems: number;
  }) => Promise<void>;
  onExit: () => void;
}) {
  const [rooms, setRooms] = useState<MultiplayerRoomSummary[] | null>(null);
  const [activeRoom, setActiveRoom] = useState<MultiplayerRoomState | null>(null);
  const [soloRace, setSoloRace] = useState<{ questions: MathQuestion[]; startedAt: number } | null>(
    null
  );
  const [joinCode, setJoinCode] = useState('');
  const [questionCount, setQuestionCount] = useState(8);
  const [selectedUnitId, setSelectedUnitId] = useState<number>(0);
  const [isPublic, setIsPublic] = useState(true);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [nitroArmed, setNitroArmed] = useState(false);

  const [cursor, setCursor] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [claimedReward, setClaimedReward] = useState(false);
  const [soloAiProgress, setSoloAiProgress] = useState([0, 0, 0]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const displayedRooms = rooms ?? publicRooms;

  const racersForCanvas = useMemo(
    () =>
      activeRoom
        ? activeRoom.players.slice(0, 4).map((p, idx) => ({
            name: p.displayName,
            pct: p.answered / Math.max(1, activeRoom.questionCount),
            color: ['#38bdf8', '#f59e0b', '#10b981', '#ec4899'][idx % 4],
          }))
        : soloRace
          ? [
              {
                name: 'You',
                pct: cursor / Math.max(1, soloRace.questions.length),
                color: '#38bdf8',
              },
              { name: 'Blaze Fox', pct: soloAiProgress[0], color: '#f97316' },
              { name: 'Volt Racer', pct: soloAiProgress[1], color: '#a855f7' },
              { name: 'Frost Jet', pct: soloAiProgress[2], color: '#10b981' },
            ]
          : [],
    [activeRoom, soloRace, cursor, soloAiProgress]
  );

  const racersRef = useRef(racersForCanvas);
  const streakRef = useRef(streak);

  useEffect(() => {
    racersRef.current = racersForCanvas;
  }, [racersForCanvas]);

  useEffect(() => {
    streakRef.current = streak;
  }, [streak]);

  // 60fps Animated Highway Track Canvas
  useEffect(() => {
    if (!activeRoom && !soloRace) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let dashOffset = 0;
    let last = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      dashOffset = (dashOffset + dt * (110 + streakRef.current * 45)) % 48;

      ctx.fillStyle = '#090d1f';
      ctx.fillRect(0, 0, 640, 200);

      // Finish line checkerboard
      for (let row = 0; row < 20; row += 1) {
        ctx.fillStyle = row % 2 === 0 ? '#f8fafc' : '#1e293b';
        ctx.fillRect(580, row * 10, 12, 10);
      }

      // Lanes & racing cars
      const list = racersRef.current;
      for (let i = 0; i < 4; i += 1) {
        const y = 26 + i * 44;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.lineWidth = 2;
        ctx.setLineDash([24, 24]);
        ctx.lineDashOffset = dashOffset;
        ctx.beginPath();
        ctx.moveTo(0, y + 22);
        ctx.lineTo(640, y + 22);
        ctx.stroke();
        ctx.setLineDash([]);

        const r = list[i];
        if (!r) continue;
        const x = 36 + Math.min(1, r.pct) * 532;
        if (i === 0 && streakRef.current >= 2) {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.ellipse(x - 24, y, 16, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = r.color;
        ctx.fillRect(x - 18, y - 10, 38, 20);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x - 6, y - 6, 14, 12);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(r.name, 12, y - 13);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [activeRoom, soloRace]);

  // Solo AI Pace Cars Tick
  useEffect(() => {
    if (!soloRace) return;
    const id = window.setInterval(() => {
      setSoloAiProgress((prev) =>
        prev.map((v, i) => Math.min(1, v + 0.012 + i * 0.002 + Math.random() * 0.01))
      );
    }, 650);
    return () => window.clearInterval(id);
  }, [soloRace]);

  useEffect(() => {
    const unsub = realtime.subscribe((ev) => {
      if (ev.type === 'room:list' && Array.isArray(ev.rooms)) {
        setRooms(ev.rooms as MultiplayerRoomSummary[]);
      }
      if (ev.type === 'room:state' && ev.room) {
        const nextRoom = ev.room as MultiplayerRoomState;
        setActiveRoom((prev) => {
          if (prev?.status !== 'playing' && nextRoom.status === 'playing') {
            setCursor(0);
            setCorrectCount(0);
            setStreak(0);
            setScore(0);
            setInputVal('');
            setFeedback('none');
            setClaimedReward(false);
          }
          return nextRoom;
        });
        setRoomError(null);
      }
      if (ev.type === 'room:error' && typeof ev.error === 'string') {
        setRoomError(ev.error);
      }
    });
    if (authToken) realtime.send({ type: 'room:list' });
    return () => {
      unsub();
      realtime.send({ type: 'room:leave' });
    };
  }, [realtime, authToken]);

  const buildQuestionsForSelection = () => {
    const basePool =
      selectedUnitId === 0
        ? questionPool
        : units
            .filter((u) => u.id === selectedUnitId)
            .flatMap((u) => u.lessons.flatMap((l) => [l.guidedQuestion, ...l.practiceQuestions]));
    const valid = basePool.filter(
      (q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT'
    );
    return generateFreshQuestions(valid).slice(0, questionCount);
  };

  const handleStartSoloGrandPrix = () => {
    const qs = buildQuestionsForSelection();
    if (qs.length === 0) {
      setRoomError('No compatible questions found for this unit.');
      return;
    }
    setSoloRace({ questions: qs, startedAt: Date.now() });
    setSoloAiProgress([0, 0, 0]);
    setCursor(0);
    setCorrectCount(0);
    setStreak(0);
    setScore(0);
    setInputVal('');
    setFeedback('none');
    setClaimedReward(false);
  };

  const handleCreateOnlineRoom = () => {
    if (!authToken) {
      setRoomError('Sign in to host an online race—or hit Solo Nitro Time Trial below!');
      return;
    }
    const generated = buildQuestionsForSelection();
    if (generated.length === 0) {
      setRoomError('No compatible questions found for this unit.');
      return;
    }
    const chosenUnit = units.find((u) => u.id === selectedUnitId);
    realtime.send({
      type: 'room:create',
      courseId: course?.id || 'math_7_8',
      topicLabel: chosenUnit ? chosenUnit.title : `${course?.shortTitle || 'Math'} Grand Prix`,
      isPublic,
      questions: generated,
    });
  };

  const handleBuyNitroTank = async () => {
    if (nitroArmed) return;
    try {
      await onSpendGems(15, 'Grand Prix Nitro Booster');
      soundFx.playNitro();
      setNitroArmed(true);
      setScore((s) => s + 150);
    } catch (err) {
      setRoomError(err instanceof Error ? err.message : 'Need 15 Gems!');
    }
  };

  const activeQuestions = activeRoom?.questions || soloRace?.questions || [];
  if (activeRoom || soloRace) {
    const q = activeQuestions[cursor];
    const finishedSelf = cursor >= activeQuestions.length;

    const handleSubmit = (chosen?: string) => {
      if (!q || feedback !== 'none') return;
      const ans = (chosen ?? inputVal).trim();
      if (!ans) return;
      const ok = checkQuestionAnswer(q, ans);
      const nextStreak = ok ? streak + 1 : 0;
      const pts = ok ? 100 + nextStreak * 20 + (nitroArmed ? 40 : 0) : 0;
      const nextCorrect = ok ? correctCount + 1 : correctCount;
      const nextScore = score + pts;
      setStreak(nextStreak);
      setCorrectCount(nextCorrect);
      setScore(nextScore);
      setFeedback(ok ? 'correct' : 'wrong');
      if (ok) soundFx.playNitro();
      else soundFx.playShieldBreak();

      if (activeRoom) {
        const nextAnswered = cursor + 1;
        realtime.send({
          type: 'room:progress',
          code: activeRoom.code,
          answered: nextAnswered,
          correct: nextCorrect,
          score: nextScore,
          finished: nextAnswered >= activeQuestions.length,
        });
      }
    };

    const handleNext = async () => {
      const nextIdx = cursor + 1;
      setCursor(nextIdx);
      setInputVal('');
      setFeedback('none');
      if (nextIdx >= activeQuestions.length && !claimedReward) {
        setClaimedReward(true);
        soundFx.playVictory();
        await onCompleteMatch({
          score,
          earnedXp: 25 + correctCount * 12,
          earnedGems: 8 + correctCount * 3,
        });
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              realtime.send({ type: 'room:leave' });
              setActiveRoom(null);
              setSoloRace(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-xs font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Leave Track
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {activeRoom && (
              <span className="font-mono-math rounded-full border border-cyan-500/50 bg-cyan-500/15 px-3 py-1 text-xs font-extrabold text-cyan-300">
                CODE: {activeRoom.code}
              </span>
            )}
            <button
              type="button"
              disabled={nitroArmed || userGems < 15}
              onClick={handleBuyNitroTank}
              className="milo-tactile-btn inline-flex items-center gap-1 rounded-xl border-b-2 border-[#0284C7] bg-[#0EA5E9]/20 px-3 py-1 text-xs font-extrabold text-sky-200 disabled:opacity-45"
            >
              <Rocket className="h-3.5 w-3.5" />
              {nitroArmed ? 'Nitro Armed (+40 pts) ✓' : 'Nitro Boost (15 💎)'}
            </button>
          </div>
        </div>

        {/* Animated Highway Canvas */}
        <div className="overflow-hidden rounded-3xl border-2 border-[#38BDF8]/40 bg-[#090d1f] shadow-xl">
          <canvas ref={canvasRef} width={640} height={200} className="block h-auto w-full" />
        </div>

        {activeRoom?.status === 'lobby' && (
          <div className="milo-card space-y-3 rounded-3xl border-emerald-500/40 p-5 text-center">
            <h2 className="text-lg font-extrabold">Grand Prix Lobby ({activeRoom.code})</h2>
            <p className="text-xs text-[var(--milo-text-secondary)]">
              Players joined:{' '}
              {activeRoom.players
                .map(
                  (p) =>
                    `${(CHARACTER_FRAMES[p.characterId] || CHARACTER_FRAMES.milo_classic).badge || '🏎️'} ${p.displayName}`
                )
                .join(', ')}
            </p>
            <button
              type="button"
              onClick={() => realtime.send({ type: 'room:start', code: activeRoom.code })}
              className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-6 py-3 text-sm font-extrabold text-white"
            >
              <Play className="h-4 w-4 fill-current" /> Green Light — Start Race!
            </button>
          </div>
        )}

        {(soloRace || activeRoom?.status === 'playing' || activeRoom?.status === 'finished') &&
          !finishedSelf &&
          q && (
            <div className="milo-card space-y-4 rounded-3xl p-5">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#38BDF8]">
                <span>
                  Lap {cursor + 1} / {activeQuestions.length}
                  {streak >= 2 ? ` • 🔥 ${streak}× HYPER NITRO!` : ''}
                </span>
                <span className="font-mono-math text-emerald-300">Score: {score}</span>
              </div>
              <p className="text-base font-extrabold">{q.prompt}</p>

              {q.choices.length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.choices.map((c, idx) => (
                    <button
                      key={`${q.id}_${idx}`}
                      type="button"
                      disabled={feedback !== 'none'}
                      onClick={() => {
                        setInputVal(c);
                        handleSubmit(c);
                      }}
                      className="milo-tactile-btn rounded-xl border-2 border-b-4 border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-left text-xs font-extrabold hover:border-[#38BDF8]"
                    >
                      {String.fromCharCode(65 + idx)}. {c}
                    </button>
                  ))}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmit();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={inputVal}
                    disabled={feedback !== 'none'}
                    onChange={(e) => setInputVal(e.target.value)}
                    autoFocus
                    className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3.5 py-2.5 text-sm font-bold"
                  />
                  <button
                    type="submit"
                    className="milo-tactile-btn rounded-xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white"
                  >
                    Shift!
                  </button>
                </form>
              )}

              {feedback !== 'none' && (
                <div
                  className={`flex items-center justify-between rounded-2xl border p-3 text-xs font-extrabold ${
                    feedback === 'correct'
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                  }`}
                >
                  <span>
                    {feedback === 'correct' ? (
                      <>
                        <CheckCircle2 className="mr-1 inline h-4 w-4" /> Nitro Surge!
                      </>
                    ) : (
                      <>
                        <XCircle className="mr-1 inline h-4 w-4" /> Answer: {q.correctAnswer}
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="rounded-xl bg-emerald-600 px-4 py-1.5 text-white"
                  >
                    {cursor + 1 >= activeQuestions.length ? 'Cross Finish Line' : 'Next Gate'}
                  </button>
                </div>
              )}
            </div>
          )}

        {finishedSelf && (
          <div className="milo-card space-y-2 rounded-3xl border-amber-400/50 p-5 text-center">
            <Trophy className="mx-auto h-9 w-9 text-amber-400" />
            <h3 className="text-xl font-extrabold">Checkered Flag!</h3>
            <p className="text-sm font-bold text-cyan-300">
              {correctCount}/{activeQuestions.length} Correct • {score} pts • Earned +
              {8 + correctCount * 3} 💎!
            </p>
          </div>
        )}

        {activeRoom && (
          <div className="flex flex-wrap gap-2">
            {QUICK_REACTIONS.map((rx) => (
              <button
                key={rx}
                type="button"
                onClick={() =>
                  realtime.send({ type: 'room:react', code: activeRoom.code, reaction: rx })
                }
                className="rounded-full border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-1 text-xs font-extrabold"
              >
                {rx}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-xs font-extrabold"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Arcade
        </button>
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#38BDF8]">
          <Flame className="h-4 w-4 text-orange-400" /> Turbo Math Grand Prix
        </span>
      </div>

      {roomError && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-300">
          {roomError}
        </div>
      )}

      <div className="milo-card space-y-4 rounded-3xl border-[#2563EB]/40 p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <select
            value={selectedUnitId}
            onChange={(e) => setSelectedUnitId(Number(e.target.value))}
            className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
          >
            <option value={0}>All Units ({course?.shortTitle || 'Course'})</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.title}
              </option>
            ))}
          </select>
          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
          >
            {[5, 8, 12].map((n) => (
              <option key={n} value={n}>
                {n}-Lap Sprint
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="accent-blue-500"
            />
            Public Race Lobby
          </label>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCreateOnlineRoom}
            className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-5 py-3 text-xs font-extrabold text-white"
          >
            <Plus className="h-4 w-4" /> Host Online Friend Race
          </button>
          <button
            type="button"
            onClick={handleStartSoloGrandPrix}
            className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-5 py-3 text-xs font-extrabold text-white"
          >
            <Users className="h-4 w-4" /> Solo Nitro vs 3 AI Racers
          </button>
        </div>
      </div>

      <div className="milo-card space-y-3 rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-emerald-400 uppercase">
            Open Grand Prix Tracks ({displayedRooms.length})
          </span>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (joinCode.trim())
                realtime.send({ type: 'room:join', code: joinCode.trim().toUpperCase() });
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              maxLength={6}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="4-letter code..."
              className="font-mono-math w-36 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1.5 text-xs font-bold uppercase"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white"
            >
              <Send className="h-3.5 w-3.5" /> Join
            </button>
          </form>
        </div>

        {displayedRooms.length === 0 ? (
          <p className="text-xs text-[var(--milo-text-muted)]">
            No live tracks open right now—host a friend race or run Solo Nitro above!
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {displayedRooms.map((rm) => (
              <div
                key={rm.code}
                className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3"
              >
                <div>
                  <div className="text-xs font-extrabold">
                    {rm.topicLabel} <span className="text-cyan-300">[{rm.code}]</span>
                  </div>
                  <div className="text-[11px] text-[var(--milo-text-muted)]">
                    Host: {rm.hostName} • {rm.playerCount} racers
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => realtime.send({ type: 'room:join', code: rm.code })}
                  className="rounded-xl bg-[#2563EB] px-3 py-1.5 text-xs font-extrabold text-white"
                >
                  Race
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

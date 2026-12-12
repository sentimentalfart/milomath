import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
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

interface RoadProp {
  z: number; // 1.0 = far horizon -> 0.0 = player car depth
  lane: number; // 0..3
  kind: 'coin' | 'cone' | 'boost';
}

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
  const [playerLane, setPlayerLane] = useState(1);
  const [mphDisplay, setMphDisplay] = useState(145);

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
  const nitroRef = useRef(nitroArmed);
  const laneRef = useRef(playerLane);
  const roadStateRef = useRef({
    laneFloat: 1,
    props: [] as RoadProp[],
    spawnCd: 0.4,
    flashColor: '' as string,
    flashLife: 0,
    boostSec: 0,
  });

  useEffect(() => {
    racersRef.current = racersForCanvas;
  }, [racersForCanvas]);

  useEffect(() => {
    streakRef.current = streak;
  }, [streak]);

  useEffect(() => {
    nitroRef.current = nitroArmed;
  }, [nitroArmed]);

  useEffect(() => {
    laneRef.current = playerLane;
  }, [playerLane]);

  const steerLane = useCallback((delta: number) => {
    setPlayerLane((l) => Math.max(0, Math.min(3, l + delta)));
  }, []);

  // Keyboard Steering (A/D or ArrowLeft/ArrowRight)
  useEffect(() => {
    if (!activeRoom && !soloRace) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        steerLane(-1);
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        steerLane(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeRoom, soloRace, steerLane]);

  // 60fps OutRun 3D Synthwave Highway Canvas
  useEffect(() => {
    if (!activeRoom && !soloRace) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const CW = 720;
    const CH = 260;
    let raf = 0;
    let scrollZ = 0;
    let last = performance.now();
    let mphTick = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const rs = roadStateRef.current;
      if (rs.boostSec > 0) rs.boostSec = Math.max(0, rs.boostSec - dt);
      if (rs.flashLife > 0) rs.flashLife = Math.max(0, rs.flashLife - dt * 2.5);

      const hasHyper = streakRef.current >= 2 || nitroRef.current || rs.boostSec > 0;
      const speedFactor = hasHyper ? 1.75 : 1.0 + streakRef.current * 0.14;
      scrollZ = (scrollZ + dt * 2.2 * speedFactor) % 1;

      rs.laneFloat += (laneRef.current - rs.laneFloat) * Math.min(1, dt * 14);

      // Spawn road coins, boost pads & cones
      rs.spawnCd -= dt * speedFactor;
      if (rs.spawnCd <= 0) {
        rs.spawnCd = 0.52 + Math.random() * 0.35;
        const rRoll = Math.random();
        rs.props.push({
          z: 1.0,
          lane: Math.floor(Math.random() * 4),
          kind: rRoll > 0.72 ? 'cone' : rRoll > 0.56 ? 'boost' : 'coin',
        });
      }

      // Move road objects & check collisions with car
      for (let i = rs.props.length - 1; i >= 0; i -= 1) {
        const pr = rs.props[i];
        pr.z -= dt * 0.65 * speedFactor;
        if (pr.z <= 0.13 && pr.z >= 0.03 && Math.abs(pr.lane - rs.laneFloat) < 0.45) {
          rs.props.splice(i, 1);
          if (pr.kind === 'coin') {
            soundFx.playGemCollect();
            setScore((s) => s + 25);
            rs.flashColor = 'rgba(250, 204, 21, 0.25)';
            rs.flashLife = 0.7;
          } else if (pr.kind === 'boost') {
            soundFx.playNitro();
            rs.boostSec = 2.4;
            setScore((s) => s + 45);
            rs.flashColor = 'rgba(56, 189, 248, 0.28)';
            rs.flashLife = 0.8;
          } else if (hasHyper) {
            // Hyper Nitro smashes cones for bonus points!
            setScore((s) => s + 15);
            rs.flashColor = 'rgba(56, 189, 248, 0.2)';
            rs.flashLife = 0.5;
          } else {
            soundFx.playShieldBreak();
            setScore((s) => Math.max(0, s - 20));
            rs.flashColor = 'rgba(239, 68, 68, 0.3)';
            rs.flashLife = 0.8;
          }
          continue;
        }
        if (pr.z < -0.05) rs.props.splice(i, 1);
      }

      mphTick += dt;
      if (mphTick >= 0.12) {
        mphTick = 0;
        setMphDisplay(Math.round(135 * speedFactor + Math.sin(now * 0.01) * 4));
      }

      // 1. Synthwave Sky & Glowing Horizon Sun
      const sky = ctx.createLinearGradient(0, 0, 0, 108);
      sky.addColorStop(0, '#09071a');
      sky.addColorStop(1, '#3b0764');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CW, 108);

      const sunY = 82;
      const sunGrad = ctx.createLinearGradient(0, sunY - 40, 0, sunY + 30);
      sunGrad.addColorStop(0, '#fde047');
      sunGrad.addColorStop(1, '#f43f5e');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(CW / 2, sunY, 38, 0, Math.PI * 2);
      ctx.fill();

      // Horizon silhouettes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 102, CW, CH - 102);

      // 2. 3D Perspective Road Trapezoid
      const horizonY = 104;
      const topHalfW = 72;
      const botHalfW = 310;
      const roadXAtZ = (z: number, laneCenter: number) => {
        const depth = 1 - z; // 0 at horizon, 1 at bottom
        const halfW = topHalfW + (botHalfW - topHalfW) * depth;
        const laneNorm = (laneCenter - 1.5) / 2; // -0.75..+0.75
        return CW / 2 + laneNorm * halfW;
      };
      const roadYAtZ = (z: number) => horizonY + (CH - horizonY) * Math.pow(1 - z, 1.35);

      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(CW / 2 - topHalfW, horizonY);
      ctx.lineTo(CW / 2 + topHalfW, horizonY);
      ctx.lineTo(CW / 2 + botHalfW, CH);
      ctx.lineTo(CW / 2 - botHalfW, CH);
      ctx.closePath();
      ctx.fill();

      // Glowing Neon Road Borders
      ctx.strokeStyle = hasHyper ? '#38bdf8' : '#ec4899';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(CW / 2 - topHalfW, horizonY);
      ctx.lineTo(CW / 2 - botHalfW, CH);
      ctx.moveTo(CW / 2 + topHalfW, horizonY);
      ctx.lineTo(CW / 2 + botHalfW, CH);
      ctx.stroke();

      // 3D Lane Dividers & Perspective Stripes
      for (let strip = 0; strip < 10; strip += 1) {
        const zA = (strip / 10 + (1 - scrollZ) * 0.1) % 1;
        const zB = Math.min(1, zA + 0.045);
        const yA = roadYAtZ(zA);
        const yB = roadYAtZ(zB);
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.lineWidth = Math.max(1, (1 - zA) * 3.5);
        for (const div of [0.5, 1.5, 2.5]) {
          ctx.beginPath();
          ctx.moveTo(roadXAtZ(zA, div), yA);
          ctx.lineTo(roadXAtZ(zB, div), yB);
          ctx.stroke();
        }
      }

      // Draw Road Objects sorted far->near
      const sortedProps = [...rs.props].sort((a, b) => b.z - a.z);
      for (const pr of sortedProps) {
        if (pr.z < 0.02 || pr.z > 0.98) continue;
        const px = roadXAtZ(pr.z, pr.lane);
        const py = roadYAtZ(pr.z);
        const scale = 0.28 + (1 - pr.z) * 0.95;
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(scale, scale);
        if (pr.kind === 'coin') {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(0, -10, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#713f12';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('★', 0, -6);
        } else if (pr.kind === 'boost') {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(-16, -6, 32, 10);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('⚡', 0, 2);
        } else {
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(0, -22);
          ctx.lineTo(12, 0);
          ctx.lineTo(-12, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Player Supercar in Foreground
      const carX = roadXAtZ(0.08, rs.laneFloat);
      const carY = CH - 34;
      ctx.save();
      ctx.translate(carX, carY);
      if (hasHyper) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.beginPath();
        ctx.ellipse(-12, 14, 7, 14 + Math.sin(now * 0.05) * 4, 0, 0, Math.PI * 2);
        ctx.ellipse(12, 14, 7, 14 + Math.sin(now * 0.05) * 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(-26, 8);
      ctx.lineTo(-20, -14);
      ctx.lineTo(20, -14);
      ctx.lineTo(26, 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-15, -11, 30, 9);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-22, 3, 10, 4);
      ctx.fillRect(12, 3, 10, 4);
      ctx.restore();

      // Top Mini-Progress Tracker Bar (All 4 Racers)
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.fillRect(14, 10, CW - 28, 34);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.strokeRect(14, 10, CW - 28, 34);
      const list = racersRef.current;
      list.forEach((r, idx) => {
        const px = 30 + Math.min(1, r.pct) * (CW - 88);
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(px, 27, idx === 0 ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();
      });

      if (rs.flashLife > 0) {
        ctx.fillStyle = rs.flashColor;
        ctx.fillRect(0, 0, CW, CH);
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
      roadStateRef.current.boostSec = 4;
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
      if (ok) {
        soundFx.playNitro();
        roadStateRef.current.boostSec = 2.0;
      } else {
        soundFx.playShieldBreak();
      }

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
            <span className="font-mono-math rounded-full bg-purple-500/20 px-3 py-1 text-xs font-extrabold text-purple-200">
              {mphDisplay} MPH
            </span>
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

        {/* 3D OutRun Synthwave Highway Canvas + Steer Controls */}
        <div className="space-y-2">
          <div className="overflow-hidden rounded-3xl border-2 border-[#38BDF8]/40 bg-[#09071a] shadow-2xl">
            <canvas ref={canvasRef} width={720} height={260} className="block h-auto w-full" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => steerLane(-1)}
              className="milo-tactile-btn flex flex-1 items-center justify-center gap-1 rounded-xl border-b-4 border-slate-700 bg-[var(--milo-surface)] py-2 text-xs font-extrabold"
            >
              <ChevronLeft className="h-4 w-4" /> Steer Left (A / ←)
            </button>
            <span className="hidden text-[11px] font-bold text-[var(--milo-text-muted)] sm:inline">
              Grab ★ Coins &amp; ⚡ Pads, Dodge Cones!
            </span>
            <button
              type="button"
              onClick={() => steerLane(1)}
              className="milo-tactile-btn flex flex-1 items-center justify-center gap-1 rounded-xl border-b-4 border-slate-700 bg-[var(--milo-surface)] py-2 text-xs font-extrabold"
            >
              Steer Right (D / →) <ChevronRight className="h-4 w-4" />
            </button>
          </div>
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
          <Flame className="h-4 w-4 text-orange-400" /> Turbo Neon Highway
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
            <Users className="h-4 w-4" /> Solo Neon Highway vs 3 AI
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
            No live tracks open right now—host a friend race or run Solo Neon Highway above!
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

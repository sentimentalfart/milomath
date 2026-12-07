import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  FastForward,
  Heart,
  Play,
  Shield,
  Snowflake,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import { soundFx } from '../../engine/soundFx';
import type { GameLeaderboardEntry, MathQuestion } from '../../types/models';
import { MathReviveGate } from '../MathReviveGate';

type TowerKind = 'archer' | 'frost' | 'tesla' | 'mortar';

interface TowerDef {
  kind: TowerKind;
  name: string;
  cost: number;
  range: number;
  damage: number;
  cooldown: number;
  color: string;
  emoji: string;
}

const TOWER_DEFS: TowerDef[] = [
  {
    kind: 'archer',
    name: 'Dart Archer',
    cost: 60,
    range: 105,
    damage: 16,
    cooldown: 0.45,
    color: '#10b981',
    emoji: '🏹',
  },
  {
    kind: 'frost',
    name: 'Frost Cannon',
    cost: 90,
    range: 95,
    damage: 14,
    cooldown: 0.75,
    color: '#38bdf8',
    emoji: '❄️',
  },
  {
    kind: 'tesla',
    name: 'Tesla Coil',
    cost: 130,
    range: 115,
    damage: 28,
    cooldown: 0.65,
    color: '#facc15',
    emoji: '⚡',
  },
  {
    kind: 'mortar',
    name: 'Mortar Forge',
    cost: 160,
    range: 155,
    damage: 46,
    cooldown: 1.25,
    color: '#f97316',
    emoji: '🔥',
  },
];

const WAYPOINTS = [
  { x: 0, y: 85 },
  { x: 165, y: 85 },
  { x: 165, y: 275 },
  { x: 355, y: 275 },
  { x: 355, y: 95 },
  { x: 525, y: 95 },
  { x: 525, y: 255 },
  { x: 640, y: 255 },
];

interface PlacedTower {
  id: number;
  kind: TowerKind;
  x: number;
  y: number;
  level: number;
  cd: number;
}

interface EnemyUnit {
  x: number;
  y: number;
  wpIdx: number;
  hp: number;
  maxHp: number;
  speed: number;
  slowTimer: number;
  color: string;
  rewardGold: number;
}

interface Bullet {
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  life: number;
}

function distToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function pickSupplyQuestion(pool: MathQuestion[]): MathQuestion {
  const usable = pool.filter((q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT');
  if (usable.length > 0) {
    return generateFreshQuestions([usable[Math.floor(Math.random() * usable.length)]])[0];
  }
  const a = 6 + Math.floor(Math.random() * 12);
  const b = 7 + Math.floor(Math.random() * 8);
  return {
    id: `td_${Date.now()}`,
    unitId: 1,
    lessonId: 'td',
    standardCode: 'MATH.TD',
    domain: 'NUMERICAL_REASONING',
    prompt: `Compute Gold Supply Drop: ${a} × ${b}`,
    kind: 'MULTIPLE_CHOICE',
    choices: [String(a * b), String(a * b + 6), String(a * b - 5), String((a + 1) * b)].sort(
      () => Math.random() - 0.5
    ),
    correctAnswer: String(a * b),
    secondaryChoices: [],
    hint1: 'Multiply cleanly.',
    hint2: `Around ${a * b}.`,
    stepByStepExplanation: [`${a} × ${b} = ${a * b}.`],
    visualType: 'NONE',
    visualConfig: {},
    points: 20,
    allowCalculator: false,
  };
}

export function MathTowerDefense({
  questionPool,
  userGems,
  leaderboard,
  onSpendGems,
  onCreditRewards,
  onExit,
}: {
  questionPool: MathQuestion[];
  userGems: number;
  leaderboard: GameLeaderboardEntry[];
  onSpendGems: (amount: number, reason: string) => Promise<void>;
  onCreditRewards: (payload: {
    score: number;
    revivesCompleted: number;
    earnedXp: number;
    earnedGems: number;
  }) => Promise<void>;
  onExit: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gold, setGold] = useState(140);
  const [lives, setLives] = useState(15);
  const [wave, setWave] = useState(0);
  const [waveRunning, setWaveRunning] = useState(false);
  const [speedMult, setSpeedMult] = useState<1 | 2>(1);
  const [selectedKind, setSelectedKind] = useState<TowerKind>('archer');
  const [overchargeSec, setOverchargeSec] = useState(0);
  const [revives, setRevives] = useState(0);
  const [showRevive, setShowRevive] = useState(false);
  const [supplyQ, setSupplyQ] = useState<MathQuestion | null>(null);
  const [supplyInput, setSupplyInput] = useState('');
  const [supplyFeedback, setSupplyFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [toast, setToast] = useState<string | null>(null);

  const engineRef = useRef({
    towers: [] as PlacedTower[],
    enemies: [] as EnemyUnit[],
    bullets: [] as Bullet[],
    spawnQueue: 0,
    spawnTimer: 0,
    waveNum: 0,
    gold: 140,
    lives: 15,
    speedMult: 1 as 1 | 2,
    overchargeSec: 0,
    paused: false,
    nextTowerId: 1,
    revives: 0,
    pendingFreeze: false,
  });

  useEffect(() => {
    engineRef.current.speedMult = speedMult;
  }, [speedMult]);

  useEffect(() => {
    engineRef.current.paused = showRevive || Boolean(supplyQ);
  }, [showRevive, supplyQ]);

  const showBanner = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((c) => (c === msg ? null : c)), 2200);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();
    let hudSync = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const rawDt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = engineRef.current;
      const dt = st.paused ? 0 : rawDt * st.speedMult;

      if (dt > 0) {
        if (st.pendingFreeze) {
          st.pendingFreeze = false;
          for (const en of st.enemies) {
            en.slowTimer = 5.0;
            en.hp -= 35;
          }
        }
        if (st.overchargeSec > 0) st.overchargeSec = Math.max(0, st.overchargeSec - dt);

        // Spawn wave enemies
        if (st.spawnQueue > 0) {
          st.spawnTimer -= dt;
          if (st.spawnTimer <= 0) {
            st.spawnQueue -= 1;
            st.spawnTimer = Math.max(0.32, 0.9 - st.waveNum * 0.04);
            const hpScale = 44 + st.waveNum * 28 + st.waveNum * st.waveNum * 2;
            const palette = ['#ef4444', '#f97316', '#a855f7', '#ec4899'];
            st.enemies.push({
              x: WAYPOINTS[0].x,
              y: WAYPOINTS[0].y,
              wpIdx: 1,
              hp: hpScale,
              maxHp: hpScale,
              speed: 62 + Math.min(70, st.waveNum * 4),
              slowTimer: 0,
              color: palette[st.waveNum % palette.length],
              rewardGold: 12 + Math.floor(st.waveNum * 1.5),
            });
          }
        }

        // Move enemies along winding road
        for (let i = st.enemies.length - 1; i >= 0; i -= 1) {
          const en = st.enemies[i];
          if (en.slowTimer > 0) en.slowTimer = Math.max(0, en.slowTimer - dt);
          const spd = en.slowTimer > 0 ? en.speed * 0.45 : en.speed;
          const target = WAYPOINTS[en.wpIdx];
          if (!target) {
            st.enemies.splice(i, 1);
            st.lives = Math.max(0, st.lives - 1);
            soundFx.playShieldBreak();
            if (st.lives === 0) {
              st.enemies.length = 0;
              st.spawnQueue = 0;
              setLives(0);
              setWaveRunning(false);
              setShowRevive(true);
              break;
            }
            continue;
          }
          const dx = target.x - en.x;
          const dy = target.y - en.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= spd * dt + 2) {
            en.x = target.x;
            en.y = target.y;
            en.wpIdx += 1;
          } else {
            en.x += (dx / dist) * spd * dt;
            en.y += (dy / dist) * spd * dt;
          }
        }

        // Towers target & fire
        const fireMult = st.overchargeSec > 0 ? 2.1 : 1;
        for (const tw of st.towers) {
          tw.cd = Math.max(0, tw.cd - dt * fireMult);
          if (tw.cd > 0) continue;
          const def = TOWER_DEFS.find((d) => d.kind === tw.kind) || TOWER_DEFS[0];
          const range = def.range + (tw.level - 1) * 18;
          const target = st.enemies.find((e) => Math.hypot(e.x - tw.x, e.y - tw.y) <= range);
          if (!target) continue;

          tw.cd = def.cooldown;
          const dmg = Math.round(def.damage * (1 + (tw.level - 1) * 0.45));
          target.hp -= dmg;
          if (tw.kind === 'frost') target.slowTimer = 2.4;
          if (tw.kind === 'mortar') {
            for (const other of st.enemies) {
              if (other !== target && Math.hypot(other.x - target.x, other.y - target.y) < 48) {
                other.hp -= Math.round(dmg * 0.55);
              }
            }
          }
          st.bullets.push({
            x: tw.x,
            y: tw.y,
            tx: target.x,
            ty: target.y,
            color: def.color,
            life: 0.14,
          });
          soundFx.playTowerShot();
        }

        // Remove defeated enemies
        for (let i = st.enemies.length - 1; i >= 0; i -= 1) {
          if (st.enemies[i].hp <= 0) {
            st.gold += st.enemies[i].rewardGold;
            st.enemies.splice(i, 1);
          }
        }

        // Decay projectile tracers
        for (let i = st.bullets.length - 1; i >= 0; i -= 1) {
          st.bullets[i].life -= dt;
          if (st.bullets[i].life <= 0) st.bullets.splice(i, 1);
        }

        // Wave cleared check
        if (st.spawnQueue === 0 && st.enemies.length === 0 && st.waveNum > 0 && hudSync > 0.25) {
          setWaveRunning((wasRunning) => {
            if (wasRunning) {
              st.gold += 35;
              soundFx.playVictory();
              void onCreditRewards({
                score: st.waveNum,
                revivesCompleted: st.revives,
                earnedXp: 25,
                earnedGems: 8,
              });
            }
            return false;
          });
        }

        hudSync += rawDt;
        if (hudSync > 0.12) {
          hudSync = 0;
          setGold(st.gold);
          setLives(st.lives);
          setOverchargeSec(Math.ceil(st.overchargeSec));
        }
      }

      // Render Meadow Valley
      ctx.fillStyle = '#0f291e';
      ctx.fillRect(0, 0, 640, 360);

      // Subtle grass grid tiles
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= 640; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 360);
        ctx.stroke();
      }
      for (let gy = 0; gy <= 360; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(640, gy);
        ctx.stroke();
      }

      // Winding Fortified Road
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 42;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      WAYPOINTS.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      WAYPOINTS.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Placed Towers
      for (const tw of st.towers) {
        const def = TOWER_DEFS.find((d) => d.kind === tw.kind) || TOWER_DEFS[0];
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath();
        ctx.arc(tw.x, tw.y, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = def.color;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(def.emoji, tw.x, tw.y);
        if (tw.level > 1) {
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText(`★${tw.level}`, tw.x, tw.y - 21);
        }
      }

      // Draw Enemies + Health Bars
      for (const en of st.enemies) {
        ctx.fillStyle = en.slowTimer > 0 ? '#38bdf8' : en.color;
        ctx.beginPath();
        ctx.arc(en.x, en.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(en.x - 14, en.y - 20, 28, 4);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(en.x - 14, en.y - 20, Math.max(0, 28 * (en.hp / en.maxHp)), 4);
      }

      // Draw Projectiles
      for (const b of st.bullets) {
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.tx, b.ty);
        ctx.stroke();
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [onCreditRewards]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 640;
    const y = ((e.clientY - rect.top) / rect.height) * 360;
    const st = engineRef.current;

    // Check existing tower upgrade
    const existing = st.towers.find((t) => Math.hypot(t.x - x, t.y - y) < 22);
    if (existing) {
      const upgCost = existing.level * 70;
      if (existing.level >= 3) {
        showBanner('Tower already at Max Level 3!');
        return;
      }
      if (st.gold < upgCost) {
        showBanner(`Need ${upgCost} Gold to upgrade!`);
        return;
      }
      st.gold -= upgCost;
      existing.level += 1;
      setGold(st.gold);
      soundFx.playGift();
      showBanner(`Upgraded tower to Level ${existing.level}!`);
      return;
    }

    // Ensure not on the road
    for (let i = 0; i < WAYPOINTS.length - 1; i += 1) {
      if (
        distToSegment(
          x,
          y,
          WAYPOINTS[i].x,
          WAYPOINTS[i].y,
          WAYPOINTS[i + 1].x,
          WAYPOINTS[i + 1].y
        ) < 32
      ) {
        showBanner('Cannot build directly on the road!');
        return;
      }
    }

    const def = TOWER_DEFS.find((d) => d.kind === selectedKind) || TOWER_DEFS[0];
    if (st.gold < def.cost) {
      showBanner(`Need ${def.cost} Gold—tap Math Supply Drop (+75 Gold)!`);
      return;
    }
    st.gold -= def.cost;
    st.towers.push({ id: st.nextTowerId++, kind: def.kind, x, y, level: 1, cd: 0 });
    setGold(st.gold);
    soundFx.playChessMove();
  };

  const handleStartWave = () => {
    if (waveRunning) return;
    const st = engineRef.current;
    st.waveNum += 1;
    st.spawnQueue = 6 + st.waveNum * 3;
    st.spawnTimer = 0.2;
    setWave(st.waveNum);
    setWaveRunning(true);
  };

  const handleGemPower = async (kind: 'freeze' | 'overcharge') => {
    const cost = kind === 'freeze' ? 15 : 20;
    try {
      await onSpendGems(cost, `Tower Defense ${kind}`);
      soundFx.playGemSpend();
      if (kind === 'freeze') {
        engineRef.current.pendingFreeze = true;
        showBanner('❄️ Orbital Freeze Nova struck all enemies!');
      } else {
        engineRef.current.overchargeSec = 12;
        setOverchargeSec(12);
        showBanner('⚡ 2× Tower Overcharge active for 12s!');
      }
    } catch (err) {
      showBanner(err instanceof Error ? err.message : 'Not enough Gems!');
    }
  };

  const handleCheckSupply = (chosen?: string) => {
    if (!supplyQ || supplyFeedback !== 'none') return;
    const ans = (chosen ?? supplyInput).trim();
    if (!ans) return;
    const ok = checkQuestionAnswer(supplyQ, ans);
    setSupplyFeedback(ok ? 'correct' : 'wrong');
    if (ok) {
      engineRef.current.gold += 75;
      setGold(engineRef.current.gold);
      soundFx.playGift();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-xs font-extrabold"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Arcade
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-300">
            <Coins className="h-3.5 w-3.5" /> {gold} Gold
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-extrabold text-rose-300">
            <Heart className="h-3.5 w-3.5" /> {lives} Lives
          </span>
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300">
            Wave {wave}
          </span>
          <button
            type="button"
            onClick={() => setSpeedMult((s) => (s === 1 ? 2 : 1))}
            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-extrabold ${
              speedMult === 2
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-[var(--milo-border)] bg-[var(--milo-surface)]'
            }`}
          >
            <FastForward className="h-3.5 w-3.5" /> {speedMult}×
          </button>
        </div>
      </div>

      {/* Tower Picker + Supply Drop + Gem Powers */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface)] p-3">
        <div className="flex flex-wrap gap-1.5">
          {TOWER_DEFS.map((t) => (
            <button
              key={t.kind}
              type="button"
              onClick={() => setSelectedKind(t.kind)}
              className={`rounded-xl border px-2.5 py-1.5 text-xs font-extrabold ${
                selectedKind === t.kind
                  ? 'border-[#38BDF8] bg-[#2563EB]/25 text-white'
                  : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]'
              }`}
            >
              {t.emoji} {t.name} ({t.cost}g)
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSupplyQ(pickSupplyQuestion(questionPool));
              setSupplyInput('');
              setSupplyFeedback('none');
            }}
            className="milo-tactile-btn inline-flex items-center gap-1 rounded-xl border-b-4 border-[#B45309] bg-[#F59E0B] px-3 py-1.5 text-xs font-extrabold text-slate-950"
          >
            <Sparkles className="h-3.5 w-3.5" /> Math Drop (+75g)
          </button>
          <button
            type="button"
            disabled={userGems < 15 || !waveRunning}
            onClick={() => handleGemPower('freeze')}
            className="inline-flex items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/15 px-2.5 py-1.5 text-xs font-extrabold text-sky-200 disabled:opacity-45"
          >
            <Snowflake className="h-3.5 w-3.5" /> Freeze (15💎)
          </button>
          <button
            type="button"
            disabled={userGems < 20 || overchargeSec > 0}
            onClick={() => handleGemPower('overcharge')}
            className="inline-flex items-center gap-1 rounded-xl border border-purple-400/50 bg-purple-500/15 px-2.5 py-1.5 text-xs font-extrabold text-purple-200 disabled:opacity-45"
          >
            <Zap className="h-3.5 w-3.5" />{' '}
            {overchargeSec > 0 ? `${overchargeSec}s` : '2× Rate (20💎)'}
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-center text-xs font-extrabold text-emerald-300">
          {toast}
        </div>
      )}

      {/* Map Canvas */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-emerald-500/40 bg-[#0f291e] shadow-2xl">
        <canvas
          ref={canvasRef}
          width={640}
          height={360}
          onClick={handleCanvasClick}
          className="block h-auto w-full cursor-crosshair"
        />

        {supplyQ && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
            <div className="milo-card w-full max-w-md space-y-3 rounded-2xl border-amber-400 p-4">
              <div className="text-xs font-extrabold text-amber-300">
                MATH SUPPLY DROP (+75 GOLD)
              </div>
              <p className="text-sm font-extrabold">{supplyQ.prompt}</p>
              {supplyQ.choices.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {supplyQ.choices.map((c, idx) => (
                    <button
                      key={`${supplyQ.id}_${idx}`}
                      type="button"
                      disabled={supplyFeedback !== 'none'}
                      onClick={() => {
                        setSupplyInput(c);
                        handleCheckSupply(c);
                      }}
                      className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-left text-xs font-extrabold hover:border-amber-400"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleCheckSupply();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={supplyInput}
                    disabled={supplyFeedback !== 'none'}
                    onChange={(e) => setSupplyInput(e.target.value)}
                    autoFocus
                    className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-amber-500 px-3 py-2 text-xs font-extrabold text-slate-950"
                  >
                    Drop
                  </button>
                </form>
              )}

              {supplyFeedback !== 'none' && (
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span
                    className={supplyFeedback === 'correct' ? 'text-emerald-300' : 'text-rose-300'}
                  >
                    {supplyFeedback === 'correct' ? (
                      <>
                        <CheckCircle2 className="mr-1 inline h-4 w-4" /> +75 Gold Dropped!
                      </>
                    ) : (
                      <>
                        <XCircle className="mr-1 inline h-4 w-4" /> Answer: {supplyQ.correctAnswer}
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSupplyQ(null)}
                    className="rounded-xl bg-[#2563EB] px-3 py-1.5 text-white"
                  >
                    Back to Defense
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-[var(--milo-text-muted)]">
          Tap grass to place a tower • Tap an existing tower to upgrade ★
        </span>
        <button
          type="button"
          disabled={waveRunning}
          onClick={handleStartWave}
          className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-45"
        >
          <Play className="h-4 w-4 fill-current" />
          {waveRunning ? `Wave ${wave} In Progress...` : `Send Wave ${wave + 1}`}
        </button>
      </div>

      {leaderboard.length > 0 && (
        <div className="milo-card space-y-2 rounded-3xl p-4">
          <div className="text-xs font-extrabold text-emerald-400 uppercase">
            <Shield className="mr-1 inline h-3.5 w-3.5" /> Highest Wave Records
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {leaderboard.slice(0, 4).map((r, i) => (
              <div
                key={r.userId}
                className="flex items-center justify-between rounded-xl bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
              >
                <span>
                  #{i + 1} {r.displayName}
                </span>
                <span className="font-mono-math text-emerald-300">Wave {r.bestScore}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showRevive && (
        <MathReviveGate
          questionPool={questionPool}
          requiredCount={5}
          reasonTitle={`Bastion Breached on Wave ${wave}!`}
          subtitle="Solve 5 fresh math problems to restore 10 Base Lives and push to a new record!"
          onReviveComplete={() => {
            setShowRevive(false);
            engineRef.current.lives = 10;
            engineRef.current.revives += 1;
            setLives(10);
            setRevives(engineRef.current.revives);
            void revives;
          }}
        />
      )}
    </div>
  );
}

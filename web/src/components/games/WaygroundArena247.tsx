import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Flame,
  Shield,
  Sparkles,
  Swords,
  Timer,
  XCircle,
} from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import type { MiloRealtimeClient } from '../../engine/realtimeClient';
import type { BossRaidState, GoldRushState, MathQuestion } from '../../types/models';
import { MathReviveGate } from '../MathReviveGate';

const DEFAULT_BOSS: BossRaidState = {
  level: 1,
  name: 'Glacier Golem',
  emoji: '🧊',
  motto: 'Crack the ice with crisp mental math!',
  maxHp: 240,
  hp: 240,
  defeatedCount: 0,
  recentHits: [],
  topContributors: [],
};

const DEFAULT_GOLD_RUSH: GoldRushState = {
  roundId: 1,
  endsAt: Date.now() + 180_000,
  secondsRemaining: 180,
  leaderboard: [],
  lastWinners: [],
};

function pickOneQuestion(pool: MathQuestion[]): MathQuestion {
  const usable = pool.filter((q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT');
  const source = usable.length > 0 ? usable : pool;
  if (source.length === 0) {
    const a = 4 + Math.floor(Math.random() * 9);
    const b = 5 + Math.floor(Math.random() * 8);
    return {
      id: `wg_${Date.now()}`,
      unitId: 1,
      lessonId: 'arena',
      standardCode: 'MATH.ARENA',
      domain: 'NUMERICAL_REASONING',
      prompt: `What is ${a} × ${b}?`,
      kind: 'MULTIPLE_CHOICE',
      choices: [String(a * b), String(a * b + 4), String(a * b - 3), String((a + 1) * b)].sort(
        () => Math.random() - 0.5
      ),
      correctAnswer: String(a * b),
      secondaryChoices: [],
      hint1: `Multiply ${a} groups of ${b}.`,
      hint2: `Close to ${a * b}.`,
      stepByStepExplanation: [`${a} × ${b} = ${a * b}.`],
      visualType: 'NONE',
      visualConfig: {},
      points: 20,
      allowCalculator: false,
    };
  }
  const picked = source[Math.floor(Math.random() * source.length)];
  return generateFreshQuestions([picked])[0];
}

export function WaygroundArena247({
  initialMode,
  questionPool,
  authToken,
  realtime,
  initialBoss,
  initialGoldRush,
  onCreditRewards,
  onExit,
}: {
  initialMode: 'boss' | 'goldrush';
  questionPool: MathQuestion[];
  authToken: string | null;
  realtime: MiloRealtimeClient;
  initialBoss?: BossRaidState;
  initialGoldRush?: GoldRushState;
  onCreditRewards: (payload: {
    gameId: 'boss_raid' | 'gold_rush';
    score: number;
    revivesCompleted: number;
    earnedXp: number;
    earnedGems: number;
  }) => Promise<void>;
  onExit: () => void;
}) {
  const [mode, setMode] = useState<'boss' | 'goldrush'>(initialMode);
  const [boss, setBoss] = useState<BossRaidState>(initialBoss || DEFAULT_BOSS);
  const [goldRush, setGoldRush] = useState<GoldRushState>(initialGoldRush || DEFAULT_GOLD_RUSH);

  // Boss Raid state
  const [shields, setShields] = useState(3);
  const [bossDmgTotal, setBossDmgTotal] = useState(0);
  const [bossRevives, setBossRevives] = useState(0);
  const [bossQ, setBossQ] = useState<MathQuestion>(() => pickOneQuestion(questionPool));
  const [bossInput, setBossInput] = useState('');
  const [bossFeedback, setBossFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [bossBanner, setBossBanner] = useState<string | null>(null);
  const [needRevive, setNeedRevive] = useState(false);

  // Gold Rush state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [localGold, setLocalGold] = useState(0);
  const [goldRevives, setGoldRevives] = useState(0);
  const [vaultPromptQ, setVaultPromptQ] = useState<MathQuestion | null>(null);
  const [vaultAnswer, setVaultAnswer] = useState('');
  const [goldCountdown, setGoldCountdown] = useState(180);

  const keysRef = useRef({ up: false, down: false, left: false, right: false });
  const goldStateRef = useRef({
    px: 320,
    py: 180,
    invulnSeconds: 0,
    paused: false,
    vaultX: 120,
    vaultY: 95,
    enemies: [
      { x: 180, y: 120, vx: 135, vy: 95 },
      { x: 470, y: 240, vx: -145, vy: 110 },
      { x: 310, y: 60, vx: 110, vy: -125 },
    ],
  });

  useEffect(() => {
    goldStateRef.current.paused = Boolean(vaultPromptQ) || needRevive || mode !== 'goldrush';
  }, [vaultPromptQ, needRevive, mode]);

  useEffect(() => {
    const unsub = realtime.subscribe((ev) => {
      if (ev.type === 'hello' && ev.overview) {
        const ov = ev.overview as { boss?: BossRaidState; goldRush?: GoldRushState };
        if (ov.boss) setBoss(ov.boss);
        if (ov.goldRush) setGoldRush(ov.goldRush);
      }
      if (ev.type === 'boss:state' && ev.boss) {
        setBoss(ev.boss as BossRaidState);
      }
      if (ev.type === 'boss:defeated' && ev.boss) {
        setBoss(ev.boss as BossRaidState);
        setBossBanner(
          `${String(ev.finisherName || 'Raider')} defeated ${String(ev.defeatedName || 'Boss')}! +5 💎`
        );
        void onCreditRewards({
          gameId: 'boss_raid',
          score: bossDmgTotal + 50,
          revivesCompleted: 0,
          earnedXp: 20,
          earnedGems: 5,
        });
      }
      if (ev.type === 'boss:shockwave' && mode === 'boss' && !needRevive) {
        setShields((prev) => {
          const next = Math.max(0, prev - 1);
          if (next === 0) {
            setNeedRevive(true);
          }
          return next;
        });
      }
      if (ev.type === 'goldrush:state' && ev.goldRush) {
        setGoldRush(ev.goldRush as GoldRushState);
      }
    });
    return () => unsub();
  }, [realtime, mode, needRevive, onCreditRewards, bossDmgTotal]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setGoldCountdown(Math.max(0, Math.ceil((goldRush.endsAt - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [goldRush.endsAt]);

  // Gold Rush 60fps Canvas Loop
  useEffect(() => {
    if (mode !== 'goldrush') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keysRef.current.up = true;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keysRef.current.down = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keysRef.current.up = false;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keysRef.current.down = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const st = goldStateRef.current;
      if (st.invulnSeconds > 0) {
        st.invulnSeconds = Math.max(0, st.invulnSeconds - dt);
      }
      if (!st.paused) {
        const dx = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
        const dy = (keysRef.current.down ? 1 : 0) - (keysRef.current.up ? 1 : 0);
        st.px = Math.max(22, Math.min(618, st.px + dx * 240 * dt));
        st.py = Math.max(22, Math.min(338, st.py + dy * 240 * dt));

        for (const en of st.enemies) {
          en.x += en.vx * dt;
          en.y += en.vy * dt;
          if (en.x < 24 || en.x > 616) en.vx *= -1;
          if (en.y < 24 || en.y > 336) en.vy *= -1;

          const distEnemy = Math.hypot(st.px - en.x, st.py - en.y);
          if (distEnemy < 28 && st.invulnSeconds <= 0) {
            st.paused = true;
            setNeedRevive(true);
            break;
          }
        }

        const distVault = Math.hypot(st.px - st.vaultX, st.py - st.vaultY);
        if (distVault < 30 && !st.paused) {
          st.paused = true;
          st.vaultX = 48 + Math.random() * 540;
          st.vaultY = 48 + Math.random() * 260;
          setVaultAnswer('');
          setVaultPromptQ(pickOneQuestion(questionPool));
        }
      }

      // Draw Arena
      ctx.fillStyle = '#081326';
      ctx.fillRect(0, 0, 640, 360);

      // Grid lines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= 640; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 360);
        ctx.stroke();
      }
      for (let y = 0; y <= 360; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(640, y);
        ctx.stroke();
      }

      // Gold Vault Target
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(st.vaultX, st.vaultY, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffbeb';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💰', st.vaultX, st.vaultY + 1);

      // Whirlwind Hazards
      for (const en of st.enemies) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(en.x, en.y, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#082f49';
        ctx.fillText('❄️', en.x, en.y + 1);
      }

      // Player Milo Avatar
      const blink = st.invulnSeconds > 0 && Math.floor(st.invulnSeconds * 12) % 2 === 0;
      if (!blink) {
        ctx.fillStyle = st.invulnSeconds > 0 ? '#34d399' : '#2563eb';
        ctx.beginPath();
        ctx.arc(st.px, st.py, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillText('🦊', st.px, st.py + 1);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [mode, questionPool]);

  const submitBossAttack = (chosen?: string) => {
    if (bossFeedback !== 'none') return;
    const ans = (chosen ?? bossInput).trim();
    if (!ans) return;
    const ok = checkQuestionAnswer(bossQ, ans);
    setBossFeedback(ok ? 'correct' : 'wrong');

    if (ok) {
      const dmg = 25;
      setBossDmgTotal((d) => d + dmg);
      if (authToken) {
        realtime.send({ type: 'boss:hit', damage: dmg, correct: true });
      } else {
        setBoss((prev) => {
          const nextHp = Math.max(0, prev.hp - dmg);
          if (nextHp === 0) {
            return {
              ...prev,
              level: prev.level + 1,
              maxHp: prev.maxHp + 80,
              hp: prev.maxHp + 80,
              defeatedCount: prev.defeatedCount + 1,
            };
          }
          return { ...prev, hp: nextHp };
        });
      }
      void onCreditRewards({
        gameId: 'boss_raid',
        score: bossDmgTotal + dmg,
        revivesCompleted: 0,
        earnedXp: 12,
        earnedGems: 2,
      });
    } else {
      setShields((prev) => {
        const next = Math.max(0, prev - 1);
        if (next === 0) setNeedRevive(true);
        return next;
      });
    }
  };

  const nextBossQuestion = () => {
    setBossQ(pickOneQuestion(questionPool));
    setBossInput('');
    setBossFeedback('none');
  };

  const handleVaultAnswer = async (chosen?: string) => {
    if (!vaultPromptQ) return;
    const ans = (chosen ?? vaultAnswer).trim();
    if (!ans) return;
    const ok = checkQuestionAnswer(vaultPromptQ, ans);
    const gain = ok ? 60 : 15;
    setLocalGold((g) => g + gain);
    setVaultPromptQ(null);
    goldStateRef.current.invulnSeconds = 1.8;

    if (authToken) {
      realtime.send({ type: 'goldrush:score', deltaGold: gain, revivesDelta: 0 });
    }
    if (ok) {
      await onCreditRewards({
        gameId: 'gold_rush',
        score: localGold + gain,
        revivesCompleted: 0,
        earnedXp: 10,
        earnedGems: 3,
      });
    }
  };

  const bossHpPct = useMemo(
    () => Math.max(0, Math.min(100, Math.round((boss.hp / Math.max(1, boss.maxHp)) * 100))),
    [boss.hp, boss.maxHp]
  );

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

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode('boss')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold ${
              mode === 'boss'
                ? 'border-[#EF4444] bg-[#EF4444] text-white'
                : 'border-[var(--milo-border)] bg-[var(--milo-surface)]'
            }`}
          >
            <Swords className="h-3.5 w-3.5" /> 24/7 Boss Raid
          </button>
          <button
            type="button"
            onClick={() => setMode('goldrush')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold ${
              mode === 'goldrush'
                ? 'border-[#F59E0B] bg-[#F59E0B] text-slate-950'
                : 'border-[var(--milo-border)] bg-[var(--milo-surface)]'
            }`}
          >
            <Coins className="h-3.5 w-3.5" /> 24/7 Gold Rush
          </button>
        </div>
      </div>

      {!authToken && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-200">
          Playing in Solo Mode — Sign in to link attacks &amp; Gold directly into the 24/7 shared
          server world!
        </div>
      )}

      {mode === 'boss' ? (
        <div className="space-y-4">
          {/* Live Boss Banner */}
          <div className="milo-card space-y-3 rounded-3xl border-rose-500/50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-500/15 text-3xl">
                  {boss.emoji}
                </span>
                <div>
                  <div className="text-xs font-extrabold text-rose-400 uppercase">
                    24/7 SERVER BOSS • LEVEL {boss.level}
                  </div>
                  <h2 className="text-xl font-extrabold">{boss.name}</h2>
                  <p className="text-xs text-[var(--milo-text-secondary)]">{boss.motto}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-2xl border border-blue-500/40 bg-blue-500/15 px-3 py-1.5 text-xs font-extrabold text-blue-300">
                <Shield className="h-4 w-4" /> Shields: {shields}/3 ({bossRevives} revives)
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs font-extrabold">
                <span>Boss HP</span>
                <span className="font-mono-math text-rose-300">
                  {boss.hp} / {boss.maxHp}
                </span>
              </div>
              <div className="h-4 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-600 to-amber-500 transition-all duration-300"
                  style={{ width: `${bossHpPct}%` }}
                />
              </div>
            </div>

            {bossBanner && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-emerald-300">
                <Sparkles className="mr-1 inline h-3.5 w-3.5" /> {bossBanner}
              </div>
            )}
          </div>

          {/* Boss Attack Question Card */}
          <div className="milo-card space-y-3 rounded-3xl p-5">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#38BDF8]">
              <span>SOLVE TO STRIKE (+25 DMG, +12 XP, +2 💎)</span>
              <span className="font-mono-math text-amber-300">Your Damage: {bossDmgTotal}</span>
            </div>
            <p className="text-base font-extrabold">{bossQ.prompt}</p>

            {bossQ.choices.length > 0 ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {bossQ.choices.map((c, idx) => (
                  <button
                    key={`${bossQ.id}_${idx}`}
                    type="button"
                    disabled={bossFeedback !== 'none'}
                    onClick={() => {
                      setBossInput(c);
                      submitBossAttack(c);
                    }}
                    className="milo-tactile-btn rounded-xl border-2 border-b-4 border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-left text-xs font-extrabold hover:border-rose-400"
                  >
                    {String.fromCharCode(65 + idx)}. {c}
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitBossAttack();
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={bossInput}
                  disabled={bossFeedback !== 'none'}
                  onChange={(e) => setBossInput(e.target.value)}
                  placeholder="Enter attack value..."
                  className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3.5 py-2.5 text-sm font-bold"
                />
                <button
                  type="submit"
                  className="milo-tactile-btn rounded-xl border-b-4 border-[#B91C1C] bg-[#EF4444] px-4 py-2.5 text-xs font-extrabold text-white"
                >
                  Strike!
                </button>
              </form>
            )}

            {bossFeedback !== 'none' && (
              <div
                className={`flex items-center justify-between rounded-2xl border p-3 text-xs font-extrabold ${
                  bossFeedback === 'correct'
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {bossFeedback === 'correct' ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Direct Hit! -25 Boss HP!
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" /> Shield cracked! Answer: {bossQ.correctAnswer}
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={nextBossQuestion}
                  className="rounded-xl bg-[#2563EB] px-4 py-1.5 text-xs font-extrabold text-white"
                >
                  Next Attack
                </button>
              </div>
            )}
          </div>

          {boss.topContributors.length > 0 && (
            <div className="milo-card space-y-2 rounded-3xl p-4">
              <div className="text-xs font-extrabold text-amber-400 uppercase">
                Live Boss Damage Leaders
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {boss.topContributors.map((c, idx) => (
                  <div
                    key={`${c.userId}_${idx}`}
                    className="flex items-center justify-between rounded-xl bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
                  >
                    <span>
                      #{idx + 1} {c.displayName}
                    </span>
                    <span className="font-mono-math text-rose-300">{c.damage} DMG</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="milo-card flex flex-wrap items-center justify-between gap-2 rounded-3xl border-amber-500/40 p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-amber-300">
              <Flame className="h-5 w-5" />
              Round #{goldRush.roundId} • Your Gold: {localGold}
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 font-mono-math text-xs font-extrabold text-amber-300">
              <Timer className="h-3.5 w-3.5" /> {goldCountdown}s left
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border-2 border-amber-500/40 bg-[#081326]">
            <canvas ref={canvasRef} width={640} height={360} className="block h-auto w-full" />

            {vaultPromptQ && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
                <div className="milo-card w-full max-w-md space-y-3 rounded-2xl border-amber-400 p-4">
                  <div className="text-xs font-extrabold text-amber-400 uppercase">
                    Unlock Gold Vault (+60 Gold +3 💎)
                  </div>
                  <p className="text-sm font-extrabold">{vaultPromptQ.prompt}</p>
                  {vaultPromptQ.choices.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {vaultPromptQ.choices.map((c, idx) => (
                        <button
                          key={`${vaultPromptQ.id}_${idx}`}
                          type="button"
                          onClick={() => handleVaultAnswer(c)}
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
                        void handleVaultAnswer();
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={vaultAnswer}
                        onChange={(e) => setVaultAnswer(e.target.value)}
                        autoFocus
                        className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-amber-500 px-3 py-2 text-xs font-extrabold text-slate-950"
                      >
                        Open
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Touch D-Pad for Phones & Chromebooks */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {[
                { label: '←', key: 'left' as const },
                { label: '↑', key: 'up' as const },
                { label: '↓', key: 'down' as const },
                { label: '→', key: 'right' as const },
              ].map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  onPointerDown={() => (keysRef.current[btn.key] = true)}
                  onPointerUp={() => (keysRef.current[btn.key] = false)}
                  onPointerLeave={() => (keysRef.current[btn.key] = false)}
                  className="milo-tactile-btn h-11 w-12 rounded-xl border-b-4 border-slate-900 bg-[var(--milo-surface)] font-extrabold"
                >
                  {btn.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-[var(--milo-text-muted)]">
              Grab 💰 Vaults, dodge ❄️ Whirlwinds ({goldRevives} revives)
            </span>
          </div>

          {goldRush.leaderboard.length > 0 && (
            <div className="milo-card space-y-2 rounded-3xl p-4">
              <div className="text-xs font-extrabold text-amber-400 uppercase">
                24/7 Round #{goldRush.roundId} Standings
              </div>
              {goldRush.leaderboard.slice(0, 6).map((row, idx) => (
                <div
                  key={row.userId}
                  className="flex items-center justify-between rounded-xl bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
                >
                  <span>
                    #{idx + 1} {row.displayName}
                  </span>
                  <span className="font-mono-math text-amber-300">{row.gold} Gold</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {needRevive && (
        <MathReviveGate
          questionPool={questionPool}
          requiredCount={5}
          reasonTitle={mode === 'boss' ? 'Shields Shattered!' : 'Knocked Out by Ice Whirlwind!'}
          subtitle="Solve 5 fresh math questions to revive back into the 24/7 live arena!"
          onReviveComplete={async (stats) => {
            setNeedRevive(false);
            if (mode === 'boss') {
              setShields(3);
              setBossRevives((r) => r + 1);
            } else {
              setGoldRevives((r) => r + 1);
              goldStateRef.current.invulnSeconds = 2.6;
              if (authToken) {
                realtime.send({ type: 'goldrush:score', deltaGold: 25, revivesDelta: 1 });
              }
            }
            await onCreditRewards({
              gameId: mode === 'boss' ? 'boss_raid' : 'gold_rush',
              score: mode === 'boss' ? bossDmgTotal : localGold + 25,
              revivesCompleted: 1,
              earnedXp: stats.earnedXp,
              earnedGems: stats.earnedGems,
            });
          }}
        />
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Flame,
  Heart,
  Play,
  Shield,
  Sparkles,
  Swords,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import type { MiloRealtimeClient } from '../../engine/realtimeClient';
import { soundFx } from '../../engine/soundFx';
import type {
  BossRaidState,
  DuelRoomState,
  DuelRoomSummary,
  MathQuestion,
} from '../../types/models';
import { MathReviveGate } from '../MathReviveGate';

type ArenaMode = 'adventure' | 'world_boss' | 'duel_1v1';
type SpellElement = 'ice' | 'fire' | 'lightning' | 'shield' | 'astral';

interface SpellDef {
  id: SpellElement;
  name: string;
  label: string;
  baseDmg: number;
  heal: number;
  shield: number;
  badgeColor: string;
}

const SPELLS: SpellDef[] = [
  {
    id: 'ice',
    name: 'Frost Bolt',
    label: '26 DMG + Chill',
    baseDmg: 26,
    heal: 0,
    shield: 0,
    badgeColor: 'border-[#0284C7] bg-[#0EA5E9]',
  },
  {
    id: 'fire',
    name: 'Solar Flare',
    label: '36 DMG Burst',
    baseDmg: 36,
    heal: 0,
    shield: 0,
    badgeColor: 'border-[#B91C1C] bg-[#EF4444]',
  },
  {
    id: 'lightning',
    name: 'Storm Nova',
    label: '46 DMG High Voltage',
    baseDmg: 46,
    heal: 0,
    shield: 0,
    badgeColor: 'border-[#B45309] bg-[#F59E0B] text-slate-950',
  },
  {
    id: 'shield',
    name: 'Aegis Mend',
    label: '+36 HP & +20 Shield',
    baseDmg: 0,
    heal: 36,
    shield: 20,
    badgeColor: 'border-[#059669] bg-[#10B981]',
  },
  {
    id: 'astral',
    name: 'Astral Beam',
    label: '80 DMG Star Ultimate',
    baseDmg: 80,
    heal: 15,
    shield: 0,
    badgeColor: 'border-[#7C3AED] bg-[#8B5CF6]',
  },
];

const QUEST_ZONES = [
  { id: 0, name: 'Frostwind Peak', enemy: 'Glacier Yeti', emoji: '🦣', maxHp: 130, atk: 18 },
  { id: 1, name: 'Ember Cavern', enemy: 'Magma Sentinel', emoji: '👹', maxHp: 175, atk: 24 },
  { id: 2, name: 'Storm Spire', enemy: 'Volt Wyvern', emoji: '⚡', maxHp: 225, atk: 29 },
  { id: 3, name: 'Astral Citadel', enemy: 'Starlight Overlord', emoji: '🌟', maxHp: 280, atk: 34 },
];

const PETS = [
  { id: 'pet_cub', name: 'Glacier Cub', emoji: '🐻‍❄️', cost: 40, bonusDmg: 7 },
  { id: 'pet_owl', name: 'Volt Owl', emoji: '🦉', cost: 75, bonusDmg: 12 },
  { id: 'pet_drake', name: 'Ember Drake', emoji: '🐉', cost: 120, bonusDmg: 18 },
];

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

function pickQuestion(pool: MathQuestion[]): MathQuestion {
  const usable = pool.filter((q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT');
  const source = usable.length > 0 ? usable : pool;
  if (source.length === 0) {
    const a = 5 + Math.floor(Math.random() * 9);
    const b = 6 + Math.floor(Math.random() * 9);
    return {
      id: `mq_${Date.now()}_${a}`,
      unitId: 1,
      lessonId: 'milo_quest',
      standardCode: 'MATH.QUEST',
      domain: 'NUMERICAL_REASONING',
      prompt: `Solve to power your spell: ${a} × ${b}`,
      kind: 'MULTIPLE_CHOICE',
      choices: [String(a * b), String(a * b + 5), String(a * b - 4), String((a + 1) * b)].sort(
        () => Math.random() - 0.5
      ),
      correctAnswer: String(a * b),
      secondaryChoices: [],
      hint1: `Multiply ${a} by ${b}.`,
      hint2: `Close to ${a * b}.`,
      stepByStepExplanation: [`${a} × ${b} = ${a * b}.`],
      visualType: 'NONE',
      visualConfig: {},
      points: 20,
      allowCalculator: false,
    };
  }
  return generateFreshQuestions([source[Math.floor(Math.random() * source.length)]])[0];
}

export function MiloQuestRPG({
  questionPool,
  userGems,
  currentUserId,
  authToken,
  realtime,
  initialBoss,
  initialDuelRooms,
  onSpendGems,
  onCreditRewards,
  onExit,
}: {
  questionPool: MathQuestion[];
  userGems: number;
  currentUserId: number;
  authToken: string | null;
  realtime: MiloRealtimeClient;
  initialBoss?: BossRaidState;
  initialDuelRooms?: DuelRoomSummary[];
  onSpendGems: (amount: number, reason: string) => Promise<void>;
  onCreditRewards: (payload: {
    score: number;
    revivesCompleted: number;
    earnedXp: number;
    earnedGems: number;
  }) => Promise<void>;
  onExit: () => void;
}) {
  const [mode, setMode] = useState<ArenaMode>('adventure');
  const [zoneIdx, setZoneIdx] = useState(0);
  const [playerHp, setPlayerHp] = useState(150);
  const [playerMaxHp] = useState(150);
  const [playerShield, setPlayerShield] = useState(15);
  const [starCharge, setStarCharge] = useState(40);
  const [enemyHp, setEnemyHp] = useState(QUEST_ZONES[0].maxHp);
  const [score, setScore] = useState(0);
  const [comboStreak, setComboStreak] = useState(0);
  const [revivesCount, setRevivesCount] = useState(0);

  // Gem upgrades & pets
  const [ownedPets, setOwnedPets] = useState<string[]>([]);
  const [activePetId, setActivePetId] = useState<string | null>(null);
  const [critRuneArmed, setCritRuneArmed] = useState(false);

  // Spell Question Modal State
  const [pendingSpell, setPendingSpell] = useState<SpellDef | null>(null);
  const [activeQ, setActiveQ] = useState<MathQuestion | null>(null);
  const [qInput, setQInput] = useState('');
  const [qFeedback, setQFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [battleLog, setBattleLog] = useState<string[]>([
    'Choose a spell below and solve the math equation to unleash its power!',
  ]);
  const [showRevive, setShowRevive] = useState(false);
  const [victoryBanner, setVictoryBanner] = useState<string | null>(null);

  // Online World Boss & 1v1 Duel State
  const [boss, setBoss] = useState<BossRaidState>(initialBoss || DEFAULT_BOSS);
  const [duelRooms, setDuelRooms] = useState<DuelRoomSummary[]>(initialDuelRooms || []);
  const [activeDuel, setActiveDuel] = useState<DuelRoomState | null>(null);
  const [duelJoinCode, setDuelJoinCode] = useState('');
  const [duelErr, setDuelErr] = useState<string | null>(null);

  // Animated Canvas Effect State via Ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxRef = useRef({
    projActive: false,
    projFromHero: true,
    projProgress: 0,
    projColor: '#38bdf8',
    shake: 0,
    floatingText: '' as string,
    floatingAlpha: 0,
    floatingX: 460,
    heroFlash: 0,
    enemyFlash: 0,
  });

  const activePet = PETS.find((p) => p.id === activePetId) || null;
  const activePetRef = useRef(activePet);
  const heroVisualRef = useRef({ hp: playerHp, enemyHp, zoneIdx, mode });

  useEffect(() => {
    activePetRef.current = activePet;
  }, [activePet]);

  useEffect(() => {
    heroVisualRef.current = { hp: playerHp, enemyHp, zoneIdx, mode };
  }, [playerHp, enemyHp, zoneIdx, mode]);

  // Realtime subscriptions for World Boss & 1v1 Wizard Duels
  useEffect(() => {
    const unsub = realtime.subscribe((ev) => {
      if (ev.type === 'hello' && ev.overview) {
        const ov = ev.overview as { boss?: BossRaidState; duelRooms?: DuelRoomSummary[] };
        if (ov.boss) setBoss(ov.boss);
        if (ov.duelRooms) setDuelRooms(ov.duelRooms);
      }
      if (ev.type === 'boss:state' && ev.boss) {
        setBoss(ev.boss as BossRaidState);
      }
      if (ev.type === 'boss:defeated' && ev.boss) {
        setBoss(ev.boss as BossRaidState);
        soundFx.playVictory();
        setBattleLog((l) => [
          `🏆 ${String(ev.finisherName || 'Raider')} defeated ${String(ev.defeatedName || 'Boss')}! +5 💎!`,
          ...l.slice(0, 5),
        ]);
      }
      if (ev.type === 'boss:shockwave') {
        fxRef.current.shake = 0.4;
        setBattleLog((l) => [`⚡ World Boss shockwave struck!`, ...l.slice(0, 5)]);
      }
      if (ev.type === 'duel:list' && Array.isArray(ev.rooms)) {
        setDuelRooms(ev.rooms as DuelRoomSummary[]);
      }
      if (ev.type === 'duel:state' && ev.room) {
        setActiveDuel(ev.room as DuelRoomState);
        setDuelErr(null);
      }
      if (ev.type === 'duel:error' && typeof ev.error === 'string') {
        setDuelErr(ev.error);
      }
    });
    if (authToken) realtime.send({ type: 'duel:list' });
    return () => {
      unsub();
      realtime.send({ type: 'duel:leave' });
    };
  }, [realtime, authToken]);

  // 60fps Animated Battle Canvas (Milo + Pet vs Boss/Rival + Projectiles)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now * 0.002;
      const fx = fxRef.current;
      const hv = heroVisualRef.current;
      const zone = QUEST_ZONES[hv.zoneIdx] || QUEST_ZONES[0];

      if (fx.shake > 0) fx.shake = Math.max(0, fx.shake - dt * 2.5);
      if (fx.heroFlash > 0) fx.heroFlash = Math.max(0, fx.heroFlash - dt * 3);
      if (fx.enemyFlash > 0) fx.enemyFlash = Math.max(0, fx.enemyFlash - dt * 3);
      if (fx.floatingAlpha > 0) fx.floatingAlpha = Math.max(0, fx.floatingAlpha - dt * 0.9);
      if (fx.projActive) {
        fx.projProgress += dt * 3.1;
        if (fx.projProgress >= 1) {
          fx.projActive = false;
          if (fx.projFromHero) fx.enemyFlash = 1;
          else fx.heroFlash = 1;
        }
      }

      const sx = (Math.random() - 0.5) * fx.shake * 14;
      const sy = (Math.random() - 0.5) * fx.shake * 10;

      ctx.save();
      ctx.translate(sx, sy);

      // Gradient Fantasy Backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, 300);
      grad.addColorStop(0, '#0b1026');
      grad.addColorStop(0.65, '#192a56');
      grad.addColorStop(1, '#0c1a36');
      ctx.fillStyle = grad;
      ctx.fillRect(-20, -20, 680, 340);

      // Ambient Arcane Stars
      for (let i = 0; i < 24; i += 1) {
        const rx = ((i * 89) % 620) + 10;
        const ry = ((i * 53) % 165) + 12 + Math.sin(t + i) * 3;
        ctx.fillStyle = `rgba(186, 230, 253, ${0.25 + 0.25 * Math.sin(t * 1.5 + i)})`;
        ctx.beginPath();
        ctx.arc(rx, ry, (i % 2) + 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating Crystal Arena Islands
      const drawIsland = (cx: number, cy: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 44, 72, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(cx - 60, cy + 52);
        ctx.lineTo(cx, cy + 86);
        ctx.lineTo(cx + 60, cy + 52);
        ctx.closePath();
        ctx.fill();
      };
      drawIsland(145, 195, '#1d4ed8');
      drawIsland(495, 195, '#7e22ce');

      // Hero Milo Arcane Wizard + Staff + Cape + Hat
      const heroY = 174 + Math.sin(t * 1.4) * 5;
      ctx.save();
      if (fx.heroFlash > 0) ctx.globalAlpha = 0.6;
      // Billowing cape
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.moveTo(145, heroY - 12);
      ctx.lineTo(106 - Math.sin(t * 2) * 5, heroY + 42);
      ctx.lineTo(156, heroY + 38);
      ctx.closePath();
      ctx.fill();
      // Arcane staff
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(176, heroY + 36);
      ctx.lineTo(186, heroY - 38);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(187, heroY - 42, 7 + Math.sin(t * 4) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      // Wizard body & pointed hat
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.arc(145, heroY, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.moveTo(118, heroY - 22);
      ctx.lineTo(145, heroY - 62);
      ctx.lineTo(172, heroY - 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🦊', 145, heroY + 4);
      ctx.restore();

      // Orbiting Battle Pet
      const pet = activePetRef.current;
      if (pet) {
        const px = 95 + Math.cos(t * 2) * 14;
        const py = 132 + Math.sin(t * 2.5) * 8;
        ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
        ctx.beginPath();
        ctx.arc(px, py, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '22px sans-serif';
        ctx.fillText(pet.emoji, px, py + 1);
      }

      // Enemy / World Boss / 1v1 Wizard Rival Silhouette + Aura
      const enemyY = 172 + Math.cos(t * 1.3) * 6;
      ctx.save();
      if (fx.enemyFlash > 0) ctx.globalAlpha = 0.5;
      // Glowing jagged boss aura
      ctx.fillStyle =
        hv.mode === 'world_boss' ? 'rgba(244, 63, 94, 0.2)' : 'rgba(139, 92, 246, 0.2)';
      ctx.beginPath();
      for (let s = 0; s < 10; s += 1) {
        const rad = s % 2 === 0 ? 58 : 42;
        const ang = (Math.PI * 2 * s) / 10 + t * 0.4;
        const rx = 495 + Math.cos(ang) * rad;
        const ry = enemyY + Math.sin(ang) * rad;
        if (s === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = hv.mode === 'world_boss' ? '#be123c' : '#6d28d9';
      ctx.beginPath();
      ctx.arc(495, enemyY, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.font = '40px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const foeEmoji =
        hv.mode === 'world_boss' ? boss.emoji : hv.mode === 'duel_1v1' ? '🧙' : zone.emoji;
      ctx.fillText(foeEmoji, 495, enemyY + 2);
      ctx.restore();

      // Spell Projectile Beam / Orb + Comet Trail
      if (fx.projActive) {
        const startX = fx.projFromHero ? 185 : 460;
        const endX = fx.projFromHero ? 465 : 175;
        for (let tr = 3; tr >= 0; tr -= 1) {
          const prog = Math.max(0, fx.projProgress - tr * 0.055);
          const px = startX + (endX - startX) * prog;
          const py = 170 - Math.sin(prog * Math.PI) * 58;
          ctx.globalAlpha = tr === 0 ? 1 : 0.35 - tr * 0.08;
          ctx.fillStyle = fx.projColor;
          ctx.shadowColor = fx.projColor;
          ctx.shadowBlur = tr === 0 ? 22 : 8;
          ctx.beginPath();
          ctx.arc(px, py, 16 - tr * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }

      // Floating Damage / Heal Text
      if (fx.floatingAlpha > 0 && fx.floatingText) {
        ctx.fillStyle = `rgba(253, 224, 71, ${fx.floatingAlpha})`;
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(fx.floatingText, fx.floatingX, 118 - (1 - fx.floatingAlpha) * 28);
      }

      ctx.restore();
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [boss.emoji]);

  const launchFx = (fromHero: boolean, color: string, text: string) => {
    fxRef.current.projActive = true;
    fxRef.current.projFromHero = fromHero;
    fxRef.current.projProgress = 0;
    fxRef.current.projColor = color;
    fxRef.current.floatingText = text;
    fxRef.current.floatingAlpha = 1;
    fxRef.current.floatingX = fromHero ? 495 : 145;
    fxRef.current.shake = 0.55;
  };

  const handleChooseSpell = (sp: SpellDef) => {
    if (sp.id === 'astral' && starCharge < 100) return;
    if (
      mode === 'duel_1v1' &&
      (!activeDuel || activeDuel.status !== 'playing' || activeDuel.turnUserId !== currentUserId)
    ) {
      return;
    }
    setPendingSpell(sp);
    setActiveQ(pickQuestion(questionPool));
    setQInput('');
    setQFeedback('none');
    setVictoryBanner(null);
  };

  const handleBuyElixir = async () => {
    try {
      await onSpendGems(15, 'Milo Quest Healing Elixir');
      soundFx.playHeal();
      setPlayerHp((hp) => Math.min(playerMaxHp, hp + 50));
      setBattleLog((l) => ['🧪 Used Healing Elixir (+50 HP)!', ...l.slice(0, 5)]);
    } catch (err) {
      setBattleLog((l) => [err instanceof Error ? err.message : 'Need 15 Gems.', ...l.slice(0, 5)]);
    }
  };

  const handleBuyCritRune = async () => {
    if (critRuneArmed) return;
    try {
      await onSpendGems(25, 'Milo Quest 2x Crit Rune');
      soundFx.playGemSpend();
      setCritRuneArmed(true);
      setBattleLog((l) => ['✨ 2× Crit Rune armed for your next spell!', ...l.slice(0, 5)]);
    } catch (err) {
      setBattleLog((l) => [err instanceof Error ? err.message : 'Need 25 Gems.', ...l.slice(0, 5)]);
    }
  };

  const handleBuyPet = async (pet: (typeof PETS)[number]) => {
    if (ownedPets.includes(pet.id)) {
      setActivePetId(pet.id);
      return;
    }
    try {
      await onSpendGems(pet.cost, `Summoned ${pet.name}`);
      soundFx.playVictory();
      setOwnedPets((prev) => [...prev, pet.id]);
      setActivePetId(pet.id);
      setBattleLog((l) => [
        `${pet.emoji} Summoned ${pet.name} (+${pet.bonusDmg} bonus DMG)!`,
        ...l.slice(0, 5),
      ]);
    } catch (err) {
      setBattleLog((l) => [
        err instanceof Error ? err.message : 'Not enough Gems.',
        ...l.slice(0, 5),
      ]);
    }
  };

  const handleCheckSpellQuestion = (chosen?: string) => {
    if (!activeQ || !pendingSpell || qFeedback !== 'none') return;
    const ans = (chosen ?? qInput).trim();
    if (!ans) return;
    const ok = checkQuestionAnswer(activeQ, ans);
    setQFeedback(ok ? 'correct' : 'wrong');
  };

  const handleResolveTurn = async () => {
    if (!pendingSpell) return;
    const sp = pendingSpell;
    const correct = qFeedback === 'correct';
    setPendingSpell(null);
    setActiveQ(null);

    const nextCombo = correct ? comboStreak + 1 : 0;
    setComboStreak(nextCombo);
    const comboMult = correct ? Math.min(2.5, 1 + Math.max(0, nextCombo - 1) * 0.25) : 1;
    const critMult = critRuneArmed ? 2 : 1;
    if (correct && critRuneArmed) setCritRuneArmed(false);
    const petDmg = correct && sp.baseDmg > 0 && activePet ? activePet.bonusDmg : 0;
    const dmgDealt =
      correct && sp.baseDmg > 0 ? Math.round(sp.baseDmg * critMult * comboMult + petDmg) : 0;
    const healAmt = correct ? sp.heal : 0;
    const shieldAmt = correct ? sp.shield : 0;

    if (correct) {
      soundFx.playSpellCast(sp.id);
      const colorMap: Record<SpellElement, string> = {
        ice: '#38bdf8',
        fire: '#f97316',
        lightning: '#facc15',
        shield: '#10b981',
        astral: '#c084fc',
      };
      launchFx(
        true,
        colorMap[sp.id],
        dmgDealt > 0 ? `-${dmgDealt}${critMult > 1 ? ' CRIT!' : '!'}` : `+${healAmt} HP`
      );
      setScore((s) => s + dmgDealt + healAmt);
      setStarCharge((sc) => (sp.id === 'astral' ? 0 : Math.min(100, sc + 30)));
      if (healAmt > 0) setPlayerHp((hp) => Math.min(playerMaxHp, hp + healAmt));
      if (shieldAmt > 0) setPlayerShield((sh) => Math.min(50, sh + shieldAmt));
    } else {
      soundFx.playShieldBreak();
    }

    // Mode-specific turn resolution
    if (mode === 'duel_1v1' && activeDuel) {
      realtime.send({
        type: 'duel:cast',
        code: activeDuel.code,
        spellName: correct ? sp.name : `${sp.name} (Fizzled)`,
        element: sp.id,
        damage: Math.min(55, dmgDealt),
        heal: healAmt,
        shield: shieldAmt,
      });
      return;
    }

    if (mode === 'world_boss') {
      if (dmgDealt > 0) {
        if (authToken) {
          realtime.send({
            type: 'boss:hit',
            damage: Math.min(35, Math.max(15, dmgDealt)),
            correct: true,
          });
        } else {
          setBoss((b) => ({ ...b, hp: Math.max(0, b.hp - dmgDealt) }));
        }
        await onCreditRewards({
          score: score + dmgDealt,
          revivesCompleted: revivesCount,
          earnedXp: 15,
          earnedGems: 3,
        });
      }
      if (!correct) {
        setTimeout(() => {
          const bossAtk = 28;
          launchFx(false, '#ef4444', `-${bossAtk}`);
          setPlayerHp((hp) => {
            const afterShield = Math.max(0, bossAtk - playerShield);
            setPlayerShield((s) => Math.max(0, s - bossAtk));
            const nextHp = Math.max(0, hp - afterShield);
            if (nextHp === 0) setShowRevive(true);
            return nextHp;
          });
        }, 420);
      }
      return;
    }

    // Adventure Quest Mode
    const zone = QUEST_ZONES[zoneIdx];
    const nextEnemyHp = Math.max(0, enemyHp - dmgDealt);
    setEnemyHp(nextEnemyHp);
    if (dmgDealt > 0) {
      setBattleLog((l) => [
        `✨ Milo cast ${sp.name} for ${dmgDealt} DMG${petDmg ? ` (includes +${petDmg} from ${activePet?.name})` : ''}!`,
        ...l.slice(0, 5),
      ]);
    } else {
      setBattleLog((l) => [
        `⚠️ Spell fizzled! ${zone.enemy} prepares to counter!`,
        ...l.slice(0, 5),
      ]);
    }

    if (nextEnemyHp <= 0) {
      soundFx.playVictory();
      const nextScore = score + dmgDealt + 120;
      setScore(nextScore);
      setVictoryBanner(`Defeated ${zone.enemy}! +40 XP & +12 💎!`);
      await onCreditRewards({
        score: nextScore,
        revivesCompleted: revivesCount,
        earnedXp: 40,
        earnedGems: 12,
      });
      const nextZ = (zoneIdx + 1) % QUEST_ZONES.length;
      setZoneIdx(nextZ);
      setEnemyHp(QUEST_ZONES[nextZ].maxHp);
      return;
    }

    // Enemy counterattack
    setTimeout(() => {
      const atk = zone.atk;
      soundFx.playCrash();
      launchFx(false, '#fb7185', `-${atk}`);
      setPlayerHp((hp) => {
        const net = Math.max(0, atk - playerShield);
        setPlayerShield((s) => Math.max(0, s - atk));
        const nextHp = Math.max(0, hp - net);
        if (nextHp === 0) setShowRevive(true);
        return nextHp;
      });
    }, 450);
  };

  const zone = QUEST_ZONES[zoneIdx];
  const duelMe = activeDuel?.players.find((p) => p.userId === currentUserId);
  const duelOpp = activeDuel?.players.find((p) => p.userId !== currentUserId);
  const enemyMax =
    mode === 'world_boss' ? boss.maxHp : mode === 'duel_1v1' ? duelOpp?.maxHp || 150 : zone.maxHp;
  const enemyCurr =
    mode === 'world_boss' ? boss.hp : mode === 'duel_1v1' ? (duelOpp?.hp ?? 150) : enemyHp;
  const heroCurr = mode === 'duel_1v1' ? (duelMe?.hp ?? 150) : playerHp;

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

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'adventure' as const, label: 'Adventure Quests', Icon: Crown },
            { id: 'world_boss' as const, label: '24/7 World Boss', Icon: Swords },
            { id: 'duel_1v1' as const, label: 'Online 1v1 Duel', Icon: Users },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMode(id);
                setPendingSpell(null);
              }}
              className={`milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-2 px-3 py-2 text-xs font-extrabold ${
                mode === id
                  ? 'border-[#7C3AED] bg-[#8B5CF6] text-white'
                  : 'border-[var(--milo-border)] bg-[var(--milo-surface)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Duel Lobby if duel_1v1 chosen without active match */}
      {mode === 'duel_1v1' && (!activeDuel || activeDuel.status === 'waiting') && (
        <div className="milo-card space-y-3 rounded-3xl border-purple-500/40 p-5">
          {duelErr && (
            <div className="rounded-xl bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-300">
              {duelErr}
            </div>
          )}
          {activeDuel?.status === 'waiting' ? (
            <div className="text-center space-y-2">
              <div className="text-lg font-extrabold">
                1v1 Duel Code:{' '}
                <span className="font-mono-math text-cyan-300">{activeDuel.code}</span>
              </div>
              <p className="text-xs text-[var(--milo-text-secondary)]">
                Share this code with a friend! Match starts as soon as a second wizard joins.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={!authToken}
                onClick={() => realtime.send({ type: 'duel:create', isPublic: true })}
                className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#7C3AED] bg-[#8B5CF6] px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-45"
              >
                <Play className="h-4 w-4 fill-current" /> Create 1v1 Wizard Duel
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (duelJoinCode.trim())
                    realtime.send({ type: 'duel:join', code: duelJoinCode.trim().toUpperCase() });
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={duelJoinCode}
                  onChange={(e) => setDuelJoinCode(e.target.value.toUpperCase())}
                  placeholder="4-letter duel code..."
                  className="font-mono-math w-36 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1.5 text-xs font-bold uppercase"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#2563EB] px-3 py-1.5 text-xs font-extrabold text-white"
                >
                  Join
                </button>
              </form>
            </div>
          )}
          {!activeDuel && duelRooms.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {duelRooms.map((dr) => (
                <button
                  key={dr.code}
                  type="button"
                  onClick={() => realtime.send({ type: 'duel:join', code: dr.code })}
                  className="flex items-center justify-between rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3 text-left text-xs font-bold hover:border-purple-400"
                >
                  <span>
                    {dr.hostName} [{dr.code}]
                  </span>
                  <span className="text-purple-300">Join 1v1</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Animated Fantasy Battle Arena Canvas + HP Bars */}
      <div className="milo-card overflow-hidden rounded-3xl border-purple-500/40 p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3 text-xs">
          {/* Hero HP */}
          <div className="space-y-1">
            <div className="flex items-center justify-between font-extrabold">
              <span className="text-blue-300">
                Milo {activePet ? `(${activePet.emoji} ${activePet.name})` : ''}
              </span>
              <span className="font-mono-math text-emerald-300">
                <Heart className="mr-1 inline h-3.5 w-3.5 text-rose-400" />
                {heroCurr}/{playerMaxHp} {playerShield > 0 ? `(+${playerShield}🛡️)` : ''}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-900">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#10B981] transition-all"
                style={{ width: `${Math.round((heroCurr / playerMaxHp) * 100)}%` }}
              />
            </div>
          </div>

          {/* Foe HP */}
          <div className="space-y-1">
            <div className="flex items-center justify-between font-extrabold">
              <span className="text-purple-300">
                {mode === 'world_boss'
                  ? `Lvl ${boss.level} ${boss.name}`
                  : mode === 'duel_1v1'
                    ? duelOpp?.displayName || 'Waiting for rival...'
                    : `${zone.name}: ${zone.enemy}`}
              </span>
              <span className="font-mono-math text-rose-300">
                {enemyCurr}/{enemyMax}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-900">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-600 to-amber-500 transition-all"
                style={{ width: `${Math.round((enemyCurr / Math.max(1, enemyMax)) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[var(--milo-border)]">
          <canvas ref={canvasRef} width={640} height={300} className="block h-auto w-full" />

          {/* Spell Equation Challenge Overlay */}
          {pendingSpell && activeQ && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
              <div className="milo-card w-full max-w-md space-y-3 rounded-2xl border-[#38BDF8]/60 p-4">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#38BDF8]">
                  <span>CAST {pendingSpell.name.toUpperCase()}</span>
                  {critRuneArmed && <span className="text-amber-300">2× CRIT ARMED!</span>}
                </div>
                <p className="text-sm font-extrabold">{activeQ.prompt}</p>
                {activeQ.choices.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {activeQ.choices.map((c, idx) => (
                      <button
                        key={`${activeQ.id}_${idx}`}
                        type="button"
                        disabled={qFeedback !== 'none'}
                        onClick={() => {
                          setQInput(c);
                          handleCheckSpellQuestion(c);
                        }}
                        className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-left text-xs font-extrabold hover:border-[#38BDF8]"
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleCheckSpellQuestion();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={qInput}
                      disabled={qFeedback !== 'none'}
                      onChange={(e) => setQInput(e.target.value)}
                      autoFocus
                      className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-extrabold text-white"
                    >
                      Cast!
                    </button>
                  </form>
                )}

                {qFeedback !== 'none' && (
                  <div className="flex items-center justify-between gap-2 pt-1 text-xs font-extrabold">
                    <span
                      className={qFeedback === 'correct' ? 'text-emerald-300' : 'text-rose-300'}
                    >
                      {qFeedback === 'correct' ? (
                        <>
                          <CheckCircle2 className="mr-1 inline h-4 w-4" /> Spell Charged!
                        </>
                      ) : (
                        <>
                          <XCircle className="mr-1 inline h-4 w-4" /> Answer:{' '}
                          {activeQ.correctAnswer}
                        </>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={handleResolveTurn}
                      className="milo-tactile-btn rounded-xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-1.5 text-xs font-extrabold text-white"
                    >
                      Unleash!
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {victoryBanner && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-center text-xs font-extrabold text-emerald-300">
            <Sparkles className="mr-1 inline h-3.5 w-3.5" /> {victoryBanner}
          </div>
        )}

        {/* Spell Deck */}
        <div className="grid gap-2 sm:grid-cols-5">
          {SPELLS.map((sp) => {
            const locked = sp.id === 'astral' && starCharge < 100;
            return (
              <button
                key={sp.id}
                type="button"
                disabled={locked || Boolean(pendingSpell)}
                onClick={() => handleChooseSpell(sp)}
                className={`milo-tactile-btn flex flex-col items-start rounded-2xl border-b-4 p-3 text-left text-white disabled:opacity-45 ${sp.badgeColor}`}
              >
                <span className="text-xs font-extrabold">{sp.name}</span>
                <span className="mt-0.5 text-[10px] opacity-90">
                  {locked ? `Charge ${starCharge}%` : sp.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* In-Game Gem Boosters & Summonable Battle Pets */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--milo-border)] pt-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={userGems < 15 || heroCurr >= playerMaxHp}
              onClick={handleBuyElixir}
              className="milo-tactile-btn inline-flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-extrabold text-emerald-300 disabled:opacity-45"
            >
              🧪 Healing Elixir (15 💎)
            </button>
            <button
              type="button"
              disabled={critRuneArmed || userGems < 25}
              onClick={handleBuyCritRune}
              className="milo-tactile-btn inline-flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-extrabold text-amber-300 disabled:opacity-45"
            >
              <Zap className="h-3.5 w-3.5" />
              {critRuneArmed ? '2× Crit Ready ✓' : '2× Crit Rune (25 💎)'}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PETS.map((pet) => {
              const owned = ownedPets.includes(pet.id);
              const equipped = activePetId === pet.id;
              return (
                <button
                  key={pet.id}
                  type="button"
                  disabled={!owned && userGems < pet.cost}
                  onClick={() => handleBuyPet(pet)}
                  className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold ${
                    equipped
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] disabled:opacity-45'
                  }`}
                >
                  {pet.emoji} {pet.name} {equipped ? '✓' : owned ? 'Equip' : `(${pet.cost} 💎)`}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Battle Feed */}
      <div className="milo-card space-y-1.5 rounded-2xl p-3.5 text-xs">
        <div className="flex items-center justify-between text-[11px] font-extrabold text-[var(--milo-text-muted)] uppercase">
          <span>Combat Log</span>
          <span>
            <Shield className="mr-1 inline h-3 w-3 text-blue-400" /> Gems: {userGems} 💎
          </span>
        </div>
        {battleLog.slice(0, 3).map((entry, idx) => (
          <div key={idx} className="font-bold text-[var(--milo-text-secondary)]">
            {entry}
          </div>
        ))}
      </div>

      {activeDuel?.status === 'finished' && (
        <div className="milo-card rounded-2xl border-amber-400/50 p-4 text-center">
          <Flame className="mx-auto h-7 w-7 text-amber-400" />
          <div className="mt-1 text-base font-extrabold">
            {activeDuel.winnerUserId === currentUserId
              ? 'You Won the 1v1 Wizard Duel!'
              : 'Duel Complete!'}
          </div>
        </div>
      )}

      {showRevive && (
        <MathReviveGate
          questionPool={questionPool}
          requiredCount={5}
          reasonTitle="Wizard Knocked Out!"
          subtitle="Solve 5 fresh math problems to unleash Phoenix Revival with full HP & +15 Gems!"
          onReviveComplete={() => {
            setShowRevive(false);
            setPlayerHp(playerMaxHp);
            setPlayerShield(25);
            setRevivesCount((r) => r + 1);
          }}
        />
      )}
    </div>
  );
}

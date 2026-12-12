import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Flame, Gem, Heart, Play, Shield, Sparkles, Trophy, Zap } from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import { soundFx } from '../../engine/soundFx';
import type { GameLeaderboardEntry, MathQuestion } from '../../types/models';
import { MathReviveGate } from '../MathReviveGate';

interface Enemy {
  id: number;
  kind: 'swarmer' | 'dasher' | 'tank' | 'boss';
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number;
  radius: number;
  color: string;
  xpValue: number;
  flash: number;
}

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  pierce: number;
  color: string;
  life: number;
}

interface XpGem {
  x: number;
  y: number;
  val: number;
  color: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface FloatingNum {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface LightningArc {
  points: { x: number; y: number }[];
  life: number;
}

interface UpgradeCard {
  id: 'blaster' | 'blades' | 'lightning' | 'nova' | 'speed_magnet' | 'armor_heal';
  title: string;
  desc: string;
  badge: string;
  accent: string;
}

const UPGRADE_POOL: UpgradeCard[] = [
  {
    id: 'blaster',
    title: 'Multi-Pulse Blaster',
    desc: '+1 Plasma Bolt & +25% fire rate + stronger damage',
    badge: 'WEAPON',
    accent: 'border-sky-400 bg-sky-500/15 text-sky-200',
  },
  {
    id: 'blades',
    title: 'Orbiting Plasma Blades',
    desc: 'Summons spinning neon saws around you that shred swarms',
    badge: 'ORBIT',
    accent: 'border-emerald-400 bg-emerald-500/15 text-emerald-200',
  },
  {
    id: 'lightning',
    title: 'Chain Lightning Arc',
    desc: 'Zaps nearby clusters with jumping high-voltage arcs',
    badge: 'ARC',
    accent: 'border-amber-400 bg-amber-500/15 text-amber-200',
  },
  {
    id: 'nova',
    title: 'Cryo Nova Pulse',
    desc: 'Unleashes periodic shock rings that blast back & freeze foes',
    badge: 'NOVA',
    accent: 'border-purple-400 bg-purple-500/15 text-purple-200',
  },
  {
    id: 'speed_magnet',
    title: 'Thrusters + Gem Magnet',
    desc: '+18% Move Speed, faster Dash recharge & huge crystal magnet',
    badge: 'MOBILITY',
    accent: 'border-pink-400 bg-pink-500/15 text-pink-200',
  },
  {
    id: 'armor_heal',
    title: 'Nano Plating + Repair',
    desc: '+35 Max HP, instant +45 HP heal & stronger Dash',
    badge: 'SURVIVAL',
    accent: 'border-lime-400 bg-lime-500/15 text-lime-200',
  },
];

const W = 760;
const H = 440;

function pickUpgradeChoices(seed: number): UpgradeCard[] {
  const out: UpgradeCard[] = [];
  for (let i = 0; i < 3; i += 1) {
    out.push(UPGRADE_POOL[(seed * 5 + i * 2) % UPGRADE_POOL.length]);
  }
  return out;
}

export function NeonSurvivorsGame({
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
  const [phase, setPhase] = useState<'ready' | 'playing' | 'levelup' | 'revive' | 'gameover'>(
    'ready'
  );
  const [hud, setHud] = useState({
    hp: 120,
    maxHp: 120,
    shield: 0,
    level: 1,
    xp: 0,
    xpNext: 40,
    wave: 1,
    kills: 0,
    score: 0,
    dashCd: 0,
    bossHp: 0,
    bossMaxHp: 0,
    combo: 0,
  });
  const [upgradeOptions, setUpgradeOptions] = useState<UpgradeCard[]>(() => pickUpgradeChoices(1));
  const [overdriveQ, setOverdriveQ] = useState<MathQuestion | null>(null);
  const [overdriveInput, setOverdriveInput] = useState('');
  const [overdriveStatus, setOverdriveStatus] = useState<string | null>(null);
  const [revivesCount, setRevivesCount] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [rewardClaimed, setRewardClaimed] = useState(false);

  const keysRef = useRef<Record<string, boolean>>({});
  const dragVecRef = useRef<{ active: boolean; dx: number; dy: number }>({
    active: false,
    dx: 0,
    dy: 0,
  });

  const engineRef = useRef({
    running: false,
    paused: false,
    px: W / 2,
    py: H / 2,
    hp: 120,
    maxHp: 120,
    shield: 0,
    invuln: 0,
    dashTimer: 0,
    dashCd: 0,
    moveSpeed: 195,
    magnetRange: 95,
    xp: 0,
    xpNext: 40,
    level: 1,
    wave: 1,
    waveTimer: 0,
    kills: 0,
    score: 0,
    combo: 0,
    comboTimer: 0,
    blasterLv: 1,
    bladesLv: 0,
    lightningLv: 0,
    novaLv: 0,
    fireTimer: 0,
    lightningTimer: 0,
    novaTimer: 0,
    bladeAngle: 0,
    spawnTimer: 0,
    nextId: 1,
    shake: 0,
    afterimages: [] as { x: number; y: number; life: number }[],
    enemies: [] as Enemy[],
    bullets: [] as Bullet[],
    gems: [] as XpGem[],
    particles: [] as Particle[],
    floats: [] as FloatingNum[],
    arcs: [] as LightningArc[],
    novaRings: [] as { x: number; y: number; r: number; maxR: number; life: number }[],
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((c) => (c === msg ? null : c)), 2200);
  }, []);

  const triggerDash = useCallback(() => {
    const st = engineRef.current;
    if (!st.running || st.paused || st.dashCd > 0) return;
    st.dashTimer = 0.22;
    st.dashCd = 1.65;
    st.invuln = Math.max(st.invuln, 0.32);
    soundFx.playJump();
  }, []);

  const resetRun = useCallback(() => {
    const st = engineRef.current;
    st.running = true;
    st.paused = false;
    st.px = W / 2;
    st.py = H / 2;
    st.hp = 120;
    st.maxHp = 120;
    st.shield = 20;
    st.invuln = 0.6;
    st.dashTimer = 0;
    st.dashCd = 0;
    st.moveSpeed = 195;
    st.magnetRange = 95;
    st.xp = 0;
    st.xpNext = 38;
    st.level = 1;
    st.wave = 1;
    st.waveTimer = 0;
    st.kills = 0;
    st.score = 0;
    st.combo = 0;
    st.comboTimer = 0;
    st.blasterLv = 1;
    st.bladesLv = 1;
    st.lightningLv = 0;
    st.novaLv = 0;
    st.fireTimer = 0;
    st.lightningTimer = 0;
    st.novaTimer = 0;
    st.bladeAngle = 0;
    st.spawnTimer = 0.2;
    st.shake = 0;
    st.afterimages = [];
    st.enemies = [];
    st.bullets = [];
    st.gems = [];
    st.particles = [];
    st.floats = [];
    st.arcs = [];
    st.novaRings = [];
    setRevivesCount(0);
    setRewardClaimed(false);
    setOverdriveQ(null);
    setHud({
      hp: 120,
      maxHp: 120,
      shield: 20,
      level: 1,
      xp: 0,
      xpNext: 38,
      wave: 1,
      kills: 0,
      score: 0,
      dashCd: 0,
      bossHp: 0,
      bossMaxHp: 0,
      combo: 0,
    });
    setPhase('playing');
  }, []);

  // Keyboard listeners
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if (k === ' ' || k === 'shift') {
        if (engineRef.current.running && !engineRef.current.paused) {
          e.preventDefault();
          triggerDash();
        }
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [triggerDash]);

  useEffect(() => {
    engineRef.current.paused = phase !== 'playing';
  }, [phase]);

  // Main 60fps Arena Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();
    let hudSync = 0;

    const spawnBurst = (x: number, y: number, color: string, count = 8) => {
      const st = engineRef.current;
      for (let i = 0; i < count; i += 1) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const spd = 45 + Math.random() * 115;
        st.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color,
          size: 2 + Math.random() * 3,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
        });
      }
    };

    const damageEnemy = (en: Enemy, dmg: number, hitColor = '#38bdf8') => {
      const st = engineRef.current;
      en.hp -= dmg;
      en.flash = 0.12;
      st.floats.push({
        x: en.x + (Math.random() - 0.5) * 14,
        y: en.y - en.radius,
        text: `${Math.round(dmg)}`,
        color: hitColor,
        life: 0.55,
      });
    };

    const spawnEnemy = (kindOverride?: Enemy['kind']) => {
      const st = engineRef.current;
      const side = Math.floor(Math.random() * 4);
      let x = 0;
      let y = 0;
      if (side === 0) {
        x = Math.random() * W;
        y = -24;
      } else if (side === 1) {
        x = W + 24;
        y = Math.random() * H;
      } else if (side === 2) {
        x = Math.random() * W;
        y = H + 24;
      } else {
        x = -24;
        y = Math.random() * H;
      }

      const roll = Math.random();
      const kind: Enemy['kind'] =
        kindOverride ??
        (st.wave >= 3 && roll > 0.84 ? 'tank' : st.wave >= 2 && roll > 0.58 ? 'dasher' : 'swarmer');

      const waveScale = 1 + (st.wave - 1) * 0.28;
      if (kind === 'boss') {
        const hp = Math.round(420 * waveScale);
        st.enemies.push({
          id: st.nextId++,
          kind,
          x,
          y,
          hp,
          maxHp: hp,
          speed: 58 + st.wave * 2,
          radius: 26,
          color: '#f43f5e',
          xpValue: 45,
          flash: 0,
        });
        return;
      }
      if (kind === 'tank') {
        const hp = Math.round(92 * waveScale);
        st.enemies.push({
          id: st.nextId++,
          kind,
          x,
          y,
          hp,
          maxHp: hp,
          speed: 52 + st.wave * 2,
          radius: 17,
          color: '#f97316',
          xpValue: 16,
          flash: 0,
        });
        return;
      }
      if (kind === 'dasher') {
        const hp = Math.round(28 * waveScale);
        st.enemies.push({
          id: st.nextId++,
          kind,
          x,
          y,
          hp,
          maxHp: hp,
          speed: 122 + st.wave * 5,
          radius: 11,
          color: '#e879f9',
          xpValue: 9,
          flash: 0,
        });
        return;
      }
      const hp = Math.round(34 * waveScale);
      st.enemies.push({
        id: st.nextId++,
        kind: 'swarmer',
        x,
        y,
        hp,
        maxHp: hp,
        speed: 78 + st.wave * 4,
        radius: 12,
        color: '#22d3ee',
        xpValue: 7,
        flash: 0,
      });
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const rawDt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = engineRef.current;

      if (st.running && !st.paused) {
        const dt = rawDt;
        if (st.invuln > 0) st.invuln = Math.max(0, st.invuln - dt);
        if (st.dashCd > 0) st.dashCd = Math.max(0, st.dashCd - dt);
        if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 2.5);
        if (st.comboTimer > 0) {
          st.comboTimer -= dt;
          if (st.comboTimer <= 0) st.combo = 0;
        }

        // Player Movement (Keyboard + Touch Drag)
        let mx = 0;
        let my = 0;
        const keys = keysRef.current;
        if (keys.w || keys.arrowup) my -= 1;
        if (keys.s || keys.arrowdown) my += 1;
        if (keys.a || keys.arrowleft) mx -= 1;
        if (keys.d || keys.arrowright) mx += 1;
        if (mx === 0 && my === 0 && dragVecRef.current.active) {
          mx = dragVecRef.current.dx;
          my = dragVecRef.current.dy;
        }
        const mLen = Math.hypot(mx, my);
        if (mLen > 0.01) {
          const speed = st.dashTimer > 0 ? st.moveSpeed * 2.75 : st.moveSpeed;
          if (st.dashTimer > 0) {
            st.afterimages.push({ x: st.px, y: st.py, life: 0.25 });
          }
          st.px = Math.max(18, Math.min(W - 18, st.px + (mx / mLen) * speed * dt));
          st.py = Math.max(18, Math.min(H - 18, st.py + (my / mLen) * speed * dt));
        }
        if (st.dashTimer > 0) st.dashTimer = Math.max(0, st.dashTimer - dt);

        // Wave progression & spawning
        st.waveTimer += dt;
        if (st.waveTimer >= 16) {
          st.waveTimer = 0;
          st.wave += 1;
          soundFx.playWaveStart();
          if (st.wave % 3 === 0) {
            spawnEnemy('boss');
            st.floats.push({
              x: W / 2,
              y: 80,
              text: `⚠️ WAVE ${st.wave} BOSS!`,
              color: '#fb7185',
              life: 1.8,
            });
          }
        }
        st.spawnTimer -= dt;
        if (st.spawnTimer <= 0 && st.enemies.length < 48) {
          const count = st.wave >= 4 ? 2 : 1;
          for (let s = 0; s < count; s += 1) spawnEnemy();
          st.spawnTimer = Math.max(0.28, 1.05 - st.wave * 0.08);
        }

        // Weapon 1: Auto-aim Pulse Blaster
        st.fireTimer -= dt;
        if (st.fireTimer <= 0 && st.enemies.length > 0) {
          let nearest: Enemy | null = null;
          let bestDist = Infinity;
          for (const en of st.enemies) {
            const d = Math.hypot(en.x - st.px, en.y - st.py);
            if (d < bestDist) {
              bestDist = d;
              nearest = en;
            }
          }
          if (nearest) {
            const baseAng = Math.atan2(nearest.y - st.py, nearest.x - st.px);
            const shots = Math.min(5, st.blasterLv);
            const spread = 0.14;
            for (let s = 0; s < shots; s += 1) {
              const offset = (s - (shots - 1) / 2) * spread;
              const ang = baseAng + offset;
              st.bullets.push({
                x: st.px,
                y: st.py,
                vx: Math.cos(ang) * 430,
                vy: Math.sin(ang) * 430,
                damage: 20 + st.blasterLv * 6,
                pierce: st.blasterLv >= 3 ? 2 : 1,
                color: '#38bdf8',
                life: 1.4,
              });
            }
            st.fireTimer = Math.max(0.22, 0.52 - st.blasterLv * 0.05);
          }
        }

        // Weapon 2: Orbiting Plasma Blades
        if (st.bladesLv > 0) {
          st.bladeAngle += dt * (2.6 + st.bladesLv * 0.55);
          const bladeCount = Math.min(5, st.bladesLv);
          const orbitR = 54 + st.bladesLv * 4;
          for (let b = 0; b < bladeCount; b += 1) {
            const a = st.bladeAngle + (Math.PI * 2 * b) / bladeCount;
            const bx = st.px + Math.cos(a) * orbitR;
            const by = st.py + Math.sin(a) * orbitR;
            for (const en of st.enemies) {
              if (Math.hypot(en.x - bx, en.y - by) <= en.radius + 10) {
                if (en.flash <= 0) {
                  damageEnemy(en, 15 + st.bladesLv * 6, '#34d399');
                  spawnBurst(en.x, en.y, '#34d399', 4);
                }
              }
            }
          }
        }

        // Weapon 3: Chain Lightning
        if (st.lightningLv > 0) {
          st.lightningTimer -= dt;
          if (st.lightningTimer <= 0 && st.enemies.length > 0) {
            const sorted = [...st.enemies].sort(
              (a, b) => Math.hypot(a.x - st.px, a.y - st.py) - Math.hypot(b.x - st.px, b.y - st.py)
            );
            const chains = Math.min(2 + st.lightningLv, sorted.length);
            const pts: { x: number; y: number }[] = [{ x: st.px, y: st.py }];
            for (let c = 0; c < chains; c += 1) {
              const target = sorted[c];
              pts.push({ x: target.x, y: target.y });
              damageEnemy(target, 28 + st.lightningLv * 11, '#facc15');
            }
            st.arcs.push({ points: pts, life: 0.24 });
            st.lightningTimer = Math.max(1.2, 2.5 - st.lightningLv * 0.25);
          }
        }

        // Weapon 4: Cryo Nova Pulse
        if (st.novaLv > 0) {
          st.novaTimer -= dt;
          if (st.novaTimer <= 0) {
            const maxR = 115 + st.novaLv * 22;
            st.novaRings.push({ x: st.px, y: st.py, r: 16, maxR, life: 0.38 });
            for (const en of st.enemies) {
              const d = Math.hypot(en.x - st.px, en.y - st.py);
              if (d <= maxR) {
                damageEnemy(en, 24 + st.novaLv * 10, '#c084fc');
                if (d > 1) {
                  en.x += ((en.x - st.px) / d) * 28;
                  en.y += ((en.y - st.py) / d) * 28;
                }
              }
            }
            st.novaTimer = Math.max(2.1, 4.0 - st.novaLv * 0.35);
          }
        }

        // Update Bullets
        for (let i = st.bullets.length - 1; i >= 0; i -= 1) {
          const b = st.bullets[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.life -= dt;
          if (b.life <= 0 || b.x < -30 || b.x > W + 30 || b.y < -30 || b.y > H + 30) {
            st.bullets.splice(i, 1);
            continue;
          }
          for (const en of st.enemies) {
            if (Math.hypot(en.x - b.x, en.y - b.y) <= en.radius + 6) {
              damageEnemy(en, b.damage);
              spawnBurst(b.x, b.y, b.color, 4);
              b.pierce -= 1;
              if (b.pierce <= 0) {
                st.bullets.splice(i, 1);
                break;
              }
            }
          }
        }

        // Update Enemies & Player Collision
        for (let i = st.enemies.length - 1; i >= 0; i -= 1) {
          const en = st.enemies[i];
          if (en.flash > 0) en.flash = Math.max(0, en.flash - dt);
          if (en.hp <= 0) {
            st.enemies.splice(i, 1);
            st.kills += 1;
            st.combo += 1;
            st.comboTimer = 3.0;
            st.score += (en.kind === 'boss' ? 400 : en.kind === 'tank' ? 45 : 15) + st.combo * 2;
            st.gems.push({
              x: en.x,
              y: en.y,
              val: en.xpValue,
              color: en.kind === 'boss' ? '#facc15' : '#38bdf8',
            });
            spawnBurst(en.x, en.y, en.color, en.kind === 'boss' ? 22 : 10);
            if (en.kind === 'boss') st.shake = 0.55;
            continue;
          }

          const ang = Math.atan2(st.py - en.y, st.px - en.x);
          en.x += Math.cos(ang) * en.speed * dt;
          en.y += Math.sin(ang) * en.speed * dt;

          const distToPlayer = Math.hypot(en.x - st.px, en.y - st.py);
          if (distToPlayer <= en.radius + 14 && st.invuln <= 0) {
            const rawHit = en.kind === 'boss' ? 26 : en.kind === 'tank' ? 18 : 12;
            st.invuln = 0.55;
            st.shake = 0.4;
            soundFx.playShieldBreak();
            if (st.shield > 0) {
              const absorbed = Math.min(st.shield, rawHit);
              st.shield -= absorbed;
              const rem = rawHit - absorbed;
              st.hp = Math.max(0, st.hp - rem);
            } else {
              st.hp = Math.max(0, st.hp - rawHit);
            }
            if (st.hp <= 0) {
              st.running = false;
              setPhase('revive');
              break;
            }
          }
        }

        // Update XP Crystals + Magnet + Level Up
        for (let i = st.gems.length - 1; i >= 0; i -= 1) {
          const g = st.gems[i];
          const d = Math.hypot(st.px - g.x, st.py - g.y);
          if (d <= st.magnetRange) {
            const pull = 360 * dt;
            g.x += ((st.px - g.x) / Math.max(1, d)) * pull;
            g.y += ((st.py - g.y) / Math.max(1, d)) * pull;
          }
          if (d <= 20) {
            st.xp += g.val;
            st.score += 10;
            st.gems.splice(i, 1);
            soundFx.playGemCollect();
            if (st.xp >= st.xpNext) {
              st.xp -= st.xpNext;
              st.level += 1;
              st.xpNext = Math.round(st.xpNext * 1.32 + 12);
              st.paused = true;
              setUpgradeOptions(pickUpgradeChoices(st.level + st.kills));
              setOverdriveQ(null);
              setOverdriveInput('');
              setOverdriveStatus(null);
              setPhase('levelup');
            }
          }
        }

        // Particles, floats, arcs, rings
        for (let i = st.particles.length - 1; i >= 0; i -= 1) {
          const p = st.particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          if (p.life <= 0) st.particles.splice(i, 1);
        }
        for (let i = st.floats.length - 1; i >= 0; i -= 1) {
          const f = st.floats[i];
          f.y -= 28 * dt;
          f.life -= dt;
          if (f.life <= 0) st.floats.splice(i, 1);
        }
        for (let i = st.arcs.length - 1; i >= 0; i -= 1) {
          st.arcs[i].life -= dt;
          if (st.arcs[i].life <= 0) st.arcs.splice(i, 1);
        }
        for (let i = st.novaRings.length - 1; i >= 0; i -= 1) {
          const nr = st.novaRings[i];
          nr.r += (nr.maxR / 0.38) * dt;
          nr.life -= dt;
          if (nr.life <= 0) st.novaRings.splice(i, 1);
        }
        for (let i = st.afterimages.length - 1; i >= 0; i -= 1) {
          st.afterimages[i].life -= dt;
          if (st.afterimages[i].life <= 0) st.afterimages.splice(i, 1);
        }
      }

      // Render 60fps Arena
      ctx.save();
      if (st.shake > 0) {
        ctx.translate((Math.random() - 0.5) * 9 * st.shake, (Math.random() - 0.5) * 9 * st.shake);
      }

      const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 460);
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(1, '#040711');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle scrolling cyber grid centered on player parallax
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      const gxOff = -(st.px * 0.25) % 40;
      const gyOff = -(st.py * 0.25) % 40;
      for (let x = gxOff; x < W; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = gyOff; y < H; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Cryo Nova Rings
      for (const nr of st.novaRings) {
        ctx.strokeStyle = `rgba(192, 132, 252, ${Math.max(0, nr.life * 2.2)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(nr.x, nr.y, nr.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // XP Crystals
      for (const g of st.gems) {
        ctx.fillStyle = g.color;
        ctx.beginPath();
        ctx.moveTo(g.x, g.y - 6);
        ctx.lineTo(g.x + 5, g.y);
        ctx.lineTo(g.x, g.y + 6);
        ctx.lineTo(g.x - 5, g.y);
        ctx.closePath();
        ctx.fill();
      }

      // Dash Afterimages
      for (const af of st.afterimages) {
        ctx.fillStyle = `rgba(56, 189, 248, ${af.life * 1.8})`;
        ctx.beginPath();
        ctx.arc(af.x, af.y, 13, 0, Math.PI * 2);
        ctx.fill();
      }

      // Orbiting Plasma Blades
      if (st.bladesLv > 0) {
        const bladeCount = Math.min(5, st.bladesLv);
        const orbitR = 54 + st.bladesLv * 4;
        for (let b = 0; b < bladeCount; b += 1) {
          const a = st.bladeAngle + (Math.PI * 2 * b) / bladeCount;
          const bx = st.px + Math.cos(a) * orbitR;
          const by = st.py + Math.sin(a) * orbitR;
          ctx.fillStyle = '#34d399';
          ctx.beginPath();
          ctx.arc(bx, by, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ecfdf5';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx - 6, by);
          ctx.lineTo(bx + 6, by);
          ctx.moveTo(bx, by - 6);
          ctx.lineTo(bx, by + 6);
          ctx.stroke();
        }
      }

      // Player Avatar (Neon Fox Ship)
      ctx.save();
      ctx.translate(st.px, st.py);
      if (st.shield > 0) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = st.invuln > 0 && Math.floor(now / 60) % 2 === 0 ? '#f8fafc' : '#2563eb';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🦊', 0, 5);
      ctx.restore();

      // Enemies
      for (const en of st.enemies) {
        ctx.save();
        ctx.translate(en.x, en.y);
        ctx.fillStyle = en.flash > 0 ? '#ffffff' : en.color;
        ctx.beginPath();
        const sides = en.kind === 'boss' ? 8 : en.kind === 'tank' ? 6 : 3;
        for (let s = 0; s < sides; s += 1) {
          const ang = (Math.PI * 2 * s) / sides + (en.kind === 'boss' ? now * 0.002 : 0);
          const rx = Math.cos(ang) * en.radius;
          const ry = Math.sin(ang) * en.radius;
          if (s === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fill();
        if (en.hp < en.maxHp) {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-en.radius, -en.radius - 7, en.radius * 2, 4);
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(-en.radius, -en.radius - 7, (en.hp / en.maxHp) * en.radius * 2, 4);
        }
        ctx.restore();
      }

      // Bullets
      for (const b of st.bullets) {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chain Lightning Arcs
      for (const arc of st.arcs) {
        ctx.strokeStyle = `rgba(250, 204, 21, ${Math.min(1, arc.life * 4)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        arc.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x + (Math.random() - 0.5) * 10, pt.y + (Math.random() - 0.5) * 10);
        });
        ctx.stroke();
      }

      // Particles & Floating Damage Numbers
      for (const p of st.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      for (const f of st.floats) {
        ctx.globalAlpha = Math.max(0, f.life * 1.6);
        ctx.fillStyle = f.color;
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      hudSync += rawDt;
      if (hudSync >= 0.08) {
        hudSync = 0;
        const boss = st.enemies.find((e) => e.kind === 'boss');
        setHud({
          hp: Math.ceil(st.hp),
          maxHp: st.maxHp,
          shield: Math.ceil(st.shield),
          level: st.level,
          xp: st.xp,
          xpNext: st.xpNext,
          wave: st.wave,
          kills: st.kills,
          score: st.score,
          dashCd: Number(st.dashCd.toFixed(1)),
          bossHp: boss ? Math.ceil(boss.hp) : 0,
          bossMaxHp: boss ? boss.maxHp : 0,
          combo: st.combo,
        });
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const applyUpgrade = (id: UpgradeCard['id'], mult = 1) => {
    const st = engineRef.current;
    for (let m = 0; m < mult; m += 1) {
      if (id === 'blaster') st.blasterLv += 1;
      if (id === 'blades') st.bladesLv += 1;
      if (id === 'lightning') st.lightningLv += 1;
      if (id === 'nova') st.novaLv += 1;
      if (id === 'speed_magnet') {
        st.moveSpeed += 26;
        st.magnetRange += 32;
      }
      if (id === 'armor_heal') {
        st.maxHp += 35;
        st.hp = Math.min(st.maxHp, st.hp + 45);
      }
    }
    if (mult >= 2) st.hp = Math.min(st.maxHp, st.hp + 35);
    soundFx.playSuccess();
    st.paused = false;
    setPhase('playing');
  };

  const handleOpenOverdrive = () => {
    const valid = questionPool.filter(
      (q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT'
    );
    const q = generateFreshQuestions(valid)[0] || questionPool[0];
    if (q) {
      setOverdriveQ(q);
      setOverdriveInput('');
      setOverdriveStatus(null);
    }
  };

  const submitOverdriveAnswer = (chosen: string) => {
    if (!overdriveQ) return;
    const ok = checkQuestionAnswer(overdriveQ, chosen);
    if (ok) {
      applyUpgrade(upgradeOptions[0].id, 2);
      showToast('OVERDRIVE! 2x Upgrade + +35 HP!');
      setOverdriveQ(null);
    } else {
      soundFx.playError();
      setOverdriveStatus('Missed! Pick a normal upgrade below.');
      setOverdriveQ(null);
    }
  };

  const handleUseGemPowerup = async (cost: number, kind: 'shield' | 'emp') => {
    if (userGems < cost) {
      showToast(`Need ${cost} Gems!`);
      return;
    }
    try {
      await onSpendGems(cost, `Neon Swarm: ${kind}`);
      const st = engineRef.current;
      if (kind === 'shield') {
        st.shield += 75;
        soundFx.playPowerUp();
        showToast('+75 Plasma Shield activated!');
      } else {
        st.enemies = st.enemies.map((en) => ({
          ...en,
          hp: en.hp - 120,
          flash: 0.25,
        }));
        st.shake = 0.6;
        soundFx.playSpellCast('lightning');
        showToast('EMP NUKE wiped the swarm!');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to spend Gems.');
    }
  };

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>, isDown: boolean) => {
    if (phase !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top) * scaleY;
    const st = engineRef.current;
    if (isDown || dragVecRef.current.active) {
      dragVecRef.current = { active: true, dx: cx - st.px, dy: cy - st.py };
    }
  };

  const stopCanvasPointer = () => {
    dragVecRef.current = { active: false, dx: 0, dy: 0 };
  };

  const endGameAndClaim = async () => {
    const st = engineRef.current;
    const finalScore = st.score;
    const earnedXp = Math.min(240, 20 + Math.floor(finalScore / 25));
    const earnedGems = Math.min(55, 6 + Math.floor(st.wave * 2 + revivesCount * 5));
    setRewardClaimed(true);
    await onCreditRewards({
      score: finalScore,
      revivesCompleted: revivesCount,
      earnedXp,
      earnedGems,
    });
  };

  return (
    <div className="space-y-4">
      {phase === 'revive' && (
        <MathReviveGate
          reasonTitle="Reactor Overloaded! 5-Question Core Reboot"
          subtitle="Solve 5 math questions to reboot with 100 HP & blast back all enemies!"
          questionPool={questionPool}
          requiredCount={5}
          onReviveComplete={() => {
            const st = engineRef.current;
            st.hp = Math.min(st.maxHp, 100);
            st.shield = 35;
            st.invuln = 2.0;
            st.enemies = st.enemies.map((en) => {
              const d = Math.hypot(en.x - st.px, en.y - st.py);
              return d < 220 ? { ...en, hp: en.hp - 160 } : en;
            });
            st.running = true;
            st.paused = false;
            setRevivesCount((c) => c + 1);
            setPhase('playing');
          }}
          onGiveUp={() => {
            setPhase('gameover');
            void endGameAndClaim();
          }}
        />
      )}

      {/* Header */}
      <div className="milo-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="rounded-xl border border-[var(--milo-border)] p-2 hover:bg-[var(--milo-surface-elevated)]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="text-xs font-extrabold text-cyan-400 uppercase">
              60fps Action Arena • Move, Dash, Upgrade &amp; Overdrive
            </div>
            <h2 className="text-lg font-extrabold">Neon Swarm: Math Survivors</h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-3 py-1 text-rose-300">
            <Heart className="h-3.5 w-3.5" /> {hud.hp}/{hud.maxHp}
          </span>
          {hud.shield > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/20 px-3 py-1 text-cyan-300">
              <Shield className="h-3.5 w-3.5" /> {hud.shield}
            </span>
          )}
          <span className="rounded-full bg-amber-500/20 px-3 py-1 text-amber-300">
            Wave {hud.wave} • Lv {hud.level}
          </span>
          <span className="font-mono-math rounded-full bg-purple-500/20 px-3 py-1 text-purple-200">
            {hud.score} pts {hud.combo >= 3 ? `(${hud.combo}x)` : ''}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-3 py-1 text-cyan-300">
            <Gem className="h-3.5 w-3.5" /> {userGems}
          </span>
        </div>
      </div>

      {/* XP Bar */}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all"
          style={{
            width: `${Math.min(100, Math.round((hud.xp / Math.max(1, hud.xpNext)) * 100))}%`,
          }}
        />
      </div>

      {toast && (
        <div className="rounded-2xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-2 text-center text-xs font-extrabold text-cyan-200">
          {toast}
        </div>
      )}

      {/* Boss Bar */}
      {hud.bossMaxHp > 0 && (
        <div className="rounded-2xl border border-rose-500/50 bg-rose-950/40 px-4 py-2">
          <div className="mb-1 flex justify-between text-xs font-extrabold text-rose-300">
            <span>⚠️ NEON OVERLORD BOSS</span>
            <span>
              {hud.bossHp} / {hud.bossMaxHp} HP
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-900">
            <div
              className="h-full bg-rose-500 transition-all"
              style={{ width: `${Math.max(0, (hud.bossHp / hud.bossMaxHp) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Main Arena + Overlays */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-[var(--milo-border)] bg-slate-950 shadow-2xl">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onPointerDown={(e) => handleCanvasPointer(e, true)}
          onPointerMove={(e) => handleCanvasPointer(e, false)}
          onPointerUp={stopCanvasPointer}
          onPointerCancel={stopCanvasPointer}
          onPointerLeave={stopCanvasPointer}
          className="block h-auto w-full touch-none select-none"
        />

        {phase === 'ready' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 p-6 text-center backdrop-blur-xs">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-extrabold text-cyan-300">
              <Sparkles className="h-4 w-4" /> AUTO-FIRING SURVIVOR ARENA
            </div>
            <h3 className="mt-2 text-2xl font-black text-white">Survive the Neon Swarm</h3>
            <p className="mt-1.5 max-w-md text-xs text-slate-300">
              Move with WASD / Arrow Keys or drag anywhere on the arena. Press Space (or tap Dash)
              for invulnerable boosts, collect blue XP crystals to level up, and solve Math
              Overdrive questions for 2x upgrades!
            </p>
            <button
              type="button"
              onClick={resetRun}
              className="milo-tactile-btn mt-4 inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#0284C7] bg-[#0EA5E9] px-7 py-3 text-sm font-black text-white"
            >
              <Play className="h-4 w-4 fill-current" /> Launch Arena
            </button>
          </div>
        )}

        {phase === 'levelup' && (
          <div className="absolute inset-0 flex flex-col justify-center overflow-y-auto bg-slate-950/90 p-4 sm:p-6 backdrop-blur-sm">
            <div className="mx-auto w-full max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-amber-300 uppercase">
                    Level {hud.level} Upgrade Draft
                  </div>
                  <h3 className="text-lg font-black text-white">Choose Your Power Upgrade</h3>
                </div>
                {!overdriveQ && (
                  <button
                    type="button"
                    onClick={handleOpenOverdrive}
                    className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-4 border-[#B45309] bg-[#F59E0B] px-3.5 py-2 text-xs font-black text-slate-950"
                  >
                    <Flame className="h-4 w-4" /> Solve Math for 2x Overdrive!
                  </button>
                )}
              </div>

              {overdriveStatus && (
                <div className="rounded-xl bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-200">
                  {overdriveStatus}
                </div>
              )}

              {overdriveQ ? (
                <div className="space-y-3 rounded-2xl border-2 border-amber-400/60 bg-slate-900 p-4">
                  <div className="text-xs font-extrabold text-amber-300 uppercase">
                    Math Overdrive Challenge (2x Upgrade + +35 HP)
                  </div>
                  <div className="text-sm font-extrabold text-white">{overdriveQ.prompt}</div>
                  {overdriveQ.choices.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {overdriveQ.choices.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => submitOverdriveAnswer(c)}
                          className="rounded-xl border border-[var(--milo-border)] bg-slate-800 px-3 py-2 text-xs font-extrabold text-white hover:border-amber-400"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        submitOverdriveAnswer(overdriveInput);
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={overdriveInput}
                        onChange={(e) => setOverdriveInput(e.target.value)}
                        placeholder="Answer..."
                        className="flex-1 rounded-xl border border-[var(--milo-border)] bg-slate-800 px-3 py-2 text-xs font-bold text-white"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950"
                      >
                        Check
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {upgradeOptions.map((up) => (
                    <button
                      key={up.id}
                      type="button"
                      onClick={() => applyUpgrade(up.id, 1)}
                      className={`milo-tactile-btn flex flex-col justify-between rounded-2xl border-2 border-b-4 p-3.5 text-left transition hover:brightness-110 ${up.accent}`}
                    >
                      <div>
                        <span className="rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-black">
                          {up.badge}
                        </span>
                        <div className="mt-1.5 text-sm font-black">{up.title}</div>
                        <p className="mt-1 text-[11px] opacity-90">{up.desc}</p>
                      </div>
                      <div className="mt-3 text-[11px] font-black">Equip Upgrade →</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {phase === 'gameover' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 p-6 text-center backdrop-blur-sm">
            <h3 className="text-2xl font-black text-white">Arena Run Complete!</h3>
            <p className="mt-1 text-sm font-bold text-cyan-300">
              Score: {hud.score} • Wave {hud.wave} • {hud.kills} Swarm Defeated
            </p>
            {rewardClaimed && (
              <div className="mt-2 rounded-full bg-emerald-500/20 px-4 py-1 text-xs font-extrabold text-emerald-300">
                XP &amp; Gems Credited!
              </div>
            )}
            <button
              type="button"
              onClick={resetRun}
              className="milo-tactile-btn mt-4 rounded-2xl border-b-4 border-[#0284C7] bg-[#0EA5E9] px-6 py-3 text-xs font-black text-white"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      {/* Mobile Touch Controls + Gem Tactical Power-Ups */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="milo-card flex flex-wrap items-center justify-between gap-2 rounded-2xl p-3">
          <div className="text-xs text-[var(--milo-text-secondary)]">
            <strong>Controls:</strong> WASD / Arrows or touch-drag arena • <strong>Dash</strong>{' '}
            (Space)
          </div>
          <button
            type="button"
            disabled={phase !== 'playing' || hud.dashCd > 0}
            onClick={triggerDash}
            className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-2 text-xs font-black text-white disabled:opacity-45"
          >
            <Zap className="h-3.5 w-3.5" />
            {hud.dashCd > 0 ? `Dash (${hud.dashCd}s)` : 'Neon Dash'}
          </button>
        </div>

        <div className="milo-card flex flex-wrap items-center justify-between gap-2 rounded-2xl p-3">
          <button
            type="button"
            disabled={phase !== 'playing' || userGems < 15}
            onClick={() => void handleUseGemPowerup(15, 'shield')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-extrabold text-cyan-200 disabled:opacity-45"
          >
            <Shield className="h-3.5 w-3.5" /> +75 Shield (15 💎)
          </button>
          <button
            type="button"
            disabled={phase !== 'playing' || userGems < 25}
            onClick={() => void handleUseGemPowerup(25, 'emp')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-extrabold text-amber-200 disabled:opacity-45"
          >
            <Zap className="h-3.5 w-3.5" /> EMP Blast (25 💎)
          </button>
        </div>
      </div>

      {leaderboard.length > 0 && (
        <div className="milo-card space-y-2 rounded-3xl p-4">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300 uppercase">
            <Trophy className="h-4 w-4" /> Top Swarm Survivors
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {leaderboard.slice(0, 6).map((row, idx) => (
              <div
                key={row.userId}
                className="flex items-center justify-between rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
              >
                <span className="truncate">
                  #{idx + 1} {row.displayName}
                </span>
                <span className="font-mono-math text-cyan-300">{row.bestScore}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

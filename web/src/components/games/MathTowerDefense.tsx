import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpCircle,
  CheckCircle2,
  Coins,
  FastForward,
  Heart,
  Play,
  Shield,
  Snowflake,
  Sparkles,
  Trash2,
  XCircle,
  Zap,
} from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import { soundFx } from '../../engine/soundFx';
import type { GameLeaderboardEntry, MathQuestion } from '../../types/models';
import { MathReviveGate } from '../MathReviveGate';

type TowerKind = 'archer' | 'frost' | 'tesla' | 'mortar';
type TargetMode = 'first' | 'strong' | 'close';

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
    range: 112,
    damage: 18,
    cooldown: 0.42,
    color: '#10b981',
    emoji: '🏹',
  },
  {
    kind: 'frost',
    name: 'Frost Cannon',
    cost: 90,
    range: 105,
    damage: 16,
    cooldown: 0.72,
    color: '#38bdf8',
    emoji: '❄️',
  },
  {
    kind: 'tesla',
    name: 'Tesla Coil',
    cost: 135,
    range: 122,
    damage: 30,
    cooldown: 0.62,
    color: '#facc15',
    emoji: '⚡',
  },
  {
    kind: 'mortar',
    name: 'Mortar Forge',
    cost: 170,
    range: 168,
    damage: 52,
    cooldown: 1.18,
    color: '#f97316',
    emoji: '🔥',
  },
];

const WAYPOINTS = [
  { x: 0, y: 88 },
  { x: 185, y: 88 },
  { x: 185, y: 310 },
  { x: 405, y: 310 },
  { x: 405, y: 105 },
  { x: 605, y: 105 },
  { x: 605, y: 290 },
  { x: 760, y: 290 },
];

const CW = 760;
const CH = 410;

interface PlacedTower {
  id: number;
  kind: TowerKind;
  x: number;
  y: number;
  level: number;
  cd: number;
  angle: number;
  targetMode: TargetMode;
  spentGold: number;
}

interface EnemyUnit {
  kind: 'scout' | 'grunt' | 'tank' | 'boss';
  x: number;
  y: number;
  wpIdx: number;
  progressDist: number;
  hp: number;
  maxHp: number;
  speed: number;
  slowTimer: number;
  color: string;
  radius: number;
  rewardGold: number;
}

interface ProjectileFx {
  kind: TowerKind;
  pts: { x: number; y: number }[];
  color: string;
  life: number;
  maxLife: number;
}

interface ExplosionFx {
  x: number;
  y: number;
  maxR: number;
  color: string;
  life: number;
}

interface FloatPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number) {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}

function isSpotValid(x: number, y: number, towers: PlacedTower[]): boolean {
  if (x < 24 || x > CW - 24 || y < 24 || y > CH - 24) return false;
  for (let i = 0; i < WAYPOINTS.length - 1; i += 1) {
    if (
      distToSegment(x, y, WAYPOINTS[i].x, WAYPOINTS[i].y, WAYPOINTS[i + 1].x, WAYPOINTS[i + 1].y) <
      34
    ) {
      return false;
    }
  }
  if (towers.some((t) => Math.hypot(t.x - x, t.y - y) < 36)) return false;
  return true;
}

function pickSupplyQuestion(pool: MathQuestion[]): MathQuestion {
  const usable = pool.filter((q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT');
  const src = usable.length > 0 ? usable : pool;
  if (src.length === 0) {
    const a = 7 + Math.floor(Math.random() * 11);
    const b = 4 + Math.floor(Math.random() * 9);
    return {
      id: 'td_fb',
      unitId: 1,
      lessonId: 'td',
      standardCode: 'MATH.FLUENCY',
      domain: 'NUMERICAL_REASONING',
      prompt: `Supply Drop Check: What is ${a} × ${b}?`,
      kind: 'MULTIPLE_CHOICE',
      choices: [String(a * b), String(a * b + 5), String(a * b - 3), String((a + 1) * b)],
      correctAnswer: String(a * b),
      secondaryChoices: [],
      hint1: 'Multiply cleanly!',
      hint2: '',
      stepByStepExplanation: [],
      visualType: 'NONE',
      visualConfig: {},
      points: 10,
      allowCalculator: false,
    };
  }
  return generateFreshQuestions([src[Math.floor(Math.random() * src.length)]])[0];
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
  const [gold, setGold] = useState(160);
  const [lives, setLives] = useState(18);
  const [wave, setWave] = useState(0);
  const [waveRunning, setWaveRunning] = useState(false);
  const [speedMult, setSpeedMult] = useState<1 | 2 | 3>(1);
  const [selectedKind, setSelectedKind] = useState<TowerKind>('archer');
  const [selectedTowerSnap, setSelectedTowerSnap] = useState<PlacedTower | null>(null);
  const [overchargeSec, setOverchargeSec] = useState(0);
  const [revives, setRevives] = useState(0);
  const [showRevive, setShowRevive] = useState(false);
  const [supplyQ, setSupplyQ] = useState<MathQuestion | null>(null);
  const [supplyInput, setSupplyInput] = useState('');
  const [supplyFeedback, setSupplyFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [toast, setToast] = useState<string | null>(null);

  const hoverRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });
  const selectedKindRef = useRef<TowerKind>(selectedKind);
  const selectedTowerIdRef = useRef<number | null>(null);

  const engineRef = useRef({
    towers: [] as PlacedTower[],
    enemies: [] as EnemyUnit[],
    projectiles: [] as ProjectileFx[],
    explosions: [] as ExplosionFx[],
    floats: [] as FloatPopup[],
    spawnQueue: 0,
    spawnIdx: 0,
    spawnTimer: 0,
    waveNum: 0,
    gold: 160,
    lives: 18,
    speedMult: 1 as 1 | 2 | 3,
    overchargeSec: 0,
    paused: false,
    nextTowerId: 1,
    revives: 0,
    pendingFreeze: false,
  });

  useEffect(() => {
    selectedKindRef.current = selectedKind;
  }, [selectedKind]);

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
            en.slowTimer = 5.5;
            en.hp -= 45;
          }
          st.explosions.push({ x: CW / 2, y: CH / 2, maxR: 380, color: '#38bdf8', life: 0.45 });
        }
        if (st.overchargeSec > 0) st.overchargeSec = Math.max(0, st.overchargeSec - dt);

        // Spawn Enemies (Scout / Grunt / Tank / Wave-5 Boss)
        if (st.spawnQueue > 0) {
          st.spawnTimer -= dt;
          if (st.spawnTimer <= 0) {
            st.spawnQueue -= 1;
            st.spawnIdx += 1;
            st.spawnTimer = Math.max(0.28, 0.85 - st.waveNum * 0.035);
            const isBossWave = st.waveNum % 5 === 0 && st.spawnQueue === 0;
            const kind: EnemyUnit['kind'] = isBossWave
              ? 'boss'
              : st.spawnIdx % 5 === 0 && st.waveNum >= 2
                ? 'tank'
                : st.spawnIdx % 3 === 0
                  ? 'scout'
                  : 'grunt';

            const baseHp = 46 + st.waveNum * 30 + st.waveNum * st.waveNum * 2.5;
            const hp =
              kind === 'boss'
                ? Math.round(baseHp * 5.2)
                : kind === 'tank'
                  ? Math.round(baseHp * 2.1)
                  : kind === 'scout'
                    ? Math.round(baseHp * 0.72)
                    : Math.round(baseHp);
            const spd =
              kind === 'boss'
                ? 44 + st.waveNum * 2
                : kind === 'tank'
                  ? 48 + st.waveNum * 2.5
                  : kind === 'scout'
                    ? 105 + st.waveNum * 5
                    : 68 + st.waveNum * 4;

            st.enemies.push({
              kind,
              x: WAYPOINTS[0].x,
              y: WAYPOINTS[0].y,
              wpIdx: 1,
              progressDist: 0,
              hp,
              maxHp: hp,
              speed: Math.min(185, spd),
              slowTimer: 0,
              color:
                kind === 'boss'
                  ? '#f43f5e'
                  : kind === 'tank'
                    ? '#f97316'
                    : kind === 'scout'
                      ? '#22d3ee'
                      : '#a855f7',
              radius: kind === 'boss' ? 20 : kind === 'tank' ? 15 : kind === 'scout' ? 10 : 12,
              rewardGold:
                kind === 'boss' ? 85 : kind === 'tank' ? 22 : 12 + Math.floor(st.waveNum * 1.4),
            });
          }
        }

        // Move Enemies along Bastion Road
        for (let i = st.enemies.length - 1; i >= 0; i -= 1) {
          const en = st.enemies[i];
          if (en.slowTimer > 0) en.slowTimer = Math.max(0, en.slowTimer - dt);
          const spd = en.slowTimer > 0 ? en.speed * 0.45 : en.speed;
          const target = WAYPOINTS[en.wpIdx];
          if (!target) {
            st.enemies.splice(i, 1);
            const lifeDmg = en.kind === 'boss' ? 4 : 1;
            st.lives = Math.max(0, st.lives - lifeDmg);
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
          const step = spd * dt;
          en.progressDist += step;
          if (dist <= step + 2) {
            en.x = target.x;
            en.y = target.y;
            en.wpIdx += 1;
          } else {
            en.x += (dx / dist) * step;
            en.y += (dy / dist) * step;
          }
        }

        // Towers Target & Fire
        const fireMult = st.overchargeSec > 0 ? 2.15 : 1;
        for (const tw of st.towers) {
          tw.cd = Math.max(0, tw.cd - dt * fireMult);
          const def = TOWER_DEFS.find((d) => d.kind === tw.kind) || TOWER_DEFS[0];
          const range = def.range + (tw.level - 1) * 20;
          const inRange = st.enemies.filter((e) => Math.hypot(e.x - tw.x, e.y - tw.y) <= range);
          if (inRange.length === 0) continue;

          inRange.sort((a, b) => {
            if (tw.targetMode === 'strong') return b.hp - a.hp;
            if (tw.targetMode === 'close') {
              return Math.hypot(a.x - tw.x, a.y - tw.y) - Math.hypot(b.x - tw.x, b.y - tw.y);
            }
            return b.progressDist - a.progressDist;
          });
          const target = inRange[0];
          tw.angle = Math.atan2(target.y - tw.y, target.x - tw.x);

          if (tw.cd > 0) continue;
          tw.cd = Math.max(0.2, def.cooldown * Math.pow(0.88, tw.level - 1));
          const dmg = Math.round(def.damage * (1 + (tw.level - 1) * 0.52));

          if (tw.kind === 'tesla') {
            // Chain up to 3 enemies
            const targets = inRange.slice(0, 2 + (tw.level >= 3 ? 1 : 0));
            const pts = [{ x: tw.x, y: tw.y }, ...targets.map((t) => ({ x: t.x, y: t.y }))];
            targets.forEach((t, idx) => {
              t.hp -= idx === 0 ? dmg : Math.round(dmg * 0.65);
            });
            st.projectiles.push({
              kind: 'tesla',
              pts,
              color: def.color,
              life: 0.18,
              maxLife: 0.18,
            });
          } else if (tw.kind === 'mortar') {
            const splashR = 56 + tw.level * 6;
            for (const en of st.enemies) {
              const d = Math.hypot(en.x - target.x, en.y - target.y);
              if (d <= splashR) {
                en.hp -= d < 18 ? dmg : Math.round(dmg * 0.65);
              }
            }
            st.projectiles.push({
              kind: 'mortar',
              pts: [
                { x: tw.x, y: tw.y },
                { x: target.x, y: target.y },
              ],
              color: def.color,
              life: 0.22,
              maxLife: 0.22,
            });
            st.explosions.push({
              x: target.x,
              y: target.y,
              maxR: splashR,
              color: '#fb923c',
              life: 0.28,
            });
          } else {
            target.hp -= dmg;
            if (tw.kind === 'frost') {
              target.slowTimer = 2.6 + tw.level * 0.4;
              st.explosions.push({
                x: target.x,
                y: target.y,
                maxR: 28,
                color: '#38bdf8',
                life: 0.2,
              });
            }
            st.projectiles.push({
              kind: tw.kind,
              pts: [
                { x: tw.x, y: tw.y },
                { x: target.x, y: target.y },
              ],
              color: def.color,
              life: 0.14,
              maxLife: 0.14,
            });
          }
          soundFx.playTowerShot();
        }

        // Defeated Enemies + Floating Gold Popups
        for (let i = st.enemies.length - 1; i >= 0; i -= 1) {
          const en = st.enemies[i];
          if (en.hp <= 0) {
            st.gold += en.rewardGold;
            st.floats.push({
              x: en.x,
              y: en.y - 10,
              text: `+${en.rewardGold}g`,
              color: '#fde047',
              life: 0.75,
            });
            st.explosions.push({
              x: en.x,
              y: en.y,
              maxR: en.radius * 2,
              color: en.color,
              life: 0.22,
            });
            st.enemies.splice(i, 1);
          }
        }

        for (let i = st.projectiles.length - 1; i >= 0; i -= 1) {
          st.projectiles[i].life -= dt;
          if (st.projectiles[i].life <= 0) st.projectiles.splice(i, 1);
        }
        for (let i = st.explosions.length - 1; i >= 0; i -= 1) {
          st.explosions[i].life -= dt;
          if (st.explosions[i].life <= 0) st.explosions.splice(i, 1);
        }
        for (let i = st.floats.length - 1; i >= 0; i -= 1) {
          st.floats[i].y -= 24 * dt;
          st.floats[i].life -= dt;
          if (st.floats[i].life <= 0) st.floats.splice(i, 1);
        }

        if (st.spawnQueue === 0 && st.enemies.length === 0 && st.waveNum > 0 && hudSync > 0.22) {
          setWaveRunning((wasRunning) => {
            if (wasRunning) {
              st.gold += 45;
              soundFx.playVictory();
              void onCreditRewards({
                score: st.waveNum,
                revivesCompleted: st.revives,
                earnedXp: 28,
                earnedGems: 9,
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

      // Render Alpine Citadel Valley
      const bg = ctx.createLinearGradient(0, 0, 0, CH);
      bg.addColorStop(0, '#0a221a');
      bg.addColorStop(1, '#071713');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CW, CH);

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= CW; gx += 38) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, CH);
        ctx.stroke();
      }
      for (let gy = 0; gy <= CH; gy += 38) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(CW, gy);
        ctx.stroke();
      }

      // Outer Stone Border + Inner Roadway
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 50;
      ctx.beginPath();
      WAYPOINTS.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 40;
      ctx.beginPath();
      WAYPOINTS.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 14]);
      ctx.lineDashOffset = -(now * 0.03) % 26;
      ctx.beginPath();
      WAYPOINTS.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.setLineDash([]);

      // End Citadel Core
      const lastPt = WAYPOINTS[WAYPOINTS.length - 1];
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.arc(lastPt.x - 16, lastPt.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏰', lastPt.x - 16, lastPt.y);

      // Selected Tower Range Ring
      if (selectedTowerIdRef.current !== null) {
        const sel = st.towers.find((t) => t.id === selectedTowerIdRef.current);
        if (sel) {
          const def = TOWER_DEFS.find((d) => d.kind === sel.kind) || TOWER_DEFS[0];
          const r = def.range + (sel.level - 1) * 20;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sel.x, sel.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Live Pointer Hover Placement Ghost + Range Preview
      if (hoverRef.current.active) {
        const hx = hoverRef.current.x;
        const hy = hoverRef.current.y;
        const def = TOWER_DEFS.find((d) => d.kind === selectedKindRef.current) || TOWER_DEFS[0];
        const overExisting = st.towers.some((t) => Math.hypot(t.x - hx, t.y - hy) < 22);
        if (!overExisting) {
          const valid = isSpotValid(hx, hy, st.towers);
          ctx.fillStyle = valid ? 'rgba(16, 185, 129, 0.14)' : 'rgba(239, 68, 68, 0.16)';
          ctx.strokeStyle = valid ? 'rgba(16, 185, 129, 0.7)' : 'rgba(239, 68, 68, 0.75)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(hx, hy, def.range, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(hx, hy, 17, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Placed Towers with Rotating Turret Barrels
      for (const tw of st.towers) {
        const def = TOWER_DEFS.find((d) => d.kind === tw.kind) || TOWER_DEFS[0];
        const isSel = selectedTowerIdRef.current === tw.id;
        ctx.save();
        ctx.translate(tw.x, tw.y);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isSel ? '#ffffff' : def.color;
        ctx.lineWidth = isSel ? 3.5 : 2.5;
        ctx.stroke();

        // Barrel rotating toward enemy
        ctx.save();
        ctx.rotate(tw.angle);
        ctx.fillStyle = def.color;
        ctx.fillRect(0, -3.5, 18 + tw.level * 2, 7);
        ctx.restore();

        ctx.font = '15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(def.emoji, 0, 0);
        if (tw.level > 1) {
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText(`Lv${tw.level}`, 0, -23);
        }
        ctx.restore();
      }

      // Enemies
      for (const en of st.enemies) {
        ctx.save();
        ctx.translate(en.x, en.y);
        ctx.fillStyle = en.slowTimer > 0 ? '#38bdf8' : en.color;
        ctx.beginPath();
        if (en.kind === 'tank' || en.kind === 'boss') {
          const sides = en.kind === 'boss' ? 8 : 6;
          for (let s = 0; s < sides; s += 1) {
            const ang = (Math.PI * 2 * s) / sides;
            const rx = Math.cos(ang) * en.radius;
            const ry = Math.sin(ang) * en.radius;
            if (s === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
        } else {
          ctx.arc(0, 0, en.radius, 0, Math.PI * 2);
        }
        ctx.fill();
        if (en.kind === 'boss') {
          ctx.font = '14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('👑', 0, -en.radius - 10);
        }
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-16, -en.radius - 7, 32, 4);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(-16, -en.radius - 7, Math.max(0, 32 * (en.hp / en.maxHp)), 4);
        ctx.restore();
      }

      // Projectiles & Explosions
      for (const pr of st.projectiles) {
        ctx.globalAlpha = Math.max(0.2, pr.life / pr.maxLife);
        ctx.strokeStyle = pr.color;
        ctx.lineWidth = pr.kind === 'mortar' ? 5 : 3;
        ctx.beginPath();
        pr.pts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      for (const ex of st.explosions) {
        ctx.strokeStyle = ex.color;
        ctx.globalAlpha = Math.max(0, ex.life * 3);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ex.x, ex.y, ex.maxR * (1 - ex.life * 2), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      for (const fl of st.floats) {
        ctx.globalAlpha = Math.max(0, fl.life * 1.4);
        ctx.fillStyle = fl.color;
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(fl.text, fl.x, fl.y);
      }
      ctx.globalAlpha = 1;
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [onCreditRewards]);

  const toCanvasCoords = (
    e: React.PointerEvent<HTMLCanvasElement> | React.MouseEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CW,
      y: ((e.clientY - rect.top) / rect.height) * CH,
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = toCanvasCoords(e);
    const st = engineRef.current;

    const existing = st.towers.find((t) => Math.hypot(t.x - x, t.y - y) < 22);
    if (existing) {
      selectedTowerIdRef.current = existing.id;
      setSelectedTowerSnap({ ...existing });
      return;
    }

    selectedTowerIdRef.current = null;
    setSelectedTowerSnap(null);

    if (!isSpotValid(x, y, st.towers)) {
      showBanner('Place towers on open grass away from the road & other towers.');
      return;
    }

    const def = TOWER_DEFS.find((d) => d.kind === selectedKind) || TOWER_DEFS[0];
    if (st.gold < def.cost) {
      showBanner(`Need ${def.cost} Gold—tap Math Drop (+100g)!`);
      return;
    }
    st.gold -= def.cost;
    const newTower: PlacedTower = {
      id: st.nextTowerId++,
      kind: def.kind,
      x,
      y,
      level: 1,
      cd: 0,
      angle: 0,
      targetMode: 'first',
      spentGold: def.cost,
    };
    st.towers.push(newTower);
    selectedTowerIdRef.current = newTower.id;
    setSelectedTowerSnap({ ...newTower });
    setGold(st.gold);
    soundFx.playChessMove();
  };

  const handleUpgradeSelected = () => {
    const st = engineRef.current;
    if (!selectedTowerSnap) return;
    const tw = st.towers.find((t) => t.id === selectedTowerSnap.id);
    if (!tw) return;
    if (tw.level >= 4) {
      showBanner('Max Level 4 reached!');
      return;
    }
    const upgCost = tw.level * 65;
    if (st.gold < upgCost) {
      showBanner(`Need ${upgCost} Gold to upgrade!`);
      return;
    }
    st.gold -= upgCost;
    tw.level += 1;
    tw.spentGold += upgCost;
    setGold(st.gold);
    setSelectedTowerSnap({ ...tw });
    soundFx.playGift();
    showBanner(`Upgraded to Level ${tw.level}!`);
  };

  const handleCycleTargetMode = () => {
    const st = engineRef.current;
    if (!selectedTowerSnap) return;
    const tw = st.towers.find((t) => t.id === selectedTowerSnap.id);
    if (!tw) return;
    const order: TargetMode[] = ['first', 'strong', 'close'];
    tw.targetMode = order[(order.indexOf(tw.targetMode) + 1) % order.length];
    setSelectedTowerSnap({ ...tw });
  };

  const handleSellSelected = () => {
    const st = engineRef.current;
    if (!selectedTowerSnap) return;
    const idx = st.towers.findIndex((t) => t.id === selectedTowerSnap.id);
    if (idx === -1) return;
    const refund = Math.round(st.towers[idx].spentGold * 0.75);
    st.towers.splice(idx, 1);
    st.gold += refund;
    setGold(st.gold);
    selectedTowerIdRef.current = null;
    setSelectedTowerSnap(null);
    soundFx.playGemCollect();
    showBanner(`Sold tower for +${refund} Gold`);
  };

  const handleStartWave = () => {
    if (waveRunning) return;
    const st = engineRef.current;
    st.waveNum += 1;
    st.spawnQueue = 7 + st.waveNum * 3;
    st.spawnIdx = 0;
    st.spawnTimer = 0.2;
    setWave(st.waveNum);
    setWaveRunning(true);
    soundFx.playWaveStart();
  };

  const handleGemPower = async (kind: 'freeze' | 'overcharge') => {
    const cost = kind === 'freeze' ? 15 : 20;
    try {
      await onSpendGems(cost, `Tower Defense ${kind}`);
      soundFx.playGemSpend();
      if (kind === 'freeze') {
        engineRef.current.pendingFreeze = true;
        showBanner('❄️ Glacial Freeze blasted all enemies!');
      } else {
        engineRef.current.overchargeSec = 14;
        setOverchargeSec(14);
        showBanner('⚡ 2.1× Tower Overcharge active for 14s!');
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
      engineRef.current.gold += 100;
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
            onClick={() => setSpeedMult((s) => (s === 1 ? 2 : s === 2 ? 3 : 1))}
            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-extrabold ${
              speedMult > 1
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
            <Sparkles className="h-3.5 w-3.5" /> Math Drop (+100g)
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
            {overchargeSec > 0 ? `${overchargeSec}s` : '2.1× Rate (20💎)'}
          </button>
        </div>
      </div>

      {/* Selected Tower Inspector Bar */}
      {selectedTowerSnap && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#38BDF8]/50 bg-[#2563EB]/10 px-4 py-2.5 text-xs">
          <div className="font-extrabold">
            {TOWER_DEFS.find((d) => d.kind === selectedTowerSnap.kind)?.emoji}{' '}
            {TOWER_DEFS.find((d) => d.kind === selectedTowerSnap.kind)?.name} • Level{' '}
            {selectedTowerSnap.level}/4
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCycleTargetMode}
              className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-1.5 font-extrabold capitalize"
            >
              Target: {selectedTowerSnap.targetMode}
            </button>
            <button
              type="button"
              disabled={selectedTowerSnap.level >= 4}
              onClick={handleUpgradeSelected}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 font-extrabold text-white disabled:opacity-45"
            >
              <ArrowUpCircle className="h-3.5 w-3.5" />
              {selectedTowerSnap.level >= 4
                ? 'Maxed'
                : `Upgrade (${selectedTowerSnap.level * 65}g)`}
            </button>
            <button
              type="button"
              onClick={handleSellSelected}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-600/80 px-3 py-1.5 font-extrabold text-white"
            >
              <Trash2 className="h-3.5 w-3.5" /> Sell (+
              {Math.round(selectedTowerSnap.spentGold * 0.75)}g)
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-center text-xs font-extrabold text-emerald-300">
          {toast}
        </div>
      )}

      {/* Map Canvas */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-emerald-500/40 bg-[#0a221a] shadow-2xl">
        <canvas
          ref={canvasRef}
          width={CW}
          height={CH}
          onClick={handleCanvasClick}
          onPointerMove={(e) => {
            const { x, y } = toCanvasCoords(e);
            hoverRef.current = { active: true, x, y };
          }}
          onPointerLeave={() => {
            hoverRef.current.active = false;
          }}
          className="block h-auto w-full cursor-crosshair"
        />

        {supplyQ && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
            <div className="milo-card w-full max-w-md space-y-3 rounded-2xl border-amber-400 p-4">
              <div className="text-xs font-extrabold text-amber-300">
                MATH SUPPLY DROP (+100 GOLD)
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
                        <CheckCircle2 className="mr-1 inline h-4 w-4" /> +100 Gold Dropped!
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
          Tap grass to build (green ring = valid) • Tap any tower to Upgrade, change Target, or Sell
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
          subtitle="Solve 5 fresh math problems to restore 12 Base Lives and push to a new record!"
          onReviveComplete={() => {
            setShowRevive(false);
            engineRef.current.lives = 12;
            engineRef.current.revives += 1;
            setLives(12);
            setRevives(engineRef.current.revives);
            void revives;
          }}
        />
      )}
    </div>
  );
}

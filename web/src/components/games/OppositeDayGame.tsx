import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Eye,
  Flame,
  Gem,
  RotateCcw,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { fetchGameLeaderboard } from '../../engine/apiClient';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import { soundFx } from '../../engine/soundFx';
import type { GameLeaderboardEntry, MathQuestion } from '../../types/models';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface OppositeLevelSpec {
  id: number;
  title: string;
  narrator: string;
  trollHint: string;
  truthReveal: string;
  spawn: { x: number; y: number };
  platforms: Rect[];
  invisiblePlatforms?: Rect[];
  crumblePlatforms?: Rect[];
  spikes: Rect[];
  fakeSpikesBounce?: Rect[];
  goal: Rect;
  fakeGoals?: Rect[];
  cube?: { x: number; y: number; unlocksGoal?: boolean };
  redButton?: { x: number; y: number; revealsPlatform: Rect };
  leftWrapGoal?: boolean;
  bottomWrapToGoal?: boolean;
  stillWins?: boolean;
  invertControlsZone?: Rect;
  flipGravityOnJump?: boolean;
  mathPortalMode?: boolean;
  chasingOrbGoal?: { x: number; y: number; speed: number };
}

const CANVAS_W = 800;
const CANVAS_H = 440;
const PLAYER_SIZE = 26;

function pickFreshMath(pool: MathQuestion[]): MathQuestion {
  const usable = pool.filter((q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT');
  const raw = usable[Math.floor(Math.random() * usable.length)] || pool[0];
  return generateFreshQuestions([raw])[0];
}

function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

const LEVELS: OppositeLevelSpec[] = [
  {
    id: 1,
    title: 'Level 1: Definitely Go Right',
    narrator: 'Welcome! Walk RIGHT to reach the big glowing green Goal Flag!',
    trollHint: 'Wait... why would a totally normal game put spikes right before the flag?',
    truthReveal: 'TRUTH: Walk LEFT into the left wall instead! Left is the real exit.',
    spawn: { x: 180, y: 340 },
    platforms: [
      { x: 0, y: 380, w: 800, h: 60 },
      { x: 90, y: 300, w: 80, h: 16 },
    ],
    spikes: [{ x: 520, y: 360, w: 120, h: 20 }],
    goal: { x: -40, y: -40, w: 34, h: 48 }, // reached via left edge wrap
    fakeGoals: [{ x: 695, y: 332, w: 36, h: 48 }],
    cube: { x: 115, y: 260 },
    leftWrapGoal: true,
  },
  {
    id: 2,
    title: 'Level 2: Jump Over the Pit!',
    narrator: 'DANGER! Huge pit ahead! Press JUMP high over the chasm!',
    trollHint: 'Jumping straight up might not be very healthy for your head...',
    truthReveal: 'TRUTH: Do NOT jump! Walk straight off the cliff onto an invisible bridge!',
    spawn: { x: 60, y: 270 },
    platforms: [
      { x: 0, y: 310, w: 220, h: 130 },
      { x: 560, y: 310, w: 240, h: 130 },
      { x: 200, y: 120, w: 380, h: 24 },
    ],
    invisiblePlatforms: [{ x: 220, y: 310, w: 340, h: 20 }],
    spikes: [{ x: 230, y: 144, w: 320, h: 22 }],
    goal: { x: 680, y: 262, w: 36, h: 48 },
    cube: { x: 375, y: 272 },
  },
  {
    id: 3,
    title: 'Level 3: Lethal Red Spikes',
    narrator: 'NEVER touch the glowing red spikes! Take the safe green ledge!',
    trollHint: 'Green crumbles... maybe those spikes feel bouncy?',
    truthReveal: 'TRUTH: Step onto the "spikes" — they are super trampolines!',
    spawn: { x: 60, y: 340 },
    platforms: [
      { x: 0, y: 380, w: 800, h: 60 },
      { x: 540, y: 160, w: 260, h: 24 },
    ],
    crumblePlatforms: [{ x: 180, y: 290, w: 120, h: 18 }],
    spikes: [{ x: 195, y: 272, w: 90, h: 18 }],
    fakeSpikesBounce: [
      { x: 260, y: 360, w: 72, h: 20 },
      { x: 420, y: 360, w: 72, h: 20 },
    ],
    goal: { x: 700, y: 112, w: 36, h: 48 },
    cube: { x: 444, y: 220 },
  },
  {
    id: 4,
    title: 'Level 4: NEVER Stand Still!',
    narrator: 'KEEP MOVING! If you stop for 2 seconds, bad things happen!',
    trollHint: 'Every step forward wakes up floor lasers... what if you freeze?',
    truthReveal: 'TRUTH: Stand completely still for 2 seconds and the Goal glides to you!',
    spawn: { x: 85, y: 340 },
    platforms: [{ x: 0, y: 380, w: 800, h: 60 }],
    spikes: [
      { x: 240, y: 358, w: 50, h: 22 },
      { x: 430, y: 358, w: 50, h: 22 },
      { x: 610, y: 358, w: 50, h: 22 },
    ],
    goal: { x: 710, y: 332, w: 36, h: 48 },
    cube: { x: 165, y: 342 },
    stillWins: true,
  },
  {
    id: 5,
    title: 'Level 5: Obey the Math Portal',
    narrator: 'Enter the portal showing the CORRECT answer to win!',
    trollHint: 'Remember what day it is! Pick the OPPOSITE portal!',
    truthReveal: 'TRUTH: The CORRECT answer is a trap — enter the WRONG portal to win!',
    spawn: { x: 386, y: 340 },
    platforms: [
      { x: 0, y: 380, w: 800, h: 60 },
      { x: 90, y: 290, w: 170, h: 18 },
      { x: 540, y: 290, w: 170, h: 18 },
    ],
    spikes: [],
    goal: { x: 605, y: 242, w: 40, h: 48 },
    fakeGoals: [{ x: 155, y: 242, w: 40, h: 48 }],
    cube: { x: 386, y: 205 },
    mathPortalMode: true,
  },
  {
    id: 6,
    title: 'Level 6: Completely Normal Walk',
    narrator: 'Left is Left, Right is Right! Easy jump across to the flag!',
    trollHint: 'Your brain got flipped inside the purple aura!',
    truthReveal: 'TRUTH: Inside the purple zone, Left and Right keys swap!',
    spawn: { x: 55, y: 340 },
    platforms: [
      { x: 0, y: 380, w: 280, h: 60 },
      { x: 330, y: 340, w: 140, h: 22 },
      { x: 520, y: 300, w: 280, h: 140 },
    ],
    spikes: [{ x: 280, y: 416, w: 240, h: 24 }],
    invertControlsZone: { x: 250, y: 0, w: 360, h: 440 },
    goal: { x: 700, y: 252, w: 36, h: 48 },
    cube: { x: 386, y: 240 },
  },
  {
    id: 7,
    title: 'Level 7: Gravity Always Pulls Down',
    narrator: 'Jump across! Nothing weird about gravity here!',
    trollHint: 'What happens if pressing JUMP flips gravity itself?',
    truthReveal: 'TRUTH: Press JUMP to invert gravity and run along the ceiling!',
    spawn: { x: 55, y: 340 },
    platforms: [
      { x: 0, y: 380, w: 220, h: 60 },
      { x: 0, y: 0, w: 800, h: 38 },
      { x: 560, y: 380, w: 240, h: 60 },
    ],
    spikes: [{ x: 250, y: 38, w: 120, h: 20 }],
    goal: { x: 675, y: 38, w: 38, h: 48 },
    cube: { x: 460, y: 52 },
    flipGravityOnJump: true,
  },
  {
    id: 8,
    title: 'Level 8: DO NOT Touch the Blue Cube',
    narrator: 'The exit door is totally open! Just stay away from that Blue Cube!',
    trollHint: 'Look closely at the padlock on the green Goal Door...',
    truthReveal: 'TRUTH: Grab the Blue Cube first to unlock the Goal Door!',
    spawn: { x: 65, y: 340 },
    platforms: [
      { x: 0, y: 380, w: 800, h: 60 },
      { x: 210, y: 295, w: 140, h: 18 },
      { x: 45, y: 210, w: 140, h: 18 },
    ],
    spikes: [{ x: 420, y: 360, w: 85, h: 20 }],
    goal: { x: 700, y: 332, w: 36, h: 48 },
    cube: { x: 95, y: 170, unlocksGoal: true },
  },
  {
    id: 9,
    title: 'Level 9: DO NOT Press Red Button',
    narrator: 'Whatever you do, DO NOT step on the Giant Red Button!',
    trollHint: 'How else could you cross a 360-pixel laser pit?',
    truthReveal: 'TRUTH: Step on the Giant Red Button to deploy the bridge!',
    spawn: { x: 60, y: 340 },
    platforms: [
      { x: 0, y: 380, w: 230, h: 60 },
      { x: 590, y: 380, w: 210, h: 60 },
    ],
    spikes: [{ x: 230, y: 416, w: 360, h: 24 }],
    redButton: {
      x: 110,
      y: 366,
      revealsPlatform: { x: 230, y: 380, w: 360, h: 22 },
    },
    goal: { x: 700, y: 332, w: 36, h: 48 },
    cube: { x: 396, y: 330 },
  },
  {
    id: 10,
    title: 'Level 10: Reach the High Vault!',
    narrator: 'Climb UP into the ceiling chamber to grab the flag!',
    trollHint: 'There is no door on the sides... what if DOWN goes UP?',
    truthReveal: 'TRUTH: Drop straight into the bottom pit to fall out of the sky onto the flag!',
    spawn: { x: 80, y: 340 },
    platforms: [
      { x: 0, y: 380, w: 300, h: 60 },
      { x: 500, y: 380, w: 300, h: 60 },
      { x: 280, y: 195, w: 240, h: 24 },
      { x: 280, y: 95, w: 20, h: 120 },
      { x: 500, y: 95, w: 20, h: 120 },
    ],
    spikes: [{ x: 560, y: 360, w: 120, h: 20 }],
    goal: { x: 382, y: 147, w: 36, h: 48 },
    cube: { x: 386, y: 285 },
    bottomWrapToGoal: true,
  },
  {
    id: 11,
    title: 'Level 11: Flee the Spike Orb!',
    narrator: 'AAAH! Run away from the deadly Chasing Spike Orb!',
    trollHint: 'Wait... why is there nowhere to run and no green flag anywhere?',
    truthReveal: 'TRUTH: Touch the Chasing "Spike" Orb — IT IS THE DISGUISED EXIT!',
    spawn: { x: 100, y: 340 },
    platforms: [
      { x: 0, y: 380, w: 800, h: 60 },
      { x: 200, y: 290, w: 150, h: 18 },
      { x: 460, y: 290, w: 150, h: 18 },
    ],
    spikes: [{ x: 760, y: 335, w: 40, h: 45 }],
    goal: { x: -100, y: -100, w: 32, h: 32 },
    chasingOrbGoal: { x: 660, y: 345, speed: 2.3 },
    cube: { x: 520, y: 250 },
  },
  {
    id: 12,
    title: 'Level 12: THE FINAL OPPOSITE',
    narrator: 'CONGRATULATIONS! Just step on the right Flag to beat Opposite Day!',
    trollHint: 'Right flag is a trap, pit is an invisible bridge, Jump flips gravity!',
    truthReveal:
      'FINAL TRUTH: Jump ONCE to flip gravity, walk across ceiling past spikes, flip back at button, walk LEFT off edge!',
    spawn: { x: 160, y: 340 },
    platforms: [
      { x: 0, y: 380, w: 260, h: 60 },
      { x: 0, y: 0, w: 800, h: 36 },
      { x: 560, y: 380, w: 240, h: 60 },
    ],
    invisiblePlatforms: [{ x: 260, y: 380, w: 300, h: 20 }],
    spikes: [
      { x: 580, y: 360, w: 85, h: 20 },
      { x: 310, y: 36, w: 120, h: 20 },
    ],
    goal: { x: -40, y: -40, w: 34, h: 48 },
    fakeGoals: [{ x: 710, y: 332, w: 36, h: 48 }],
    cube: { x: 400, y: 330 },
    flipGravityOnJump: true,
    leftWrapGoal: true,
  },
];

export function OppositeDayGame({
  questionPool,
  gamerTag,
  difficultyLabel,
  authToken,
  onCreditRewards,
  onMathSolved,
  onExit,
}: {
  questionPool: MathQuestion[];
  gamerTag: string;
  difficultyLabel: string;
  authToken: string | null;
  onCreditRewards: (payload: {
    gameId: string;
    score: number;
    revivesCompleted: number;
    earnedXp: number;
    earnedGems: number;
  }) => Promise<void>;
  onMathSolved?: (count?: number) => void;
  onExit: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [levelIdx, setLevelIdx] = useState(0);
  const [maxUnlocked, setMaxUnlocked] = useState(0);
  const [deaths, setDeaths] = useState(0);
  const [cubesCollected, setCubesCollected] = useState<number[]>([]);
  const [narratorMsg, setNarratorMsg] = useState(LEVELS[0].narrator);
  const [truthRevealed, setTruthRevealed] = useState(false);
  const [invertedHud, setInvertedHud] = useState(false);
  const [gravHud, setGravHud] = useState<'down' | 'up'>('down');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [victoryAll, setVictoryAll] = useState(false);
  const [leaderboard, setLeaderboard] = useState<GameLeaderboardEntry[]>([]);

  // Math Modal (Truth Glasses or Checkpoint Gate)
  const [mathModal, setMathModal] = useState<{
    reason: 'checkpoint' | 'truth_glasses';
    question: MathQuestion;
    input: string;
    feedback: string | null;
  } | null>(null);

  const [levelMathPair, setLevelMathPair] = useState<{
    prompt: string;
    rightAns: string;
    wrongAns: string;
  }>(() => ({
    prompt: '7 × 8 = ?',
    rightAns: '56',
    wrongAns: '54',
  }));

  const keysRef = useRef<{ left: boolean; right: boolean; jump: boolean }>({
    left: false,
    right: false,
    jump: false,
  });
  const startTimeRef = useRef<number>(nowSeconds());
  const elapsedRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);

  const truthRevealedRef = useRef(truthRevealed);
  const cubesRef = useRef(cubesCollected);
  const deathsRef = useRef(deaths);
  const levelMathRef = useRef(levelMathPair);

  useEffect(() => {
    truthRevealedRef.current = truthRevealed;
  }, [truthRevealed]);

  useEffect(() => {
    cubesRef.current = cubesCollected;
  }, [cubesCollected]);

  useEffect(() => {
    deathsRef.current = deaths;
  }, [deaths]);

  useEffect(() => {
    levelMathRef.current = levelMathPair;
  }, [levelMathPair]);

  useEffect(() => {
    pausedRef.current = Boolean(mathModal) || victoryAll;
  }, [mathModal, victoryAll]);

  useEffect(() => {
    if (authToken) {
      fetchGameLeaderboard(authToken, 'opposite_day')
        .then(setLeaderboard)
        .catch(() => {});
    }
  }, [authToken]);

  useEffect(() => {
    const t = window.setInterval(() => {
      if (!pausedRef.current) {
        const sec = Math.max(0, nowSeconds() - startTimeRef.current);
        elapsedRef.current = sec;
        setElapsedSec(sec);
      }
    }, 500);
    return () => window.clearInterval(t);
  }, []);

  const refreshLevelMath = useCallback(() => {
    const q = pickFreshMath(questionPool);
    const numVal = Number(q.correctAnswer);
    const wrong =
      q.choices.find((c) => c !== q.correctAnswer) ||
      (Number.isFinite(numVal) ? String(numVal + 3) : '42');
    setLevelMathPair({
      prompt: q.prompt,
      rightAns: q.correctAnswer,
      wrongAns: wrong,
    });
  }, [questionPool]);

  const currentLevel = LEVELS[levelIdx];

  const handleCompleteRunAndSync = useCallback(
    async (finalDeaths: number, finalCubes: number) => {
      const timeBonus = Math.max(100, 1200 - elapsedRef.current * 5);
      const score = Math.max(250, 2000 + timeBonus + finalCubes * 150 - finalDeaths * 40);
      await onCreditRewards({
        gameId: 'opposite_day',
        score,
        revivesCompleted: 1,
        earnedXp: 90,
        earnedGems: 25,
      });
      if (authToken) {
        fetchGameLeaderboard(authToken, 'opposite_day')
          .then(setLeaderboard)
          .catch(() => {});
      }
    },
    [authToken, onCreditRewards]
  );

  // Keyboard listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (pausedRef.current) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = true;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        e.preventDefault();
        keysRef.current.jump = true;
      } else if (e.key === 'r' || e.key === 'R') {
        setLevelIdx((idx) => idx);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = false;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        keysRef.current.jump = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main 60FPS Game Loop for current level
  useEffect(() => {
    const spec = LEVELS[levelIdx];
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const state = {
      px: spec.spawn.x,
      py: spec.spawn.y,
      vx: 0,
      vy: 0,
      grounded: false,
      coyote: 0,
      gravDir: 1 as 1 | -1,
      jumpHeldPrev: false,
      buttonPressed: false,
      cubeGrabbed: cubesRef.current.includes(spec.id),
      stillTicks: 0,
      goalX: spec.goal.x,
      goalY: spec.goal.y,
      orbX: spec.chasingOrbGoal?.x ?? -100,
      orbY: spec.chasingOrbGoal?.y ?? -100,
      crumbleTimer: 0,
      crumbled: false,
      particles: [] as {
        x: number;
        y: number;
        vx: number;
        vy: number;
        color: string;
        life: number;
      }[],
      resetFlash: 0,
      wonLock: false,
    };

    const spawnParticles = (x: number, y: number, color: string, count: number) => {
      for (let i = 0; i < count; i += 1) {
        state.particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 6,
          color,
          life: 24 + Math.floor(Math.random() * 14),
        });
      }
    };

    const overlaps = (ax: number, ay: number, aw: number, ah: number, b: Rect) =>
      ax < b.x + b.w && ax + aw > b.x && ay < b.y + b.h && ay + ah > b.y;

    const resetPlayer = (reasonText: string) => {
      soundFx.playCrash();
      spawnParticles(state.px + 13, state.py + 13, '#f43f5e', 16);
      state.px = spec.spawn.x;
      state.py = spec.spawn.y;
      state.vx = 0;
      state.vy = 0;
      state.gravDir = 1;
      state.grounded = false;
      state.stillTicks = 0;
      state.crumbled = false;
      state.crumbleTimer = 0;
      state.goalX = spec.goal.x;
      state.goalY = spec.goal.y;
      state.orbX = spec.chasingOrbGoal?.x ?? -100;
      state.orbY = spec.chasingOrbGoal?.y ?? -100;
      state.resetFlash = 14;
      setGravHud('down');
      setDeaths((d) => d + 1);
      setNarratorMsg(reasonText);
    };

    const winLevel = () => {
      if (state.wonLock) return;
      state.wonLock = true;
      soundFx.playSuccess();
      spawnParticles(state.px + 13, state.py + 13, '#34d399', 26);

      if (levelIdx + 1 >= LEVELS.length) {
        setVictoryAll(true);
        void handleCompleteRunAndSync(deathsRef.current, cubesRef.current.length);
        onMathSolved?.(1);
        return;
      }

      const nextIdx = levelIdx + 1;
      setMaxUnlocked((m) => Math.max(m, nextIdx));
      setLevelIdx(nextIdx);
      setTruthRevealed(false);
      setInvertedHud(false);
      setGravHud('down');
      setNarratorMsg(LEVELS[nextIdx].narrator);
      if (LEVELS[nextIdx].mathPortalMode) refreshLevelMath();

      if (nextIdx % 2 === 0) {
        setMathModal({
          reason: 'checkpoint',
          question: pickFreshMath(questionPool),
          input: '',
          feedback: null,
        });
      }
    };

    let rafId = 0;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (!pausedRef.current && !state.wonLock) {
        const inInvertZone = Boolean(
          spec.invertControlsZone &&
          overlaps(state.px, state.py, PLAYER_SIZE, PLAYER_SIZE, spec.invertControlsZone)
        );
        setInvertedHud((prev) => (prev !== inInvertZone ? inInvertZone : prev));

        const wantLeft = inInvertZone ? keysRef.current.right : keysRef.current.left;
        const wantRight = inInvertZone ? keysRef.current.left : keysRef.current.right;

        const targetVx = (wantRight ? 4.4 : 0) - (wantLeft ? 4.4 : 0);
        state.vx += (targetVx - state.vx) * 0.32;

        // Jump or Gravity Flip
        const jumpJustPressed = keysRef.current.jump && !state.jumpHeldPrev;
        state.jumpHeldPrev = keysRef.current.jump;

        if (jumpJustPressed) {
          if (spec.flipGravityOnJump) {
            state.gravDir = state.gravDir === 1 ? -1 : 1;
            setGravHud(state.gravDir === 1 ? 'down' : 'up');
            soundFx.playJump();
            spawnParticles(state.px + 13, state.py + 13, '#38bdf8', 8);
          } else if (state.grounded || state.coyote > 0) {
            state.vy = -11.4;
            state.grounded = false;
            state.coyote = 0;
            soundFx.playJump();
            spawnParticles(state.px + 13, state.py + PLAYER_SIZE, '#cbd5e1', 5);
          }
        }

        state.vy = Math.max(-18, Math.min(18, state.vy + 0.56 * state.gravDir));

        const solids: Rect[] = [...spec.platforms];
        if (spec.invisiblePlatforms) solids.push(...spec.invisiblePlatforms);
        if (spec.redButton && state.buttonPressed) solids.push(spec.redButton.revealsPlatform);
        if (spec.crumblePlatforms && !state.crumbled) solids.push(...spec.crumblePlatforms);

        // Horizontal movement & collisions
        state.px += state.vx;
        for (const s of solids) {
          if (overlaps(state.px, state.py, PLAYER_SIZE, PLAYER_SIZE, s)) {
            if (state.vx > 0) state.px = s.x - PLAYER_SIZE;
            else if (state.vx < 0) state.px = s.x + s.w;
            state.vx = 0;
          }
        }

        // Left-wrap win (Level 1, Level 12)
        if (spec.leftWrapGoal && state.px < -10) {
          winLevel();
          return;
        }
        state.px = Math.max(0, Math.min(CANVAS_W - PLAYER_SIZE, state.px));

        // Vertical movement & collisions
        state.py += state.vy;
        state.grounded = false;
        for (const s of solids) {
          if (overlaps(state.px, state.py, PLAYER_SIZE, PLAYER_SIZE, s)) {
            if (state.vy * state.gravDir > 0) {
              if (state.gravDir === 1) state.py = s.y - PLAYER_SIZE;
              else state.py = s.y + s.h;
              state.vy = 0;
              state.grounded = true;
              state.coyote = 7;
              if (
                spec.crumblePlatforms &&
                spec.crumblePlatforms.some((cp) => cp.x === s.x && cp.y === s.y)
              ) {
                state.crumbleTimer += 1;
                if (state.crumbleTimer > 12) state.crumbled = true;
              }
            } else {
              if (state.gravDir === 1) state.py = s.y + s.h;
              else state.py = s.y - PLAYER_SIZE;
              state.vy = 0;
            }
          }
        }
        if (!state.grounded && state.coyote > 0) state.coyote -= 1;

        // Bottom wrap-to-goal (Level 10) or Pit Death
        if (state.py > CANVAS_H + 10) {
          if (spec.bottomWrapToGoal) {
            state.px = spec.goal.x + 5;
            state.py = 20;
            state.vy = 4;
            soundFx.playPowerUp();
          } else {
            resetPlayer(`Oops! ${spec.trollHint}`);
          }
        } else if (state.py < -PLAYER_SIZE - 25) {
          resetPlayer(`Floated into orbit! ${spec.trollHint}`);
        }

        // Fake Bounce Spikes (Trampolines!)
        if (spec.fakeSpikesBounce) {
          for (const b of spec.fakeSpikesBounce) {
            if (overlaps(state.px, state.py, PLAYER_SIZE, PLAYER_SIZE, b)) {
              state.vy = -17;
              state.grounded = false;
              soundFx.playPowerUp();
              spawnParticles(state.px + 13, state.py + 20, '#f59e0b', 10);
              setNarratorMsg('BOING!! Wait—those spikes are trampolines?!');
            }
          }
        }

        // Red Button press
        if (spec.redButton && !state.buttonPressed) {
          const btnRect = { x: spec.redButton.x, y: spec.redButton.y, w: 46, h: 14 };
          if (overlaps(state.px, state.py, PLAYER_SIZE, PLAYER_SIZE, btnRect)) {
            state.buttonPressed = true;
            soundFx.playGift();
            spawnParticles(btnRect.x + 23, btnRect.y, '#34d399', 18);
            setNarratorMsg('HEY!! Who told you to press the bridge button?!');
          }
        }

        // Secret Blue Cube
        if (spec.cube && !state.cubeGrabbed) {
          const cRect = { x: spec.cube.x, y: spec.cube.y, w: 22, h: 22 };
          if (overlaps(state.px, state.py, PLAYER_SIZE, PLAYER_SIZE, cRect)) {
            state.cubeGrabbed = true;
            soundFx.playGift();
            spawnParticles(cRect.x + 11, cRect.y + 11, '#38bdf8', 16);
            setCubesCollected((prev) => (prev.includes(spec.id) ? prev : [...prev, spec.id]));
            if (spec.cube.unlocksGoal) {
              setNarratorMsg('🔓 Door unlocked! Nice Opposite intuition!');
            }
          }
        }

        // Level 4 stillWins: standing completely still glides the Goal to you!
        if (spec.stillWins) {
          if (Math.abs(state.vx) < 0.15 && Math.abs(state.vy) < 0.2) {
            state.stillTicks += 1;
            if (state.stillTicks > 70) {
              state.goalX += (state.px - state.goalX) * 0.08;
            }
          } else {
            state.stillTicks = 0;
          }
        }

        // Level 11 Chasing Orb (actually the disguised win!)
        if (spec.chasingOrbGoal) {
          const dx = state.px + 13 - state.orbX;
          const dy = state.py + 13 - state.orbY;
          const dist = Math.hypot(dx, dy) || 1;
          state.orbX += (dx / dist) * spec.chasingOrbGoal.speed;
          state.orbY += (dy / dist) * spec.chasingOrbGoal.speed;
          if (dist < 28) {
            winLevel();
            return;
          }
        }

        // Lethal Spikes
        for (const sp of spec.spikes) {
          if (overlaps(state.px + 3, state.py + 3, PLAYER_SIZE - 6, PLAYER_SIZE - 6, sp)) {
            resetPlayer(`OUCH! ${spec.trollHint}`);
            break;
          }
        }

        // Decoy Goals
        if (spec.fakeGoals) {
          for (const fg of spec.fakeGoals) {
            if (overlaps(state.px, state.py, PLAYER_SIZE, PLAYER_SIZE, fg)) {
              resetPlayer(`SIKE!! Fake Flag! ${spec.trollHint}`);
              break;
            }
          }
        }

        // Real Goal Check
        const realGoalRect: Rect = {
          x: state.goalX,
          y: state.goalY,
          w: spec.goal.w,
          h: spec.goal.h,
        };
        if (overlaps(state.px, state.py, PLAYER_SIZE, PLAYER_SIZE, realGoalRect)) {
          if (spec.cube?.unlocksGoal && !state.cubeGrabbed) {
            setNarratorMsg('🔒 LOCKED! Remember: DO NOT touch the Blue Cube? Do the opposite!');
          } else {
            winLevel();
            return;
          }
        }
      }

      // Render Scene
      ctx.fillStyle = state.resetFlash > 0 ? '#3b0712' : '#080e1c';
      if (state.resetFlash > 0) state.resetFlash -= 1;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle background grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= CANVAS_W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, CANVAS_H);
        ctx.stroke();
      }
      for (let gy = 0; gy <= CANVAS_H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(CANVAS_W, gy);
        ctx.stroke();
      }

      // Inversion Zone overlay
      if (spec.invertControlsZone) {
        const z = spec.invertControlsZone;
        ctx.fillStyle = 'rgba(168, 85, 247, 0.12)';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.4)';
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(z.x, z.y, z.w, z.h);
        ctx.setLineDash([]);
      }

      // Platforms
      for (const p of spec.platforms) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(p.x, p.y, p.w, 4);
      }

      // Crumble platforms
      if (spec.crumblePlatforms && !state.crumbled) {
        for (const cp of spec.crumblePlatforms) {
          ctx.fillStyle = '#065f46';
          ctx.fillRect(cp.x, cp.y, cp.w, cp.h);
          ctx.fillStyle = '#10b981';
          ctx.fillRect(cp.x, cp.y, cp.w, 4);
        }
      }

      // Revealed bridge from Red Button
      if (spec.redButton && state.buttonPressed) {
        const rp = spec.redButton.revealsPlatform;
        ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
        ctx.fillRect(rp.x, rp.y, rp.w, rp.h);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(rp.x, rp.y, rp.w, 5);
      }

      // Invisible Platforms (shown faintly only when Truth Glasses active!)
      if (spec.invisiblePlatforms && truthRevealedRef.current) {
        for (const ip of spec.invisiblePlatforms) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(ip.x, ip.y, ip.w, ip.h);
          ctx.setLineDash([]);
        }
      }

      // Draw spikes (triangles)
      const drawSpikes = (list: Rect[], color: string) => {
        ctx.fillStyle = color;
        for (const s of list) {
          const count = Math.max(1, Math.floor(s.w / 18));
          const sw = s.w / count;
          for (let i = 0; i < count; i += 1) {
            ctx.beginPath();
            ctx.moveTo(s.x + i * sw, s.y + s.h);
            ctx.lineTo(s.x + (i + 0.5) * sw, s.y);
            ctx.lineTo(s.x + (i + 1) * sw, s.y + s.h);
            ctx.closePath();
            ctx.fill();
          }
        }
      };
      drawSpikes(spec.spikes, '#ef4444');
      if (spec.fakeSpikesBounce) {
        drawSpikes(spec.fakeSpikesBounce, truthRevealedRef.current ? '#f59e0b' : '#ef4444');
      }

      // Red Button
      if (spec.redButton) {
        ctx.fillStyle = state.buttonPressed ? '#10b981' : '#ef4444';
        ctx.fillRect(spec.redButton.x, spec.redButton.y, 46, 14);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(
          state.buttonPressed ? 'ON' : 'NO!',
          spec.redButton.x + 12,
          spec.redButton.y + 11
        );
      }

      // Secret Blue Cube
      if (spec.cube && !state.cubeGrabbed) {
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(spec.cube.x, spec.cube.y, 22, 22);
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 2;
        ctx.strokeRect(spec.cube.x, spec.cube.y, 22, 22);
      }

      // Decoy Goals
      if (spec.fakeGoals) {
        for (const fg of spec.fakeGoals) {
          ctx.fillStyle = truthRevealedRef.current ? '#ef4444' : '#10b981';
          ctx.fillRect(fg.x, fg.y, fg.w, fg.h);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText(
            spec.mathPortalMode
              ? levelMathRef.current.rightAns
              : truthRevealedRef.current
                ? 'TRAP'
                : 'GOAL',
            fg.x + 4,
            fg.y + 28
          );
        }
      }

      // Real Goal
      if (state.goalX > -50 && state.goalY > -50) {
        const locked = Boolean(spec.cube?.unlocksGoal && !state.cubeGrabbed);
        ctx.fillStyle = locked ? '#64748b' : '#10b981';
        ctx.fillRect(state.goalX, state.goalY, spec.goal.w, spec.goal.h);
        ctx.strokeStyle = '#6ee7b7';
        ctx.lineWidth = 2;
        ctx.strokeRect(state.goalX, state.goalY, spec.goal.w, spec.goal.h);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(
          spec.mathPortalMode ? levelMathRef.current.wrongAns : locked ? 'LOCK' : 'WIN',
          state.goalX + 5,
          state.goalY + 28
        );
      }

      // Level 5 Math Prompt Banner inside Canvas
      if (spec.mathPortalMode) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(210, 48, 380, 46);
        ctx.strokeStyle = '#38bdf8';
        ctx.strokeRect(210, 48, 380, 46);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(levelMathRef.current.prompt.slice(0, 42), 400, 76);
        ctx.textAlign = 'start';
      }

      // Level 11 Chasing Orb
      if (spec.chasingOrbGoal) {
        ctx.fillStyle = truthRevealedRef.current ? '#10b981' : '#a855f7';
        ctx.beginPath();
        ctx.arc(state.orbX, state.orbY, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(truthRevealedRef.current ? 'WIN' : 'RUN!', state.orbX - 13, state.orbY + 4);
      }

      // Milo Hero Square
      ctx.fillStyle = '#f97316';
      ctx.fillRect(state.px, state.py, PLAYER_SIZE, PLAYER_SIZE);
      ctx.strokeStyle = truthRevealedRef.current ? '#facc15' : '#fed7aa';
      ctx.lineWidth = 2;
      ctx.strokeRect(state.px, state.py, PLAYER_SIZE, PLAYER_SIZE);
      // Eyes
      ctx.fillStyle = '#0f172a';
      const eyeY = state.gravDir === 1 ? state.py + 8 : state.py + 14;
      ctx.fillRect(state.px + 6, eyeY, 4, 5);
      ctx.fillRect(state.px + 16, eyeY, 4, 5);

      // Particles
      for (let i = state.particles.length - 1; i >= 0; i -= 1) {
        const pt = state.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 1;
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, 4, 4);
        if (pt.life <= 0) state.particles.splice(i, 1);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [levelIdx, handleCompleteRunAndSync, onMathSolved, questionPool, refreshLevelMath]);

  const handleSolveMathModal = (ans: string) => {
    if (!mathModal) return;
    const ok = checkQuestionAnswer(mathModal.question, ans);
    if (ok) {
      soundFx.playSuccess();
      onMathSolved?.(1);
      if (mathModal.reason === 'truth_glasses') {
        setTruthRevealed(true);
        setNarratorMsg(currentLevel.truthReveal);
      } else {
        setNarratorMsg('⚡ Checkpoint Bonus! +15 XP & +5 Gems! Streak progress updated!');
        void onCreditRewards({
          gameId: 'opposite_day',
          score: (levelIdx + 1) * 180,
          revivesCompleted: 1,
          earnedXp: 15,
          earnedGems: 5,
        });
      }
      setMathModal(null);
    } else {
      soundFx.playError();
      setMathModal({
        ...mathModal,
        question: pickFreshMath(questionPool),
        input: '',
        feedback: `Not quite (${mathModal.question.correctAnswer})—try a fresh problem!`,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="milo-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-extrabold hover:border-sky-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Arcade
          </button>
          <div>
            <h1 className="text-lg font-extrabold sm:text-xl">🙃 Opposite Day</h1>
            <p className="text-xs text-[var(--milo-text-secondary)]">
              Gamer: <strong>{gamerTag}</strong> • {difficultyLabel} • Trust NOTHING the game tells
              you!
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/40 bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-300">
            Level {levelIdx + 1}/{LEVELS.length}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-3 py-1 text-xs font-extrabold text-cyan-300">
            🧊 {cubesCollected.length}/{LEVELS.length}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/15 px-3 py-1 text-xs font-extrabold text-rose-300">
            💀 {deaths}
          </span>
          <span className="font-mono-math rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-extrabold text-slate-300">
            ⏱ {elapsedSec}s
          </span>
        </div>
      </div>

      {/* Narrator & Truth Glasses Bar */}
      <div className="milo-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border-amber-400/40 bg-amber-500/10 px-4 py-3">
        <div className="flex items-center gap-2.5 text-sm font-extrabold text-amber-100">
          <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
          <span>{narratorMsg}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {invertedHud && (
            <span className="rounded-full bg-purple-500/25 px-2.5 py-1 text-[11px] font-extrabold text-purple-200">
              ⇄ L/R INVERTED
            </span>
          )}
          {gravHud === 'up' && (
            <span className="rounded-full bg-cyan-500/25 px-2.5 py-1 text-[11px] font-extrabold text-cyan-200">
              🙃 GRAVITY FLIPPED
            </span>
          )}
          <button
            type="button"
            disabled={truthRevealed}
            onClick={() =>
              setMathModal({
                reason: 'truth_glasses',
                question: pickFreshMath(questionPool),
                input: '',
                feedback: null,
              })
            }
            className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-4 border-amber-600 bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 disabled:opacity-50"
          >
            <Eye className="h-3.5 w-3.5" />
            {truthRevealed ? 'Truth Revealed!' : 'Truth Glasses (1 Math = Free Hint)'}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
        <div className="space-y-3">
          {/* Playable Canvas */}
          <div className="relative overflow-hidden rounded-3xl border-2 border-[var(--milo-border)] bg-slate-950 shadow-2xl">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="block h-auto w-full touch-none select-none"
            />

            {victoryAll && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 p-6 text-center backdrop-blur-sm">
                <Trophy className="h-12 w-12 text-amber-400" />
                <h2 className="mt-2 text-2xl font-extrabold text-white">You Beat Opposite Day!!</h2>
                <p className="mt-1 text-sm text-cyan-200">
                  Cleared all {LEVELS.length} levels in {elapsedSec}s with {deaths} troll deaths &{' '}
                  {cubesCollected.length} Secret Blue Cubes! (+90 XP & +25 Gems)
                </p>
                <div className="mt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      startTimeRef.current = nowSeconds();
                      setLevelIdx(0);
                      setDeaths(0);
                      setVictoryAll(false);
                      setTruthRevealed(false);
                      setNarratorMsg(LEVELS[0].narrator);
                    }}
                    className="milo-tactile-btn rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-white"
                  >
                    Play Again
                  </button>
                  <button
                    type="button"
                    onClick={onExit}
                    className="rounded-2xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white"
                  >
                    Back to Arcade
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Touch Controls & Level Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface)] p-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onPointerDown={() => {
                  keysRef.current.left = true;
                }}
                onPointerUp={() => {
                  keysRef.current.left = false;
                }}
                onPointerLeave={() => {
                  keysRef.current.left = false;
                }}
                className="flex h-11 w-14 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-white active:bg-sky-500"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onPointerDown={() => {
                  keysRef.current.right = true;
                }}
                onPointerUp={() => {
                  keysRef.current.right = false;
                }}
                onPointerLeave={() => {
                  keysRef.current.right = false;
                }}
                className="flex h-11 w-14 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-white active:bg-sky-500"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onPointerDown={() => {
                  keysRef.current.jump = true;
                }}
                onPointerUp={() => {
                  keysRef.current.jump = false;
                }}
                onPointerLeave={() => {
                  keysRef.current.jump = false;
                }}
                className="flex h-11 items-center gap-1 rounded-xl border border-emerald-500/50 bg-emerald-500/20 px-4 text-xs font-extrabold text-emerald-200 active:bg-emerald-500"
              >
                <ArrowUp className="h-4 w-4" /> JUMP / FLIP
              </button>
              <button
                type="button"
                onClick={() => setLevelIdx((i) => i)}
                className="flex h-11 items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs font-bold text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {LEVELS.map((lv, i) => (
                <button
                  key={lv.id}
                  type="button"
                  disabled={i > maxUnlocked}
                  onClick={() => {
                    setLevelIdx(i);
                    setTruthRevealed(false);
                    setNarratorMsg(lv.narrator);
                  }}
                  className={`h-7 w-7 rounded-lg text-[11px] font-extrabold ${
                    i === levelIdx
                      ? 'bg-sky-500 text-slate-950'
                      : i <= maxUnlocked
                        ? 'border border-slate-700 bg-slate-900 text-slate-200'
                        : 'bg-slate-900/40 text-slate-600'
                  }`}
                >
                  {lv.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Leaderboard + Streak Quest Info */}
        <aside className="milo-card space-y-3 rounded-3xl p-4">
          <div className="flex items-center gap-2 text-xs font-black text-amber-300 uppercase">
            <Trophy className="h-4 w-4" /> Opposite Day Top Speedruns
          </div>
          {leaderboard.length > 0 ? (
            <div className="space-y-1.5">
              {leaderboard.slice(0, 8).map((row, i) => (
                <div
                  key={row.userId}
                  className="flex items-center justify-between rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-2.5 py-2 text-xs"
                >
                  <span className="truncate font-bold">
                    #{i + 1} {row.displayName}
                  </span>
                  <span className="font-mono-math font-extrabold text-emerald-300">
                    {row.bestScore.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--milo-text-muted)]">
              Beat all 12 levels or hit checkpoints to set the first score on the board!
            </p>
          )}
          <div className="rounded-2xl border border-orange-500/30 bg-orange-500/10 p-3 text-[11px] font-semibold text-orange-100">
            <Flame className="mb-1 inline h-3.5 w-3.5 text-orange-400" /> Using{' '}
            <strong>Truth Glasses</strong> or clearing checkpoints counts toward your Daily Arcade
            Math Streak!
          </div>
        </aside>
      </div>

      {/* Math Checkpoint / Truth Glasses Modal */}
      {mathModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
          <div className="milo-card w-full max-w-md space-y-4 rounded-3xl border-amber-400/50 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-[11px] font-black text-amber-300 uppercase">
                <Zap className="h-3.5 w-3.5" />
                {mathModal.reason === 'truth_glasses'
                  ? 'Truth Glasses Math Gate'
                  : 'Opposite Checkpoint (+15 XP & +5 Gems)'}
              </span>
              <Gem className="h-4 w-4 text-cyan-400" />
            </div>

            <p className="text-base font-extrabold text-white">{mathModal.question.prompt}</p>

            {mathModal.feedback && (
              <div className="rounded-xl bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-200">
                {mathModal.feedback}
              </div>
            )}

            {mathModal.question.choices.length > 0 ? (
              <div className="grid gap-2">
                {mathModal.question.choices.map((ch, idx) => (
                  <button
                    key={`${mathModal.question.id}_${idx}`}
                    type="button"
                    onClick={() => handleSolveMathModal(ch)}
                    className="rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-2.5 text-left text-xs font-extrabold hover:border-amber-400"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSolveMathModal(mathModal.input);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={mathModal.input}
                  onChange={(e) => setMathModal({ ...mathModal, input: e.target.value })}
                  autoFocus
                  placeholder="Type your answer..."
                  className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-slate-900 px-3 py-2 text-sm font-bold text-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950"
                >
                  <CheckCircle2 className="h-4 w-4" /> Unlock
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

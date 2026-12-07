import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Gem,
  Play,
  ShieldCheck,
  Snowflake,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getShopItem } from '../../engine/shopCatalog';
import type { MathQuestion, SnowSlopeState } from '../../types/models';
import { MathReviveGate } from '../MathReviveGate';

interface Obstacle {
  mesh: THREE.Group;
  type: 'tree' | 'rock' | 'snowman' | 'ramp' | 'gift';
  halfW: number;
  height: number;
  collected?: boolean;
}

const SLED_COLORS: Record<string, { main: number; runner: number; trim: number }> = {
  sled_classic: { main: 0xdc2626, runner: 0x92400e, trim: 0xfef08a },
  sled_turbo_blue: { main: 0x2563eb, runner: 0x38bdf8, trim: 0xe0f2fe },
  sled_candy_cane: { main: 0xef4444, runner: 0xf8fafc, trim: 0xfbbf24 },
  sled_aurora: { main: 0x14b8a6, runner: 0xa855f7, trim: 0x5eead4 },
  sled_golden_rocket: { main: 0xf59e0b, runner: 0xfde047, trim: 0xffffff },
};

function createAudioFx() {
  let ctx: AudioContext | null = null;
  const ensure = () => {
    if (!ctx && typeof window !== 'undefined' && window.AudioContext) {
      ctx = new window.AudioContext();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };
  return {
    playTone(
      freqStart: number,
      freqEnd: number,
      duration: number,
      type: OscillatorType = 'triangle'
    ) {
      const c = ensure();
      if (!c) return;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, c.currentTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), c.currentTime + duration);
      gain.gain.setValueAtTime(0.14, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + duration);
    },
  };
}

export function SnowRider3D({
  questionPool,
  equippedSledId,
  snowSlope,
  onReportLiveDistance,
  onSubmitRun,
  onExit,
}: {
  questionPool: MathQuestion[];
  equippedSledId: string;
  snowSlope?: SnowSlopeState;
  onReportLiveDistance: (distance: number) => void;
  onSubmitRun: (payload: {
    score: number;
    revivesCompleted: number;
    earnedXp: number;
    earnedGems: number;
  }) => Promise<void>;
  onExit: () => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'crashed' | 'ended'>('ready');
  const [distance, setDistance] = useState(0);
  const [gifts, setGifts] = useState(0);
  const [revives, setRevives] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(42);
  const [muted, setMuted] = useState(false);
  const [saving, setSaving] = useState(false);

  const phaseRef = useRef(phase);
  const mutedRef = useRef(muted);
  const invulnRef = useRef(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);
  const keysRef = useRef({ left: false, right: false, jump: false });
  const statsRef = useRef({ distance: 0, gifts: 0, revives: 0 });
  const reviveResetRef = useRef<() => void>(() => {});
  const startNewRunRef = useRef<() => void>(() => {});

  const sledMeta = getShopItem(equippedSledId);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    const fx = createAudioFx();
    const width = host.clientWidth || 720;
    const height = Math.max(360, Math.min(500, Math.round(width * 0.56)));

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1c36);
    scene.fog = new THREE.FogExp2(0x102746, 0.0155);

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.2, 160);
    camera.position.set(0, 4.4, 8.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    host.innerHTML = '';
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = 'auto';
    renderer.domElement.style.borderRadius = '1.25rem';
    renderer.domElement.style.display = 'block';

    // Alpine Hemisphere + Directional Sunlight
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e3a5f, 1.15);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 1.25);
    sun.position.set(18, 28, 12);
    scene.add(sun);

    // Infinite Snowy Slope Mesh
    const slopeGeo = new THREE.PlaneGeometry(42, 220, 12, 24);
    const slopeMat = new THREE.MeshStandardMaterial({
      color: 0xeef6ff,
      roughness: 0.78,
      metalness: 0.05,
    });
    const slope = new THREE.Mesh(slopeGeo, slopeMat);
    slope.rotation.x = -Math.PI / 2;
    slope.position.set(0, 0, -70);
    scene.add(slope);

    // Crisp Track Edge Rails
    const railMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 });
    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.6, 200), railMat);
    leftRail.position.set(-13.5, 0.3, -65);
    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.6, 200), railMat);
    rightRail.position.set(13.5, 0.3, -65);
    scene.add(leftRail, rightRail);

    // Sculpted 3D Player Sled (colored by user's unlocked Gem Shop sled)
    const palette = SLED_COLORS[equippedSledId] || SLED_COLORS.sled_classic;
    const sledGroup = new THREE.Group();
    const deckMat = new THREE.MeshStandardMaterial({ color: palette.main, roughness: 0.35 });
    const runnerMat = new THREE.MeshStandardMaterial({
      color: palette.runner,
      metalness: 0.35,
      roughness: 0.3,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: palette.trim,
      emissive: palette.trim,
      emissiveIntensity: 0.12,
    });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.2, 2.2), deckMat);
    deck.position.y = 0.34;
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.65, 0.7, 10), trimMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.42, -1.2);
    const runnerL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 2.4), runnerMat);
    runnerL.position.set(-0.5, 0.14, 0);
    const runnerR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 2.4), runnerMat);
    runnerR.position.set(0.5, 0.14, 0);
    // Cute Fox Passenger Helmet / Scarf on the sled!
    const riderBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xf97316 })
    );
    riderBody.position.set(0, 0.8, 0.15);
    const riderGoggles = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.16, 0.25),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
    );
    riderGoggles.position.set(0, 0.9, -0.18);
    sledGroup.add(deck, nose, runnerL, runnerR, riderBody, riderGoggles);
    scene.add(sledGroup);

    // Snowfall Particles
    const snowCount = 320;
    const snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i += 1) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 32;
      snowPositions[i * 3 + 1] = Math.random() * 14 + 1;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 90 - 25;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.22,
      transparent: true,
      opacity: 0.8,
    });
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    scene.add(snowPoints);

    // Obstacle Pool Builders
    const treeLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.25,
      metalness: 0.15,
    });
    const rampMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });
    const giftMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.35,
    });

    const obstacles: Obstacle[] = [];

    const makeObstacle = (type: Obstacle['type']): Obstacle => {
      const g = new THREE.Group();
      if (type === 'tree') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.0, 8), trunkMat);
        trunk.position.y = 0.5;
        const cone1 = new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.2, 8), treeLeafMat);
        cone1.position.y = 1.9;
        const cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.8, 8), treeLeafMat);
        cone2.position.y = 3.0;
        g.add(trunk, cone1, cone2);
        return { mesh: g, type, halfW: 0.9, height: 3.6 };
      }
      if (type === 'snowman') {
        const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
        const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), white);
        b1.position.y = 0.7;
        const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8), white);
        b2.position.y = 1.65;
        const scarf = new THREE.Mesh(
          new THREE.TorusGeometry(0.45, 0.1, 6, 12),
          new THREE.MeshStandardMaterial({ color: 0xef4444 })
        );
        scarf.rotation.x = Math.PI / 2;
        scarf.position.y = 1.32;
        g.add(b1, b2, scarf);
        return { mesh: g, type, halfW: 0.75, height: 2.1 };
      }
      if (type === 'rock') {
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), iceMat);
        rock.position.y = 0.72;
        g.add(rock);
        return { mesh: g, type, halfW: 0.85, height: 1.4 };
      }
      if (type === 'ramp') {
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 3.0), rampMat);
        ramp.rotation.x = 0.26;
        ramp.position.y = 0.42;
        g.add(ramp);
        return { mesh: g, type, halfW: 1.3, height: 0.8 };
      }
      // Gift box (+2 Gems!)
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), giftMat);
      box.position.y = 0.75;
      g.add(box);
      return { mesh: g, type: 'gift', halfW: 0.8, height: 1.3 };
    };

    const spawnRow = (zPos: number) => {
      const r = Math.random();
      let type: Obstacle['type'] = 'tree';
      if (r < 0.16) type = 'gift';
      else if (r < 0.29) type = 'ramp';
      else if (r < 0.48) type = 'rock';
      else if (r < 0.66) type = 'snowman';
      const ob = makeObstacle(type);
      ob.mesh.position.set((Math.random() - 0.5) * 23, 0, zPos);
      scene.add(ob.mesh);
      obstacles.push(ob);
    };

    const resetWorld = (keepProgress: boolean) => {
      for (const ob of obstacles) {
        scene.remove(ob.mesh);
      }
      obstacles.length = 0;
      for (let z = -35; z >= -145; z -= 6.5) {
        spawnRow(z);
      }
      sledX = 0;
      sledY = 0;
      velY = 0;
      shake = 0;
      if (!keepProgress) {
        dist = 0;
        giftTotal = 0;
        reviveTotal = 0;
        speed = 24;
        statsRef.current = { distance: 0, gifts: 0, revives: 0 };
        setDistance(0);
        setGifts(0);
        setRevives(0);
        setSpeedKmh(42);
      }
      invulnRef.current = keepProgress ? 2.6 : 0;
      sledGroup.position.set(0, 0, 0);
      sledGroup.rotation.set(0, 0, 0);
    };

    let sledX = 0;
    let sledY = 0;
    let velY = 0;
    let speed = 24;
    let dist = 0;
    let giftTotal = 0;
    let reviveTotal = 0;
    let shake = 0;
    let lastReportTime = 0;
    let lastHudUpdate = 0;
    let spawnAccumulator = 0;

    reviveResetRef.current = () => {
      reviveTotal += 1;
      statsRef.current.revives = reviveTotal;
      setRevives(reviveTotal);
      // Clear immediate nearby hazards so player revives cleanly
      for (const ob of obstacles) {
        if (ob.mesh.position.z > -22 && ob.type !== 'gift') {
          ob.mesh.position.z -= 75;
        }
      }
      sledY = 0;
      velY = 0;
      invulnRef.current = 2.6;
      setPhase('playing');
    };

    startNewRunRef.current = () => {
      resetWorld(false);
      setPhase('playing');
    };

    resetWorld(false);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        keysRef.current.jump = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        keysRef.current.jump = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth || 720;
      const h = Math.max(340, Math.min(500, Math.round(w * 0.56)));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let prevTime = performance.now();

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      // Drift snowflakes continuously for atmospheric alpine feel
      const posAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < snowCount; i += 1) {
        let ny = posAttr.getY(i) - dt * 2.5;
        let nz = posAttr.getZ(i) + dt * (phaseRef.current === 'playing' ? speed * 0.8 : 4);
        if (ny < 0.2) ny = 14;
        if (nz > 10) nz = -75;
        posAttr.setY(i, ny);
        posAttr.setZ(i, nz);
      }
      posAttr.needsUpdate = true;

      if (phaseRef.current === 'playing') {
        speed = Math.min(48, speed + dt * 0.45);
        dist += speed * dt;
        statsRef.current.distance = Math.round(dist);

        if (invulnRef.current > 0) {
          invulnRef.current = Math.max(0, invulnRef.current - dt);
        }

        const steerInput = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
        sledX = Math.max(-11.8, Math.min(11.8, sledX + steerInput * dt * 16.5));
        sledGroup.rotation.z = THREE.MathUtils.lerp(sledGroup.rotation.z, -steerInput * 0.28, 0.16);

        if (keysRef.current.jump && sledY <= 0.02) {
          velY = 10.6;
          if (!mutedRef.current) fx.playTone(260, 520, 0.15, 'sine');
        }

        velY -= 25 * dt;
        sledY = Math.max(0, sledY + velY * dt);
        if (sledY === 0 && velY < 0) velY = 0;

        sledGroup.position.set(sledX, sledY, 0);
        sledGroup.rotation.x = THREE.MathUtils.lerp(sledGroup.rotation.x, velY * 0.03, 0.15);
        sledGroup.visible = invulnRef.current <= 0 || Math.floor(invulnRef.current * 14) % 2 === 0;

        // Move & check obstacles
        spawnAccumulator += speed * dt;
        if (spawnAccumulator >= 6.0) {
          spawnAccumulator = 0;
          spawnRow(-140);
          if (Math.random() < 0.48) spawnRow(-143);
        }

        for (let i = obstacles.length - 1; i >= 0; i -= 1) {
          const ob = obstacles[i];
          ob.mesh.position.z += speed * dt;
          if (ob.type === 'gift') {
            ob.mesh.rotation.y += dt * 3.0;
          }

          // Collision test near sled Z = 0
          if (
            !ob.collected &&
            Math.abs(ob.mesh.position.z) < 1.2 &&
            Math.abs(ob.mesh.position.x - sledX) < ob.halfW + 0.45
          ) {
            if (ob.type === 'gift') {
              ob.collected = true;
              scene.remove(ob.mesh);
              obstacles.splice(i, 1);
              giftTotal += 1;
              statsRef.current.gifts = giftTotal;
              setGifts(giftTotal);
              if (!mutedRef.current) fx.playTone(580, 960, 0.18, 'triangle');
              continue;
            }
            if (ob.type === 'ramp') {
              if (sledY < 0.8) {
                velY = 13.8;
                if (!mutedRef.current) fx.playTone(320, 740, 0.22, 'sine');
              }
            } else if (sledY < ob.height * 0.68 && invulnRef.current <= 0) {
              // Crash -> pause run and launch 5-question math revive gate!
              shake = 0.65;
              if (!mutedRef.current) fx.playTone(190, 65, 0.35, 'sawtooth');
              setDistance(statsRef.current.distance);
              setPhase('crashed');
              break;
            }
          }

          if (ob.mesh.position.z > 14) {
            scene.remove(ob.mesh);
            obstacles.splice(i, 1);
          }
        }

        if (now - lastHudUpdate > 100) {
          lastHudUpdate = now;
          setDistance(statsRef.current.distance);
          setSpeedKmh(Math.round(speed * 1.8));
        }

        if (now - lastReportTime > 4500) {
          lastReportTime = now;
          onReportLiveDistance(statsRef.current.distance);
        }
      }

      if (shake > 0) shake = Math.max(0, shake - dt * 2.5);
      camera.position.x =
        THREE.MathUtils.lerp(camera.position.x, sledX * 0.55, 0.1) + (Math.random() - 0.5) * shake;
      camera.position.y = 4.2 + sledY * 0.45 + (Math.random() - 0.5) * shake * 0.6;
      camera.lookAt(sledX * 0.35, 0.9 + sledY * 0.35, -14);

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [equippedSledId, onReportLiveDistance]);

  const handleFinishRun = async () => {
    setSaving(true);
    const totalScore = statsRef.current.distance + statsRef.current.gifts * 50;
    const earnedXp = Math.min(
      200,
      Math.round(statsRef.current.distance / 35) + statsRef.current.revives * 15
    );
    const earnedGems = Math.min(50, statsRef.current.gifts * 2);
    try {
      await onSubmitRun({
        score: totalScore,
        revivesCompleted: statsRef.current.revives,
        earnedXp,
        earnedGems,
      });
    } finally {
      setSaving(false);
      setPhase('ended');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-xs font-extrabold hover:border-[#38BDF8]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Arcade
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-extrabold text-blue-300">
            <Snowflake className="h-3.5 w-3.5" /> {distance} m
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-extrabold text-cyan-300">
            <Gem className="h-3.5 w-3.5" /> {gifts} Gifts (+{gifts * 2} 💎)
          </span>
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300">
            {speedKmh} km/h
          </span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] p-2 text-xs"
            aria-label="Toggle Sound"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* 3D Canvas Host */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-[#38BDF8]/40 bg-[#0b1c36] shadow-2xl">
        <div ref={containerRef} className="w-full" />

        {phase === 'ready' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/75 p-6 text-center backdrop-blur-sm">
            <div className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-extrabold text-cyan-300">
              THREE.JS 3D • {sledMeta?.name || 'Timber Racer'}
            </div>
            <h2 className="mt-2 text-2xl font-extrabold text-white">Snow Rider 3D</h2>
            <p className="mt-1 max-w-md text-xs text-slate-300">
              Dodge pine trees, snowmen, and ice boulders! Hit ramps for big air and grab golden
              gifts. If you crash, solve 5 math problems to revive and keep riding!
            </p>
            <button
              type="button"
              onClick={() => startNewRunRef.current()}
              className="milo-tactile-btn mt-4 inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-6 py-3 text-sm font-extrabold text-white"
            >
              <Play className="h-4 w-4 fill-current" /> Drop Into the Slope
            </button>
          </div>
        )}

        {phase === 'ended' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/85 p-6 text-center backdrop-blur-md">
            <Trophy className="h-10 w-10 text-amber-400" />
            <h2 className="mt-2 text-2xl font-extrabold text-white">Run Saved!</h2>
            <p className="mt-1 text-sm font-bold text-cyan-300">
              {distance} m • {gifts} Gifts • {revives} Math Revives
            </p>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => startNewRunRef.current()}
                className="milo-tactile-btn rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-5 py-2.5 text-xs font-extrabold text-white"
              >
                Ride Again
              </button>
              <button
                type="button"
                onClick={onExit}
                className="rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-5 py-2.5 text-xs font-extrabold text-white"
              >
                Back to Arcade
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Touch / Desktop Quick Controls + End Run Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={() => (keysRef.current.left = true)}
            onPointerUp={() => (keysRef.current.left = false)}
            onPointerLeave={() => (keysRef.current.left = false)}
            className="milo-tactile-btn flex h-12 w-16 items-center justify-center rounded-2xl border-b-4 border-slate-900 bg-[var(--milo-surface)]"
            aria-label="Steer Left"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onPointerDown={() => (keysRef.current.jump = true)}
            onPointerUp={() => (keysRef.current.jump = false)}
            onPointerLeave={() => (keysRef.current.jump = false)}
            className="milo-tactile-btn flex h-12 w-20 items-center justify-center gap-1 rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] text-xs font-extrabold text-white"
          >
            <ChevronUp className="h-5 w-5" /> JUMP
          </button>
          <button
            type="button"
            onPointerDown={() => (keysRef.current.right = true)}
            onPointerUp={() => (keysRef.current.right = false)}
            onPointerLeave={() => (keysRef.current.right = false)}
            className="milo-tactile-btn flex h-12 w-16 items-center justify-center rounded-2xl border-b-4 border-slate-900 bg-[var(--milo-surface)]"
            aria-label="Steer Right"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--milo-text-muted)]">
          <span>Arrows / A-D + Space</span>
          {phase === 'playing' && (
            <button
              type="button"
              disabled={saving}
              onClick={handleFinishRun}
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-emerald-300"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {saving ? 'Banking...' : 'Bank Score'}
            </button>
          )}
        </div>
      </div>

      {/* Live 24/7 Slope Top Riders */}
      {snowSlope && snowSlope.topScores.length > 0 && (
        <div className="milo-card rounded-3xl p-4 space-y-2">
          <div className="text-xs font-extrabold text-amber-400 uppercase">
            24/7 Snow Rider Top Scores
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {snowSlope.topScores.slice(0, 6).map((row, idx) => (
              <div
                key={`${row.userId}_${idx}`}
                className="flex items-center justify-between rounded-xl bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs"
              >
                <span className="font-extrabold">
                  #{idx + 1} {row.displayName}
                </span>
                <span className="font-mono-math font-extrabold text-cyan-300">
                  {row.bestScore} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mandatory 5-Question Math Revive on Every Crash/Death */}
      {phase === 'crashed' && (
        <MathReviveGate
          questionPool={questionPool}
          requiredCount={5}
          reasonTitle={`Wiped Out at ${distance}m!`}
          subtitle="Answer 5 fresh math questions correctly to respawn on your sled with an ice shield!"
          onReviveComplete={() => {
            reviveResetRef.current();
          }}
          onGiveUp={handleFinishRun}
        />
      )}
    </div>
  );
}

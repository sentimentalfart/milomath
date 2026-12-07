import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Gem,
  Magnet,
  Play,
  Rocket,
  Shield,
  ShieldCheck,
  Snowflake,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getShopItem } from '../../engine/shopCatalog';
import { isSfxMuted, setSfxMuted, soundFx } from '../../engine/soundFx';
import type { MathQuestion, SnowSlopeState } from '../../types/models';
import { MathReviveGate } from '../MathReviveGate';

interface Obstacle {
  mesh: THREE.Group;
  type: 'tree' | 'rock' | 'snowman' | 'log' | 'snowball' | 'chasm' | 'ramp' | 'gift';
  halfW: number;
  height: number;
  bridgeCenterX?: number;
  bridgeHalfW?: number;
  rollVx?: number;
  collected?: boolean;
}

const SLED_COLORS: Record<string, { main: number; runner: number; trim: number }> = {
  sled_classic: { main: 0xdc2626, runner: 0x92400e, trim: 0xfef08a },
  sled_turbo_blue: { main: 0x2563eb, runner: 0x38bdf8, trim: 0xe0f2fe },
  sled_candy_cane: { main: 0xef4444, runner: 0xf8fafc, trim: 0xfbbf24 },
  sled_aurora: { main: 0x14b8a6, runner: 0xa855f7, trim: 0x5eead4 },
  sled_golden_rocket: { main: 0xf59e0b, runner: 0xfde047, trim: 0xffffff },
};

function makeSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 256;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#071329');
    grad.addColorStop(0.5, '#13315c');
    grad.addColorStop(0.85, '#3b73a8');
    grad.addColorStop(1, '#dbeafe');
    g.fillStyle = grad;
    g.fillRect(0, 0, 16, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function SnowRider3D({
  questionPool,
  equippedSledId,
  userGems,
  snowSlope,
  onSpendGems,
  onReportLiveDistance,
  onSubmitRun,
  onExit,
}: {
  questionPool: MathQuestion[];
  equippedSledId: string;
  userGems: number;
  snowSlope?: SnowSlopeState;
  onSpendGems: (amount: number, reason: string) => Promise<void>;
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
  const [tricks, setTricks] = useState(0);
  const [revives, setRevives] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(46);
  const [muted, setMuted] = useState(() => isSfxMuted());
  const [saving, setSaving] = useState(false);

  // In-game Gem Powerups
  const [shieldActive, setShieldActive] = useState(false);
  const [magnetSeconds, setMagnetSeconds] = useState(0);
  const [turboActive, setTurboActive] = useState(false);
  const [hudToast, setHudToast] = useState<string | null>(null);

  const phaseRef = useRef(phase);
  const shieldRef = useRef(shieldActive);
  const magnetTimerRef = useRef(0);
  const turboRef = useRef(turboActive);
  const invulnRef = useRef(0);
  const keysRef = useRef({ left: false, right: false, jump: false });
  const statsRef = useRef({ distance: 0, gifts: 0, tricks: 0, revives: 0 });
  const reviveResetRef = useRef<() => void>(() => {});
  const startNewRunRef = useRef<() => void>(() => {});

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    shieldRef.current = shieldActive;
  }, [shieldActive]);

  useEffect(() => {
    turboRef.current = turboActive;
  }, [turboActive]);

  const sledMeta = getShopItem(equippedSledId);

  const showToast = (msg: string) => {
    setHudToast(msg);
    window.setTimeout(() => {
      setHudToast((curr) => (curr === msg ? null : curr));
    }, 2200);
  };

  const handleBuyPowerup = async (type: 'shield' | 'magnet' | 'turbo') => {
    const map = {
      shield: { cost: 20, name: 'Frost Shield' },
      magnet: { cost: 25, name: 'Gift Magnet' },
      turbo: { cost: 15, name: 'Turbo Wax (1.35× Score)' },
    }[type];
    if (type === 'shield' && shieldActive) return;
    if (type === 'turbo' && turboActive) return;
    try {
      await onSpendGems(map.cost, `Snow Rider ${map.name}`);
      soundFx.playGemSpend();
      if (type === 'shield') {
        setShieldActive(true);
        shieldRef.current = true;
      } else if (type === 'magnet') {
        magnetTimerRef.current = 25;
        setMagnetSeconds(25);
      } else {
        setTurboActive(true);
        turboRef.current = true;
      }
      showToast(`${map.name} activated!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Not enough Gems!');
    }
  };

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    const width = host.clientWidth || 720;
    const height = Math.max(380, Math.min(520, Math.round(width * 0.58)));

    const scene = new THREE.Scene();
    const skyTex = makeSkyTexture();
    scene.background = skyTex;
    scene.fog = new THREE.FogExp2(0x1b406e, 0.0115);

    const camera = new THREE.PerspectiveCamera(64, width / height, 0.2, 220);
    camera.position.set(0, 4.6, 9.2);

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

    // Crisp Alpine Lighting
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e3a5f, 1.2);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.35);
    sun.position.set(22, 34, 16);
    scene.add(sun);

    // Carved Snow Slope & Raised Snowbanks
    const slopeGeo = new THREE.PlaneGeometry(34, 260, 16, 36);
    const slopeMat = new THREE.MeshStandardMaterial({
      color: 0xf1f8ff,
      roughness: 0.72,
      metalness: 0.04,
    });
    const slope = new THREE.Mesh(slopeGeo, slopeMat);
    slope.rotation.x = -Math.PI / 2;
    slope.position.set(0, 0, -90);
    scene.add(slope);

    const bankMat = new THREE.MeshStandardMaterial({ color: 0xcbe4ff, roughness: 0.85 });
    const leftBank = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.2, 260), bankMat);
    leftBank.position.set(-15.2, 1.1, -90);
    leftBank.rotation.z = -0.25;
    const rightBank = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.2, 260), bankMat);
    rightBank.position.set(15.2, 1.1, -90);
    rightBank.rotation.z = 0.25;
    scene.add(leftBank, rightBank);

    // Distant Layered Alpine Mountain Peaks
    const peakMat = new THREE.MeshStandardMaterial({ color: 0x335c85, roughness: 0.95 });
    const peakCapMat = new THREE.MeshStandardMaterial({ color: 0xe2f0ff, roughness: 0.7 });
    for (let i = 0; i < 16; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const peakGroup = new THREE.Group();
      const h = 16 + (i % 4) * 5;
      const r = 8 + (i % 3) * 2.5;
      const base = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), peakMat);
      base.position.y = h / 2 - 1;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.42, 5), peakCapMat);
      cap.position.y = h * 0.79 - 1;
      peakGroup.add(base, cap);
      peakGroup.position.set(side * (23 + (i % 3) * 5), 0, -25 - i * 11);
      scene.add(peakGroup);
    }

    // Track speed markers
    const stripeMarkers: THREE.Mesh[] = [];
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
    for (let z = 0; z > -180; z -= 14) {
      const mk = new THREE.Mesh(new THREE.BoxGeometry(24, 0.04, 0.35), stripeMat);
      mk.position.set(0, 0.02, z);
      scene.add(mk);
      stripeMarkers.push(mk);
    }

    // Detailed 3D Sled + Fox Rider + Shield Bubble
    const palette = SLED_COLORS[equippedSledId] || SLED_COLORS.sled_classic;
    const sledGroup = new THREE.Group();
    const deckMat = new THREE.MeshStandardMaterial({ color: palette.main, roughness: 0.3 });
    const runnerMat = new THREE.MeshStandardMaterial({
      color: palette.runner,
      metalness: 0.45,
      roughness: 0.25,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: palette.trim,
      emissive: palette.trim,
      emissiveIntensity: 0.22,
    });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.18, 2.35), deckMat);
    deck.position.y = 0.34;
    const slat1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 2.15), trimMat);
    slat1.position.y = 0.42;
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.68, 0.85, 12), trimMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.45, -1.35);
    const runnerL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 2.6), runnerMat);
    runnerL.position.set(-0.54, 0.14, 0);
    const runnerR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 2.6), runnerMat);
    runnerR.position.set(0.54, 0.14, 0);
    // Fox Racer
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.09, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e })
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.set(0, 0.62, 0.12);
    const riderHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xf97316 })
    );
    riderHead.position.set(0, 0.88, 0.1);
    const goggles = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.17, 0.26),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.4 })
    );
    goggles.position.set(0, 0.94, -0.22);

    const shieldBubble = new THREE.Mesh(
      new THREE.SphereGeometry(1.55, 16, 12),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.28,
        wireframe: true,
      })
    );
    shieldBubble.position.set(0, 0.7, 0);
    shieldBubble.visible = false;

    sledGroup.add(deck, slat1, nose, runnerL, runnerR, scarf, riderHead, goggles, shieldBubble);
    scene.add(sledGroup);

    // Runner Snow Spray Particle Trail
    const sprayCount = 48;
    const sprayPos = new Float32Array(sprayCount * 3);
    const sprayVel = new Float32Array(sprayCount * 3);
    for (let i = 0; i < sprayCount; i += 1) {
      sprayPos[i * 3 + 1] = -10;
    }
    const sprayGeo = new THREE.BufferGeometry();
    sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
    const sprayMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.28,
      transparent: true,
      opacity: 0.85,
    });
    const sprayPoints = new THREE.Points(sprayGeo, sprayMat);
    scene.add(sprayPoints);

    // Ambient Falling Snowflakes
    const snowCount = 340;
    const snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i += 1) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 34;
      snowPositions[i * 3 + 1] = Math.random() * 16 + 0.5;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 100 - 30;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.22,
      transparent: true,
      opacity: 0.85,
    });
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    scene.add(snowPoints);

    // Shared Obstacle Materials
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
    const leafSnowMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.65 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.22,
      metalness: 0.15,
    });
    const rampMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 });
    const chasmMat = new THREE.MeshBasicMaterial({ color: 0x061529 });
    const giftWrapColors = [0xef4444, 0xf59e0b, 0x10b981];

    const obstacles: Obstacle[] = [];

    const makeObstacle = (type: Obstacle['type'], bridgeLaneX = 0): Obstacle => {
      const g = new THREE.Group();
      if (type === 'tree') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.1, 8), trunkMat);
        trunk.position.y = 0.55;
        const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.3, 8), leafMat);
        c1.position.y = 2.0;
        const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.0, 8), leafMat);
        c2.position.y = 3.3;
        const top = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.0, 8), leafSnowMat);
        top.position.y = 4.2;
        g.add(trunk, c1, c2, top);
        return { mesh: g, type, halfW: 0.92, height: 4.4 };
      }
      if (type === 'snowman') {
        const wMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
        const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.76, 12, 10), wMat);
        b1.position.y = 0.72;
        const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.54, 12, 10), wMat);
        b2.position.y = 1.68;
        const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), wMat);
        b3.position.y = 2.38;
        const hat = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.32, 0.45, 10),
          new THREE.MeshStandardMaterial({ color: 0x0f172a })
        );
        hat.position.y = 2.78;
        const scarfRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.38, 0.08, 6, 12),
          new THREE.MeshStandardMaterial({ color: 0xef4444 })
        );
        scarfRing.rotation.x = Math.PI / 2;
        scarfRing.position.y = 2.04;
        const noseCone = new THREE.Mesh(
          new THREE.ConeGeometry(0.08, 0.32, 6),
          new THREE.MeshStandardMaterial({ color: 0xf97316 })
        );
        noseCone.rotation.x = Math.PI / 2;
        noseCone.position.set(0, 2.4, 0.42);
        g.add(b1, b2, b3, hat, scarfRing, noseCone);
        return { mesh: g, type, halfW: 0.78, height: 2.8 };
      }
      if (type === 'rock') {
        const rMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), iceMat);
        rMesh.position.y = 0.7;
        g.add(rMesh);
        return { mesh: g, type, halfW: 0.88, height: 1.35 };
      }
      if (type === 'log') {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 4.4, 10), trunkMat);
        log.rotation.z = Math.PI / 2;
        log.position.y = 0.38;
        g.add(log);
        return { mesh: g, type, halfW: 2.1, height: 0.78 };
      }
      if (type === 'snowball') {
        const ball = new THREE.Mesh(
          new THREE.SphereGeometry(1.05, 14, 12),
          new THREE.MeshStandardMaterial({ color: 0xeef6ff, roughness: 0.65 })
        );
        ball.position.y = 1.02;
        g.add(ball);
        const dir = Math.random() < 0.5 ? -1 : 1;
        return { mesh: g, type, halfW: 0.95, height: 2.0, rollVx: dir * 3.8 };
      }
      if (type === 'chasm') {
        const pit = new THREE.Mesh(new THREE.BoxGeometry(27, 0.3, 3.8), chasmMat);
        pit.position.y = 0.04;
        const edgeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 });
        const rim = new THREE.Mesh(new THREE.BoxGeometry(27, 0.14, 0.32), edgeMat);
        rim.position.set(0, 0.14, 1.85);
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 4.3), woodMat);
        bridge.position.set(bridgeLaneX, 0.18, 0);
        g.add(pit, rim, bridge);
        return {
          mesh: g,
          type,
          halfW: 13.5,
          height: 1.5,
          bridgeCenterX: bridgeLaneX,
          bridgeHalfW: 2.05,
        };
      }
      if (type === 'ramp') {
        const kicker = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.36, 3.4), rampMat);
        kicker.rotation.x = 0.28;
        kicker.position.y = 0.46;
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(2.6, 0.08, 0.5),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        stripe.rotation.x = 0.28;
        stripe.position.set(0, 0.92, -1.2);
        g.add(kicker, stripe);
        return { mesh: g, type, halfW: 1.4, height: 0.95 };
      }
      // Gift Box (+2 Gems!)
      const colorHex = giftWrapColors[Math.floor(Math.random() * giftWrapColors.length)];
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.95, 0.95),
        new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: 0.25,
        })
      );
      box.position.y = 0.78;
      const rib1 = new THREE.Mesh(
        new THREE.BoxGeometry(1.02, 0.2, 1.02),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      rib1.position.y = 0.78;
      g.add(box, rib1);
      return { mesh: g, type: 'gift', halfW: 0.85, height: 1.35 };
    };

    const spawnRow = (zPos: number) => {
      const roll = Math.random();
      if (roll < 0.085) {
        const bridgeX = (Math.random() - 0.5) * 14;
        const chasm = makeObstacle('chasm', bridgeX);
        chasm.mesh.position.set(0, 0, zPos);
        scene.add(chasm.mesh);
        obstacles.push(chasm);
        return;
      }
      const typeRoll = Math.random();
      let type: Obstacle['type'] = 'tree';
      if (typeRoll < 0.16) type = 'gift';
      else if (typeRoll < 0.28) type = 'ramp';
      else if (typeRoll < 0.39) type = 'snowball';
      else if (typeRoll < 0.5) type = 'log';
      else if (typeRoll < 0.65) type = 'snowman';
      else if (typeRoll < 0.78) type = 'rock';

      const ob = makeObstacle(type);
      ob.mesh.position.set((Math.random() - 0.5) * 21.5, 0, zPos);
      scene.add(ob.mesh);
      obstacles.push(ob);
    };

    let sledX = 0;
    let sledY = 0;
    let velY = 0;
    let airSpin = 0;
    let jumpedThisAir = false;
    let speed = 26;
    let dist = 0;
    let giftTotal = 0;
    let trickTotal = 0;
    let reviveTotal = 0;
    let shake = 0;
    let lastReportTime = 0;
    let lastHudUpdate = 0;
    let spawnAccumulator = 0;
    let sprayIdx = 0;

    const resetWorld = (keepProgress: boolean) => {
      for (const ob of obstacles) {
        scene.remove(ob.mesh);
      }
      obstacles.length = 0;
      for (let z = -38; z >= -165; z -= 6.5) {
        spawnRow(z);
      }
      sledX = 0;
      sledY = 0;
      velY = 0;
      airSpin = 0;
      jumpedThisAir = false;
      shake = 0;
      if (!keepProgress) {
        dist = 0;
        giftTotal = 0;
        trickTotal = 0;
        reviveTotal = 0;
        speed = 26;
        statsRef.current = { distance: 0, gifts: 0, tricks: 0, revives: 0 };
        setDistance(0);
        setGifts(0);
        setTricks(0);
        setRevives(0);
        setSpeedKmh(46);
      }
      invulnRef.current = keepProgress ? 2.6 : 0;
      sledGroup.position.set(0, 0, 0);
      sledGroup.rotation.set(0, 0, 0);
    };

    reviveResetRef.current = () => {
      reviveTotal += 1;
      statsRef.current.revives = reviveTotal;
      setRevives(reviveTotal);
      for (const ob of obstacles) {
        if (ob.mesh.position.z > -26 && ob.type !== 'gift') {
          ob.mesh.position.z -= 85;
        }
      }
      sledY = 0;
      velY = 0;
      airSpin = 0;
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
      const h = Math.max(360, Math.min(520, Math.round(w * 0.58)));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let prevTime = performance.now();

    const triggerHitOrShield = () => {
      if (shieldRef.current) {
        shieldRef.current = false;
        setShieldActive(false);
        invulnRef.current = 2.2;
        shake = 0.35;
        soundFx.playShieldBreak();
        return false;
      }
      shake = 0.72;
      soundFx.playCrash();
      setDistance(statsRef.current.distance);
      setPhase('crashed');
      return true;
    };

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      // Ambient snowfall
      const posAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < snowCount; i += 1) {
        let ny = posAttr.getY(i) - dt * 2.8;
        let nz = posAttr.getZ(i) + dt * (phaseRef.current === 'playing' ? speed * 0.85 : 5);
        if (ny < 0.2) ny = 15.5;
        if (nz > 10) nz = -85;
        posAttr.setY(i, ny);
        posAttr.setZ(i, nz);
      }
      posAttr.needsUpdate = true;

      if (phaseRef.current === 'playing') {
        const mult = turboRef.current ? 1.35 : 1;
        speed = Math.min(54, speed + dt * 0.42);
        dist += speed * dt * mult;
        statsRef.current.distance = Math.round(dist);

        if (invulnRef.current > 0) invulnRef.current = Math.max(0, invulnRef.current - dt);
        if (magnetTimerRef.current > 0) {
          magnetTimerRef.current = Math.max(0, magnetTimerRef.current - dt);
        }

        // Scroll track stripes
        for (const mk of stripeMarkers) {
          mk.position.z += speed * dt;
          if (mk.position.z > 12) mk.position.z -= 182;
        }

        const steerInput = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
        sledX = Math.max(-11.4, Math.min(11.4, sledX + steerInput * dt * 17.5));
        sledGroup.rotation.z = THREE.MathUtils.lerp(sledGroup.rotation.z, -steerInput * 0.32, 0.18);

        if (keysRef.current.jump && sledY <= 0.02) {
          velY = 11.4;
          jumpedThisAir = true;
          soundFx.playJump();
        }

        velY -= 25.5 * dt;
        const nextY = sledY + velY * dt;
        if (nextY <= 0 && sledY > 0.3 && jumpedThisAir && airSpin > 2.2) {
          trickTotal += 1;
          statsRef.current.tricks = trickTotal;
          setTricks(trickTotal);
          dist += 50;
          soundFx.playTrickBoost();
        }
        if (nextY <= 0) {
          sledY = 0;
          velY = 0;
          airSpin = 0;
          jumpedThisAir = false;
        } else {
          sledY = nextY;
          if (velY > 0.5 || sledY > 1.2) {
            airSpin += dt * 7.5;
          }
        }

        sledGroup.position.set(sledX, sledY, 0);
        sledGroup.rotation.x =
          sledY > 0.4
            ? THREE.MathUtils.lerp(sledGroup.rotation.x, velY * 0.045, 0.18)
            : THREE.MathUtils.lerp(sledGroup.rotation.x, 0, 0.25);
        sledGroup.visible = invulnRef.current <= 0 || Math.floor(invulnRef.current * 14) % 2 === 0;
        shieldBubble.visible = shieldRef.current;

        // Emit runner snow spray on snow contact
        const spAttr = sprayGeo.getAttribute('position') as THREE.BufferAttribute;
        if (sledY <= 0.08) {
          for (let k = 0; k < 2; k += 1) {
            const pIdx = sprayIdx % sprayCount;
            sprayPos[pIdx * 3] = sledX + (Math.random() - 0.5) * 1.1;
            sprayPos[pIdx * 3 + 1] = 0.22;
            sprayPos[pIdx * 3 + 2] = 1.0 + Math.random() * 0.5;
            sprayVel[pIdx * 3] = (Math.random() - 0.5) * 3.5;
            sprayVel[pIdx * 3 + 1] = 1.5 + Math.random() * 2.4;
            sprayVel[pIdx * 3 + 2] = 6 + Math.random() * 4;
            sprayIdx += 1;
          }
        }
        for (let i = 0; i < sprayCount; i += 1) {
          if (sprayPos[i * 3 + 1] > 0) {
            sprayPos[i * 3] += sprayVel[i * 3] * dt;
            sprayPos[i * 3 + 1] += sprayVel[i * 3 + 1] * dt;
            sprayPos[i * 3 + 2] += sprayVel[i * 3 + 2] * dt;
            sprayVel[i * 3 + 1] -= 8.5 * dt;
          }
        }
        spAttr.needsUpdate = true;

        // Spawn obstacles ahead
        spawnAccumulator += speed * dt;
        if (spawnAccumulator >= 5.6) {
          spawnAccumulator = 0;
          spawnRow(-155);
          if (Math.random() < 0.55) spawnRow(-158);
        }

        // Update obstacles + collisions
        for (let i = obstacles.length - 1; i >= 0; i -= 1) {
          const ob = obstacles[i];
          ob.mesh.position.z += speed * dt;

          if (ob.type === 'gift') {
            ob.mesh.rotation.y += dt * 3.2;
            if (magnetTimerRef.current > 0 && ob.mesh.position.z > -38) {
              ob.mesh.position.x = THREE.MathUtils.lerp(ob.mesh.position.x, sledX, 0.12);
            }
          } else if (ob.type === 'snowball' && ob.rollVx) {
            ob.mesh.position.x += ob.rollVx * dt;
            ob.mesh.rotation.z -= ob.rollVx * dt * 1.1;
            if (ob.mesh.position.x < -11.5 || ob.mesh.position.x > 11.5) ob.rollVx *= -1;
          }

          if (!ob.collected && Math.abs(ob.mesh.position.z) < 1.35) {
            if (ob.type === 'gift' && Math.abs(ob.mesh.position.x - sledX) < 1.35) {
              ob.collected = true;
              scene.remove(ob.mesh);
              obstacles.splice(i, 1);
              giftTotal += 1;
              statsRef.current.gifts = giftTotal;
              setGifts(giftTotal);
              soundFx.playGift();
              continue;
            }

            if (ob.type === 'ramp' && Math.abs(ob.mesh.position.x - sledX) < ob.halfW + 0.45) {
              if (sledY < 0.85) {
                velY = 15.2;
                jumpedThisAir = true;
                soundFx.playTrickBoost();
              }
            } else if (ob.type === 'chasm') {
              const onBridge =
                ob.bridgeCenterX !== undefined &&
                ob.bridgeHalfW !== undefined &&
                Math.abs(sledX - ob.bridgeCenterX) <= ob.bridgeHalfW;
              if (!onBridge && sledY < 0.65 && invulnRef.current <= 0) {
                if (triggerHitOrShield()) break;
              }
            } else if (
              ob.type !== 'gift' &&
              Math.abs(ob.mesh.position.x - sledX) < ob.halfW + 0.42 &&
              sledY < ob.height * 0.68 &&
              invulnRef.current <= 0
            ) {
              if (triggerHitOrShield()) break;
            }
          }

          if (ob.mesh.position.z > 15) {
            scene.remove(ob.mesh);
            obstacles.splice(i, 1);
          }
        }

        if (now - lastHudUpdate > 120) {
          lastHudUpdate = now;
          setDistance(statsRef.current.distance);
          setSpeedKmh(Math.round(speed * 1.9));
          setMagnetSeconds(Math.ceil(magnetTimerRef.current));
        }

        if (now - lastReportTime > 4500) {
          lastReportTime = now;
          onReportLiveDistance(statsRef.current.distance);
        }
      }

      if (shake > 0) shake = Math.max(0, shake - dt * 2.5);
      camera.fov = THREE.MathUtils.lerp(camera.fov, 62 + Math.max(0, (speed - 26) * 0.45), 0.08);
      camera.updateProjectionMatrix();
      camera.position.x =
        THREE.MathUtils.lerp(camera.position.x, sledX * 0.52, 0.12) + (Math.random() - 0.5) * shake;
      camera.position.y = 4.4 + sledY * 0.52 + (Math.random() - 0.5) * shake * 0.6;
      camera.lookAt(sledX * 0.34, 1.0 + sledY * 0.35, -16);

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      skyTex.dispose();
      renderer.dispose();
    };
  }, [equippedSledId, onReportLiveDistance]);

  const handleFinishRun = async () => {
    setSaving(true);
    const totalScore =
      statsRef.current.distance + statsRef.current.gifts * 50 + statsRef.current.tricks * 40;
    const earnedXp = Math.min(
      220,
      Math.round(statsRef.current.distance / 30) + statsRef.current.revives * 15
    );
    const earnedGems = Math.min(60, statsRef.current.gifts * 2);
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
      {/* Top Bar */}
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
            <Gem className="h-3.5 w-3.5" /> {gifts} Gifts ({userGems} 💎)
          </span>
          {tricks > 0 && (
            <span className="rounded-full bg-purple-500/20 px-3 py-1 text-xs font-extrabold text-purple-300">
              {tricks} Air Tricks
            </span>
          )}
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300">
            {speedKmh} km/h
          </span>
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              setMuted(next);
              setSfxMuted(next);
            }}
            className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] p-2 text-xs"
            aria-label="Toggle Sound"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* In-Game Gem Powerups Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface)] p-2.5">
        <span className="text-[11px] font-extrabold text-[var(--milo-text-muted)] uppercase">
          Gem Power-Ups:
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={shieldActive || userGems < 20}
            onClick={() => handleBuyPowerup('shield')}
            className="milo-tactile-btn inline-flex items-center gap-1 rounded-xl border-b-2 border-[#0284C7] bg-[#0EA5E9]/20 px-3 py-1.5 text-xs font-extrabold text-sky-200 disabled:opacity-45"
          >
            <Shield className="h-3.5 w-3.5" />
            {shieldActive ? 'Frost Shield ON ✓' : 'Frost Shield (20 💎)'}
          </button>
          <button
            type="button"
            disabled={magnetSeconds > 0 || userGems < 25}
            onClick={() => handleBuyPowerup('magnet')}
            className="milo-tactile-btn inline-flex items-center gap-1 rounded-xl border-b-2 border-[#B45309] bg-[#F59E0B]/20 px-3 py-1.5 text-xs font-extrabold text-amber-200 disabled:opacity-45"
          >
            <Magnet className="h-3.5 w-3.5" />
            {magnetSeconds > 0 ? `Magnet ${magnetSeconds}s` : 'Gift Magnet (25 💎)'}
          </button>
          <button
            type="button"
            disabled={turboActive || userGems < 15}
            onClick={() => handleBuyPowerup('turbo')}
            className="milo-tactile-btn inline-flex items-center gap-1 rounded-xl border-b-2 border-[#7C3AED] bg-[#8B5CF6]/20 px-3 py-1.5 text-xs font-extrabold text-purple-200 disabled:opacity-45"
          >
            <Rocket className="h-3.5 w-3.5" />
            {turboActive ? 'Turbo Wax 1.35× ✓' : 'Turbo Wax (15 💎)'}
          </button>
        </div>
      </div>

      {hudToast && (
        <div className="rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-center text-xs font-extrabold text-cyan-200">
          {hudToast}
        </div>
      )}

      {/* 3D Canvas Host */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-[#38BDF8]/40 bg-[#071329] shadow-2xl">
        <div ref={containerRef} className="w-full" />

        {phase === 'ready' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/75 p-6 text-center backdrop-blur-sm">
            <div className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-extrabold text-cyan-300">
              ALPINE 3D • {sledMeta?.name || 'Timber Racer'}
            </div>
            <h2 className="mt-2 text-2xl font-extrabold text-white">Snow Rider 3D</h2>
            <p className="mt-1 max-w-md text-xs text-slate-300">
              Carve past pine trees, rolling snowballs, snowmen, and icy ravine chasms! Cross plank
              bridges or launch ramps for mid-air tricks, grab Gifts (+2 💎), and solve 5 math
              problems to revive whenever you wipe out!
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
              {distance} m • {gifts} Gifts • {tricks} Air Tricks • {revives} Math Revives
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

      {/* Controls + Bank Score */}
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
        <div className="milo-card space-y-2 rounded-3xl p-4">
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

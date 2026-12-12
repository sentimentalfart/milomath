let audioCtx: AudioContext | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  const Ctor = window.AudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.12,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, freqStart), t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + duration);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration);
}

export function setSfxMuted(next: boolean) {
  muted = next;
}

export function isSfxMuted(): boolean {
  return muted;
}

export const soundFx = {
  playJump() {
    tone(240, 560, 0.16, 'sine', 0.13);
  },
  playTrickBoost() {
    tone(380, 880, 0.2, 'triangle', 0.14);
    tone(520, 1080, 0.16, 'sine', 0.1, 0.08);
  },
  playGift() {
    tone(587, 880, 0.11, 'triangle', 0.13);
    tone(880, 1175, 0.14, 'sine', 0.12, 0.07);
  },
  playCrash() {
    tone(210, 55, 0.34, 'sawtooth', 0.16);
    tone(140, 48, 0.3, 'square', 0.08, 0.05);
  },
  playShieldBreak() {
    tone(660, 220, 0.24, 'triangle', 0.14);
  },
  playSpellCast(element: 'ice' | 'fire' | 'lightning' | 'astral' | 'shield' = 'fire') {
    if (element === 'ice') {
      tone(920, 440, 0.2, 'sine', 0.12);
      tone(1240, 620, 0.16, 'triangle', 0.09, 0.05);
    } else if (element === 'lightning') {
      tone(820, 180, 0.14, 'sawtooth', 0.13);
      tone(640, 240, 0.12, 'square', 0.09, 0.06);
    } else if (element === 'astral') {
      tone(440, 880, 0.18, 'sine', 0.14);
      tone(660, 1320, 0.22, 'triangle', 0.12, 0.08);
    } else if (element === 'shield') {
      tone(330, 660, 0.22, 'sine', 0.12);
    } else {
      tone(220, 520, 0.2, 'sawtooth', 0.11);
    }
  },
  playHeal() {
    tone(440, 660, 0.14, 'sine', 0.11);
    tone(660, 880, 0.18, 'sine', 0.11, 0.08);
  },
  playChessMove() {
    tone(210, 140, 0.06, 'triangle', 0.12);
  },
  playChessCapture() {
    tone(320, 110, 0.11, 'square', 0.12);
  },
  playCheckmate() {
    tone(523, 523, 0.12, 'triangle', 0.13);
    tone(659, 659, 0.12, 'triangle', 0.13, 0.12);
    tone(784, 1046, 0.28, 'sine', 0.15, 0.24);
  },
  playTowerShot() {
    tone(480, 220, 0.07, 'triangle', 0.06);
  },
  playNitro() {
    tone(260, 760, 0.22, 'sawtooth', 0.1);
  },
  playGemSpend() {
    tone(660, 990, 0.1, 'sine', 0.11);
    tone(990, 1320, 0.14, 'triangle', 0.11, 0.07);
  },
  playGemCollect() {
    tone(740, 1110, 0.08, 'sine', 0.09);
  },
  playWaveStart() {
    tone(330, 520, 0.15, 'triangle', 0.12);
    tone(520, 740, 0.16, 'sine', 0.1, 0.09);
  },
  playSuccess() {
    tone(523, 784, 0.12, 'triangle', 0.13);
    tone(784, 1046, 0.18, 'sine', 0.13, 0.08);
  },
  playError() {
    tone(220, 130, 0.2, 'sawtooth', 0.11);
  },
  playPowerUp() {
    tone(440, 880, 0.14, 'triangle', 0.13);
    tone(660, 1320, 0.2, 'sine', 0.12, 0.07);
  },
  playVictory() {
    tone(523, 659, 0.12, 'triangle', 0.14);
    tone(659, 784, 0.12, 'triangle', 0.14, 0.1);
    tone(784, 1046, 0.25, 'sine', 0.16, 0.2);
  },
  playChatPing() {
    tone(660, 880, 0.09, 'sine', 0.1);
    tone(880, 1175, 0.13, 'sine', 0.1, 0.08);
  },
};

import type { MiloMood } from '../types/models';

const MOOD_IMAGES: Record<MiloMood, string> = {
  HYPED: 'milo_art_coach.png',
  TEACHING: 'milo_art_coach.png',
  CELEBRATING: 'milo_art_happy.png',
  THINKING: 'milo_art_guilt.png',
  PLEADING: 'milo_art_guilt.png',
  FROZEN: 'milo_art_frozen.png',
  SAVAGE: 'milo_art_savage.png',
  TRIP: 'milo_art_trip.png',
};

export const CHARACTER_FRAMES: Record<string, { borderClass: string; badge: string }> = {
  milo_classic: { borderClass: 'border-blue-400/70', badge: '' },
  milo_astronaut: { borderClass: 'border-cyan-400 ring-2 ring-cyan-500/40', badge: '🚀' },
  milo_snow_pro: { borderClass: 'border-sky-300 ring-2 ring-sky-400/40', badge: '⛷️' },
  milo_cyber: { borderClass: 'border-pink-400 ring-2 ring-cyan-400/50', badge: '⚡' },
  milo_wizard: { borderClass: 'border-purple-400 ring-2 ring-amber-400/40', badge: '✨' },
  milo_golden: { borderClass: 'border-amber-400 ring-2 ring-yellow-300/60', badge: '👑' },
};

export function miloImgUrl(mood: MiloMood): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}milo/${MOOD_IMAGES[mood]}`;
}

interface MiloMascotCardProps {
  mood: MiloMood;
  title: string;
  speech: string;
  size?: 'sm' | 'md' | 'lg';
  characterId?: string;
}

export function MiloMascotBubble({
  mood,
  title,
  speech,
  size = 'md',
  characterId = 'milo_classic',
}: MiloMascotCardProps) {
  const dim = size === 'sm' ? 'h-12 w-12' : size === 'lg' ? 'h-20 w-20' : 'h-14 w-14';
  const frame = CHARACTER_FRAMES[characterId] || CHARACTER_FRAMES.milo_classic;

  return (
    <div className="flex items-start gap-3.5">
      <div className="relative shrink-0">
        <img
          src={miloImgUrl(mood)}
          alt={`Milo mascot (${mood.toLowerCase()})`}
          className={`${dim} rounded-2xl border-2 ${frame.borderClass} object-cover shadow-md`}
        />
        {frame.badge && (
          <span className="absolute -right-1.5 -bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-slate-900 bg-slate-950 text-xs shadow">
            {frame.badge}
          </span>
        )}
      </div>
      <div className="relative flex-1 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-left">
        <div className="text-[11px] font-extrabold tracking-wider text-blue-400 uppercase">
          {title}
        </div>
        <p className="mt-1 text-sm leading-relaxed font-medium text-[var(--milo-text)]">{speech}</p>
      </div>
    </div>
  );
}

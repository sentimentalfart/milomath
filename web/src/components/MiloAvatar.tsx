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

function miloImgUrl(mood: MiloMood): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}milo/${MOOD_IMAGES[mood]}`;
}

interface MiloMascotCardProps {
  mood: MiloMood;
  title: string;
  speech: string;
  size?: 'sm' | 'md' | 'lg';
}

export function MiloMascotBubble({ mood, title, speech, size = 'md' }: MiloMascotCardProps) {
  const dim = size === 'sm' ? 'h-12 w-12' : size === 'lg' ? 'h-20 w-20' : 'h-14 w-14';
  return (
    <div className="flex items-start gap-3.5">
      <img
        src={miloImgUrl(mood)}
        alt={`Milo mascot (${mood.toLowerCase()})`}
        className={`${dim} shrink-0 rounded-2xl border-2 border-blue-400/60 object-cover shadow-md`}
      />
      <div className="relative flex-1 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-left">
        <div className="text-[11px] font-extrabold tracking-wider text-blue-400 uppercase">
          {title}
        </div>
        <p className="mt-1 text-sm leading-relaxed font-medium text-[var(--milo-text)]">{speech}</p>
      </div>
    </div>
  );
}

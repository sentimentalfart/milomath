import { ExternalLink, Flame, Image as ImageIcon, Play, Zap } from 'lucide-react';
import { buildWeakSpotLessons } from '../engine/curriculumLoader';
import type { LessonSpec, UnitSpec, UserProgressSnapshot } from '../types/models';

export function PracticePage({
  units,
  progress,
  onOpenLesson,
  onStartUnlimited,
}: {
  units: UnitSpec[];
  progress: UserProgressSnapshot;
  onOpenLesson: (lesson: LessonSpec) => void;
  onStartUnlimited: (unitIdFilter: number | null) => void;
}) {
  const weakLessons = buildWeakSpotLessons(units, progress);

  return (
    <div className="space-y-6">
      <div className="milo-card rounded-3xl p-5 sm:p-6 border-blue-500/40 space-y-4">
        <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-blue-400 uppercase">
          <Zap className="h-4 w-4" />
          Unlimited Rapid-Fire Studio
        </div>
        <h2 className="text-xl font-extrabold">Endlessly Practice Any Topic</h2>
        <p className="text-sm text-[var(--milo-text-secondary)]">
          Keep practicing problems back-to-back with Milo&apos;s scratchpad, Show Me How
          walkthroughs, and instant feedback.
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onStartUnlimited(null)}
            className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#1d4ed8] hover:bg-blue-500"
          >
            <Play className="h-4 w-4 fill-current" />
            Launch Full-Course Rapid-Fire
          </button>
          {units.slice(0, 6).map((u) => {
            const num = u.id > 100 ? u.id % 100 : u.id;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => onStartUnlimited(u.id)}
                className="rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3.5 py-2.5 text-xs font-bold hover:border-blue-400"
              >
                Unit {num} Mix
              </button>
            );
          })}
        </div>
      </div>

      {/* Weak Spots */}
      <div className="milo-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-amber-400 uppercase">
          <Flame className="h-4 w-4" />
          Targeted Focus &amp; IXL Review ({weakLessons.length})
        </div>
        {weakLessons.length === 0 ? (
          <p className="text-sm text-[var(--milo-text-muted)]">
            No weak spots flagged right now! Complete lessons or mini-tests and Milo will
            automatically queue targeted practice here.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {weakLessons.map((lesson) => (
              <div
                key={lesson.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold">{lesson.title}</div>
                  <div className="text-xs text-amber-200/80">{lesson.standardCode}</div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenLesson(lesson)}
                    className="rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-amber-500"
                  >
                    Drill
                  </button>
                  <a
                    href={lesson.ixlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-extrabold text-emerald-300"
                  >
                    IXL <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Saved Drawings Gallery */}
      <div className="milo-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400 uppercase">
          <ImageIcon className="h-4 w-4" />
          Saved Scratchpad Gallery ({progress.savedDrawings.length})
        </div>
        {progress.savedDrawings.length === 0 ? (
          <p className="text-sm text-[var(--milo-text-muted)]">
            Draw work on the Scratchpad during any lesson and tap <strong>Save</strong> to archive
            it here.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {progress.savedDrawings.map((d) => (
              <div
                key={d.id}
                className="rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3 space-y-2"
              >
                <div className="text-xs font-extrabold text-blue-300">{d.lessonTitle}</div>
                <img
                  src={d.dataUrl}
                  alt={d.lessonTitle}
                  className="w-full rounded-xl border border-slate-700"
                />
                {d.calcNotes.length > 0 && (
                  <div className="font-mono-math text-[11px] text-emerald-300">
                    {d.calcNotes.join(' | ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

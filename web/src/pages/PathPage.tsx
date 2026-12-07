import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  ExternalLink,
  Gem,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { MiloMascotBubble } from '../components/MiloAvatar';
import type {
  CourseSpec,
  LessonSpec,
  PaceSummary,
  UnitSpec,
  UserProgressSnapshot,
} from '../types/models';

// Normalized X positions in SVG 0..320 coordinate space -> winding S-curve path
const CURVE_X_CENTERS = [160, 232, 260, 232, 160, 88, 60, 88];
const ROW_STEP_Y = 128;
const TOP_PAD_Y = 66;

type PathTrackEntry =
  | {
      kind: 'lesson';
      lesson: LessonSpec;
      stars: number;
      isStartHere: boolean;
      x: number;
      y: number;
    }
  | {
      kind: 'chest';
      chestId: string;
      unlocked: boolean;
      claimed: boolean;
      x: number;
      y: number;
    };

export function PathPage({
  course,
  units,
  progress,
  pace,
  onStartDailyGoal,
  onStartPlacement,
  onOpenLesson,
  onStartUnitTestOut,
  onStartUnitMiniTest,
  onClaimChest,
}: {
  course: CourseSpec | undefined;
  units: UnitSpec[];
  progress: UserProgressSnapshot;
  pace: PaceSummary;
  onStartDailyGoal: () => void;
  onStartPlacement: () => void;
  onOpenLesson: (lesson: LessonSpec) => void;
  onStartUnitTestOut: (unit: UnitSpec) => void;
  onStartUnitMiniTest: (unit: UnitSpec) => void;
  onClaimChest: (chestId: string, gems: number) => void;
}) {
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [justClaimedChest, setJustClaimedChest] = useState<string | null>(null);

  const scrollToUnit = (id: number) => {
    const el = document.getElementById(`unit-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const firstNextLessonId =
    units
      .filter((u) => !progress.testedOutUnits.includes(u.id))
      .flatMap((u) => u.lessons)
      .find((l) => (progress.completedLessonStars[l.id] || 0) === 0)?.id || null;

  return (
    <div className="space-y-6">
      {/* Stitch Hero Pace & Speech Bubble Card */}
      <div className="milo-card space-y-4 rounded-3xl border-[#38BDF8]/40 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-[#2563EB]/40 bg-[#2563EB]/15 px-3 py-1 text-xs font-extrabold text-[#60A5FA]">
            {course?.title || 'Math Course'} • {pace.completedLessons}/{pace.totalLessons} Lessons
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-extrabold ${
              pace.state === 'AHEAD'
                ? 'bg-[#10B981]/20 text-[#34D399]'
                : pace.state === 'CATCH_UP'
                  ? 'bg-[#F59E0B]/20 text-[#FCD34D]'
                  : 'bg-[#2563EB]/20 text-[#93C5FD]'
            }`}
          >
            {pace.state === 'AHEAD'
              ? 'Ahead of Pace'
              : pace.state === 'CATCH_UP'
                ? 'Catch-Up Boost'
                : 'Right on Pace'}
          </span>
        </div>

        <MiloMascotBubble
          mood={pace.miloMood}
          title={pace.headline}
          speech={pace.detail}
          characterId={progress.equippedCharacterId}
        />

        {pace.autoBreakReason && (
          <div className="rounded-2xl border border-purple-500/40 bg-purple-500/15 px-3.5 py-2 text-xs font-bold text-purple-200">
            {pace.autoBreakReason}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onStartDailyGoal}
            className="milo-tactile-btn inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-5 py-3.5 text-sm font-extrabold text-white hover:brightness-105"
          >
            <Play className="h-4 w-4 fill-current" />
            Start Today&apos;s {pace.todayGoalMinutes}-Min Goal
          </button>
          {!progress.hasCompletedPlacement && (
            <button
              type="button"
              onClick={onStartPlacement}
              className="milo-tactile-btn inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-purple-500/50 border-b-4 border-b-purple-800 bg-purple-500/15 px-4 py-3.5 text-sm font-extrabold text-purple-200 hover:bg-purple-500/25"
            >
              <ShieldCheck className="h-4 w-4" />
              Placement Test
            </button>
          )}
        </div>
      </div>

      {/* Topic Quick-Jump Bar */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {units.map((unit) => {
          const num = unit.id > 100 ? unit.id % 100 : unit.id;
          const mastered =
            progress.testedOutUnits.includes(unit.id) ||
            (unit.lessons.length > 0 &&
              unit.lessons.every((l) => (progress.completedLessonStars[l.id] || 0) > 0));
          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => scrollToUnit(unit.id)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition ${
                mastered
                  ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#34D399]'
                  : 'border-[var(--milo-border)] bg-[var(--milo-surface)] text-[var(--milo-text-secondary)] hover:border-[#38BDF8]'
              }`}
            >
              {num}. {unit.title.split(' ')[0]} {mastered ? '✓' : ''}
            </button>
          );
        })}
      </div>

      {/* True Duolingo-Caliber Winding SVG Road + Chests + Popover Map */}
      <div className="grid items-start gap-6 xl:grid-cols-2">
        {units.map((unit) => {
          const displayNum = unit.id > 100 ? unit.id % 100 : unit.id;
          const isTestedOut = progress.testedOutUnits.includes(unit.id);
          const doneCount = isTestedOut
            ? unit.lessons.length
            : unit.lessons.filter((l) => (progress.completedLessonStars[l.id] || 0) > 0).length;
          const pct = unit.lessons.length ? Math.round((doneCount / unit.lessons.length) * 100) : 0;
          const firstIxl =
            unit.lessons.find((l) => (progress.completedLessonStars[l.id] || 0) === 0)?.ixlUrl ||
            unit.lessons[0]?.ixlUrl;
          const accentColor = `#${(unit.accentHex & 0xffffff).toString(16).padStart(6, '0')}`;

          // Build interleaved lessons + Treasure Chests (every 2 lessons)
          const entries: PathTrackEntry[] = [];
          let rowIdx = 0;
          unit.lessons.forEach((lesson, lIdx) => {
            const stars = isTestedOut ? 3 : progress.completedLessonStars[lesson.id] || 0;
            const isStartHere = lesson.id === firstNextLessonId;
            entries.push({
              kind: 'lesson',
              lesson,
              stars,
              isStartHere,
              x: CURVE_X_CENTERS[rowIdx % CURVE_X_CENTERS.length],
              y: TOP_PAD_Y + rowIdx * ROW_STEP_Y,
            });
            rowIdx += 1;

            if ((lIdx + 1) % 2 === 0 || lIdx === unit.lessons.length - 1) {
              const chestId = `chest_${course?.id || 'course'}_u${unit.id}_${Math.floor(lIdx / 2)}`;
              const priorLessons = unit.lessons.slice(Math.max(0, lIdx - 1), lIdx + 1);
              const unlocked =
                isTestedOut ||
                priorLessons.every((pl) => (progress.completedLessonStars[pl.id] || 0) > 0);
              const claimed = progress.claimedChestIds.includes(chestId);
              entries.push({
                kind: 'chest',
                chestId,
                unlocked,
                claimed,
                x: CURVE_X_CENTERS[rowIdx % CURVE_X_CENTERS.length],
                y: TOP_PAD_Y + rowIdx * ROW_STEP_Y,
              });
              rowIdx += 1;
            }
          });

          const totalHeight = Math.max(220, TOP_PAD_Y + (entries.length - 1) * ROW_STEP_Y + 90);
          const selectedLessonEntry = entries.find(
            (e): e is Extract<PathTrackEntry, { kind: 'lesson' }> =>
              e.kind === 'lesson' &&
              (selectedLessonId === e.lesson.id || (selectedLessonId === null && e.isStartHere))
          );

          return (
            <section key={unit.id} id={`unit-${unit.id}`} className="space-y-4 scroll-mt-24">
              {/* Glossy Unit Header Banner */}
              <div
                style={{ backgroundColor: accentColor }}
                className="rounded-3xl border-b-4 border-black/35 p-4 text-white shadow-lg sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold tracking-wider uppercase opacity-95">
                    UNIT {displayNum} • {unit.standardCodes} • {pct}% MASTERED
                  </span>
                  <div className="flex items-center gap-2">
                    {unit.testOutQuestions.length > 0 && !isTestedOut && (
                      <button
                        type="button"
                        onClick={() => onStartUnitTestOut(unit)}
                        className="rounded-xl border border-white/50 bg-black/25 px-3 py-1 text-xs font-extrabold hover:bg-black/40"
                      >
                        Test Out (80%+)
                      </button>
                    )}
                    {unit.miniTestQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onStartUnitMiniTest(unit)}
                        className="rounded-xl border border-white/50 bg-black/25 px-3 py-1 text-xs font-extrabold hover:bg-black/40"
                      >
                        Mini Test
                      </button>
                    )}
                    {firstIxl && (
                      <a
                        href={firstIxl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-white/50 bg-black/25 px-3 py-1 text-xs font-extrabold hover:bg-black/40"
                      >
                        IXL <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
                <h2 className="mt-1.5 text-lg font-extrabold sm:text-xl">{unit.title}</h2>
                <p className="text-xs opacity-90">{unit.subtitle}</p>
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-black/25">
                  <div
                    className="h-full rounded-full bg-white/90 transition-all duration-500"
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
              </div>

              {/* Winding S-Curve Map Canvas */}
              <div className="milo-card relative overflow-hidden rounded-3xl px-3 py-4">
                <div
                  className="relative mx-auto w-full max-w-[340px]"
                  style={{ height: totalHeight }}
                >
                  {/* SVG Bezier Road Behind Nodes */}
                  <svg
                    viewBox={`0 0 320 ${totalHeight}`}
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    preserveAspectRatio="none"
                  >
                    {entries.slice(0, -1).map((curr, idx) => {
                      const next = entries[idx + 1];
                      const midY = (curr.y + next.y) / 2;
                      const d = `M ${curr.x} ${curr.y} C ${curr.x} ${midY}, ${next.x} ${midY}, ${next.x} ${next.y}`;
                      const completedSegment =
                        curr.kind === 'lesson' ? curr.stars > 0 : curr.claimed || curr.unlocked;
                      return (
                        <g key={`seg_${idx}`}>
                          <path
                            d={d}
                            fill="none"
                            stroke="rgba(15, 23, 42, 0.55)"
                            strokeWidth="16"
                            strokeLinecap="round"
                          />
                          <path
                            d={d}
                            fill="none"
                            stroke={completedSegment ? '#10B981' : '#334155'}
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={completedSegment ? undefined : '10 10'}
                          />
                        </g>
                      );
                    })}
                  </svg>

                  {/* Interactive Sculpted 3D Nodes & Treasure Chests */}
                  {entries.map((entry) => {
                    const leftPct = `${(entry.x / 320) * 100}%`;

                    if (entry.kind === 'chest') {
                      const isOpen = entry.claimed;
                      const isReady = entry.unlocked && !entry.claimed;
                      return (
                        <div
                          key={entry.chestId}
                          style={{ left: leftPct, top: entry.y }}
                          className="absolute -translate-x-1/2 -translate-y-1/2"
                        >
                          <button
                            type="button"
                            disabled={!isReady}
                            onClick={() => {
                              onClaimChest(entry.chestId, 25);
                              setJustClaimedChest(entry.chestId);
                            }}
                            className={`milo-tactile-btn flex h-16 w-16 flex-col items-center justify-center rounded-2xl border-2 border-b-[6px] shadow-xl transition ${
                              isOpen
                                ? 'border-emerald-700 bg-emerald-500/20 text-emerald-300'
                                : isReady
                                  ? 'animate-bounce border-amber-700 bg-amber-400 text-slate-950 ring-4 ring-amber-300/40'
                                  : 'border-slate-800 bg-[var(--milo-surface-elevated)] text-slate-500 opacity-75'
                            }`}
                            title={
                              isOpen
                                ? 'Chest Claimed (+25 Gems)'
                                : isReady
                                  ? 'Tap to claim +25 Gems!'
                                  : 'Complete lessons above to unlock chest'
                            }
                          >
                            {isOpen ? (
                              <Sparkles className="h-6 w-6" />
                            ) : isReady ? (
                              <Gem className="h-6 w-6" />
                            ) : (
                              <Lock className="h-5 w-5" />
                            )}
                            <span className="mt-0.5 text-[9px] font-extrabold">
                              {isOpen ? 'OPEN' : isReady ? '+25 💎' : 'CHEST'}
                            </span>
                          </button>
                        </div>
                      );
                    }

                    const { lesson, stars, isStartHere } = entry;
                    const isSelected = selectedLessonId === lesson.id;
                    const nodeStyle =
                      stars >= 3
                        ? 'bg-[#F59E0B] border-[#B45309] text-slate-950 shadow-amber-500/20'
                        : stars > 0
                          ? 'bg-[#10B981] border-[#047857] text-white shadow-emerald-500/20'
                          : isStartHere
                            ? 'bg-[#2563EB] border-[#1D4ED8] text-white ring-4 ring-[#38BDF8]/45 shadow-blue-500/30'
                            : 'bg-[var(--milo-surface-elevated)] border-slate-900 text-[var(--milo-text-secondary)]';

                    return (
                      <div
                        key={lesson.id}
                        style={{ left: leftPct, top: entry.y }}
                        className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                      >
                        {isStartHere && (
                          <div className="mb-1.5 animate-bounce rounded-xl border-2 border-[#38BDF8] bg-[var(--milo-surface)] px-3 py-0.5 text-[11px] font-extrabold text-[#38BDF8] shadow-lg">
                            START
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedLessonId((curr) => (curr === lesson.id ? null : lesson.id))
                          }
                          aria-label={lesson.title}
                          className={`milo-tactile-btn flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-b-[6px] shadow-xl ${nodeStyle} ${
                            isSelected ? 'scale-105 ring-4 ring-white/40' : ''
                          }`}
                        >
                          {stars >= 3 ? (
                            <Crown className="h-7 w-7 fill-current" />
                          ) : stars > 0 ? (
                            <CheckCircle2 className="h-7 w-7" />
                          ) : (
                            <Award className="h-7 w-7" />
                          )}
                          <span className="mt-0.5 text-[10px] font-extrabold">
                            {lesson.orderIndex}.{displayNum}
                          </span>
                        </button>
                        <div className="mt-1 flex gap-0.5">
                          {[1, 2, 3].map((pip) => (
                            <Star
                              key={pip}
                              className={`h-3 w-3 ${
                                pip <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {justClaimedChest &&
                  entries.some((e) => e.kind === 'chest' && e.chestId === justClaimedChest) && (
                    <div className="mt-2 rounded-2xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-center text-xs font-extrabold text-cyan-200">
                      Treasure Chest opened! +25 Gems added to your vault.
                    </div>
                  )}

                {/* Expanded Popover Lesson Card */}
                {selectedLessonEntry && (
                  <div className="mt-3 rounded-2xl border-2 border-[#38BDF8]/50 bg-[var(--milo-surface-elevated)] p-4 shadow-lg">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-[#38BDF8]">
                        {selectedLessonEntry.lesson.standardCode} • ~
                        {selectedLessonEntry.lesson.estimatedMinutes} MIN • +30 XP / +30 💎
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= selectedLessonEntry.stars
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <h3 className="mt-1 text-base font-extrabold">
                      {selectedLessonEntry.lesson.title}
                    </h3>
                    <p className="text-xs text-[var(--milo-text-secondary)]">
                      {selectedLessonEntry.lesson.subtitle}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenLesson(selectedLessonEntry.lesson)}
                        className="milo-tactile-btn inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-3 text-xs font-extrabold text-white hover:brightness-110"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        {selectedLessonEntry.stars > 0 ? 'Practice Again' : 'Start Lesson'}
                      </button>
                      <a
                        href={selectedLessonEntry.lesson.ixlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-2xl border border-[#10B981]/50 bg-[#10B981]/15 px-3.5 py-3 text-xs font-extrabold text-[#34D399]"
                      >
                        Open IXL <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

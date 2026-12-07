import { useState } from 'react';
import { Award, CheckCircle2, Crown, ExternalLink, Play, ShieldCheck, Star } from 'lucide-react';
import { MiloMascotBubble } from '../components/MiloAvatar';
import type {
  CourseSpec,
  LessonSpec,
  PaceSummary,
  UnitSpec,
  UserProgressSnapshot,
} from '../types/models';

const CURVE_OFFSETS = [
  'translate-x-0',
  'translate-x-10',
  'translate-x-16',
  'translate-x-10',
  'translate-x-0',
  '-translate-x-10',
  '-translate-x-16',
  '-translate-x-10',
];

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
}) {
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  const scrollToUnit = (id: number) => {
    const el = document.getElementById(`unit-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Pick next incomplete lesson for bouncing "START" Duolingo marker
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

        <MiloMascotBubble mood={pace.miloMood} title={pace.headline} speech={pace.detail} />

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

      {/* Duolingo Winding S-Curve Unit Sections */}
      <div className="space-y-8">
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

          return (
            <section key={unit.id} id={`unit-${unit.id}`} className="space-y-5 scroll-mt-24">
              {/* Chunky Tactile Unit Banner */}
              <div
                style={{ backgroundColor: accentColor }}
                className="rounded-3xl border-b-4 border-black/30 p-4 sm:p-5 text-white shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold tracking-wider uppercase opacity-95">
                    UNIT {displayNum} • {unit.standardCodes} • {pct}%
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
              </div>

              {/* Winding S-Curve Node Track */}
              <div className="flex flex-col items-center space-y-5 py-2">
                {unit.lessons.map((lesson, idx) => {
                  const stars = isTestedOut ? 3 : progress.completedLessonStars[lesson.id] || 0;
                  const isStartHere = lesson.id === firstNextLessonId;
                  const isExpanded =
                    selectedLessonId === lesson.id || (selectedLessonId === null && isStartHere);
                  const offsetClass = CURVE_OFFSETS[idx % CURVE_OFFSETS.length];

                  const nodeColor =
                    stars >= 3
                      ? 'bg-[#F59E0B] border-[#B45309] text-white'
                      : stars > 0
                        ? 'bg-[#10B981] border-[#047857] text-white'
                        : isStartHere
                          ? 'bg-[#2563EB] border-[#1D4ED8] text-white ring-4 ring-[#38BDF8]/40'
                          : 'bg-[var(--milo-surface-elevated)] border-slate-900 text-[var(--milo-text-secondary)]';

                  return (
                    <div key={lesson.id} className="flex w-full flex-col items-center">
                      <div
                        className={`relative flex flex-col items-center transition-transform ${offsetClass}`}
                      >
                        {isStartHere && (
                          <div className="mb-1.5 animate-bounce rounded-xl border border-[#38BDF8] bg-[var(--milo-surface)] px-3 py-1 text-[11px] font-extrabold text-[#38BDF8] shadow-md">
                            START
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedLessonId((curr) => (curr === lesson.id ? null : lesson.id))
                          }
                          aria-label={lesson.title}
                          className={`milo-tactile-btn flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-b-[6px] shadow-xl ${nodeColor}`}
                        >
                          {stars >= 3 ? (
                            <Crown className="h-7 w-7 fill-current" />
                          ) : stars > 0 ? (
                            <CheckCircle2 className="h-7 w-7" />
                          ) : (
                            <Award className="h-7 w-7" />
                          )}
                          <span className="mt-0.5 text-[10px] font-extrabold">
                            {lesson.orderIndex}.{unit.id > 100 ? unit.id % 100 : unit.id}
                          </span>
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="milo-card mt-3 w-full max-w-md space-y-3 rounded-2xl border-[#38BDF8]/50 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold text-[#38BDF8]">
                              {lesson.standardCode} • {lesson.estimatedMinutes}m
                              {!lesson.allowCalculator && ' • No-Calc'}
                            </span>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`h-3.5 w-3.5 ${
                                    stars >= s ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-slate-600'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <div>
                            <h3 className="text-base font-extrabold">{lesson.title}</h3>
                            <p className="text-xs text-[var(--milo-text-muted)]">
                              {lesson.subtitle}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenLesson(lesson)}
                              className="milo-tactile-btn flex-1 rounded-xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2.5 text-xs font-extrabold text-white"
                            >
                              {stars > 0 ? 'Practice Again' : 'Start Lesson'}
                            </button>
                            <a
                              href={lesson.ixlUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2.5 text-xs font-bold text-[#34D399]"
                            >
                              IXL <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

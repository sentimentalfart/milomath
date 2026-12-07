import { Award, CheckCircle2, ExternalLink, Play, ShieldCheck, Star } from 'lucide-react';
import { MiloMascotBubble } from '../components/MiloAvatar';
import type {
  CourseSpec,
  LessonSpec,
  PaceSummary,
  UnitSpec,
  UserProgressSnapshot,
} from '../types/models';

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
  const scrollToUnit = (id: number) => {
    const el = document.getElementById(`unit-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6">
      {/* Hero Pace & Finish Prediction Card */}
      <div className="milo-card rounded-3xl p-5 sm:p-6 space-y-4 border-blue-500/40">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-blue-500/40 bg-blue-500/15 px-3 py-1 text-xs font-extrabold text-blue-300">
            {course?.title || 'Math Course'} • {pace.completedLessons}/{pace.totalLessons} Lessons
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-extrabold ${
              pace.state === 'AHEAD'
                ? 'bg-emerald-500/20 text-emerald-300'
                : pace.state === 'CATCH_UP'
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-blue-500/20 text-blue-300'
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
            className="milo-tactile-btn flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#047857] hover:bg-emerald-500"
          >
            <Play className="h-4 w-4 fill-current" />
            Start Today&apos;s {pace.todayGoalMinutes}-Min Goal
          </button>
          {!progress.hasCompletedPlacement && (
            <button
              type="button"
              onClick={onStartPlacement}
              className="milo-tactile-btn inline-flex items-center justify-center gap-2 rounded-2xl border border-purple-500/50 bg-purple-500/15 px-4 py-3.5 text-sm font-extrabold text-purple-200 hover:bg-purple-500/25"
            >
              <ShieldCheck className="h-4 w-4" />
              Quick Placement Check
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Topic Quick-Jump Bar */}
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
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                  : 'border-[var(--milo-border)] bg-[var(--milo-surface)] text-[var(--milo-text-secondary)] hover:border-blue-400'
              }`}
            >
              {num}. {unit.title.split(' ')[0]} {mastered ? '✓' : ''}
            </button>
          );
        })}
      </div>

      {/* Units & Winding Nodes */}
      <div className="space-y-6">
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
            <section key={unit.id} id={`unit-${unit.id}`} className="space-y-3 scroll-mt-24">
              {/* Unit Header Banner */}
              <div
                style={{ backgroundColor: accentColor }}
                className="rounded-3xl p-4 sm:p-5 text-white shadow-lg"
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
                        className="rounded-full border border-white/50 bg-black/25 px-3 py-1 text-xs font-extrabold hover:bg-black/40"
                      >
                        Test Out (80%+)
                      </button>
                    )}
                    {unit.miniTestQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onStartUnitMiniTest(unit)}
                        className="rounded-full border border-white/50 bg-black/25 px-3 py-1 text-xs font-extrabold hover:bg-black/40"
                      >
                        Mini Test
                      </button>
                    )}
                    {firstIxl && (
                      <a
                        href={firstIxl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-white/50 bg-black/25 px-3 py-1 text-xs font-extrabold hover:bg-black/40"
                      >
                        IXL <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
                <h2 className="mt-1.5 text-lg font-extrabold sm:text-xl">{unit.title}</h2>
                <p className="text-xs opacity-90">{unit.subtitle}</p>
              </div>

              {/* Lesson Cards Grid */}
              <div className="grid gap-3 sm:grid-cols-2">
                {unit.lessons.map((lesson) => {
                  const stars = isTestedOut ? 3 : progress.completedLessonStars[lesson.id] || 0;
                  const isFocus = progress.focusLessonIds.includes(lesson.id);

                  return (
                    <div
                      key={lesson.id}
                      className={`milo-card flex flex-col justify-between rounded-2xl p-4 transition hover:border-blue-400/60 ${
                        isFocus && stars === 0 ? 'border-amber-500/60' : ''
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-blue-400">
                            {lesson.standardCode} • {lesson.estimatedMinutes}m
                            {!lesson.allowCalculator && ' • No-Calc'}
                          </span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`h-3.5 w-3.5 ${
                                  stars >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <h3 className="mt-1 text-sm font-extrabold">{lesson.title}</h3>
                        <p className="mt-0.5 text-xs text-[var(--milo-text-muted)]">
                          {lesson.subtitle}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenLesson(lesson)}
                          className={`milo-tactile-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold text-white ${
                            stars > 0
                              ? 'bg-emerald-600 shadow-[0_3px_0_#047857] hover:bg-emerald-500'
                              : 'bg-blue-600 shadow-[0_3px_0_#1d4ed8] hover:bg-blue-500'
                          }`}
                        >
                          {stars > 0 ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" /> Practice Again
                            </>
                          ) : (
                            <>
                              <Award className="h-3.5 w-3.5" /> Start Lesson
                            </>
                          )}
                        </button>
                        <a
                          href={lesson.ixlUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={lesson.ixlSkillName}
                          className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-2.5 py-2 text-xs font-bold text-emerald-300 hover:border-emerald-400"
                        >
                          IXL
                        </a>
                      </div>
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

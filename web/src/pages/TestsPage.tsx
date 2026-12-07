import { CheckCircle2, ClipboardCheck, GraduationCap, ShieldAlert } from 'lucide-react';
import type { CourseSpec, UnitSpec, UserProgressSnapshot } from '../types/models';

export function TestsPage({
  course,
  units,
  progress,
  onStartPlacement,
  onStartWeeklyCumulative,
  onStartFinalExam,
  onStartUnitMiniTest,
  onStartUnitTestOut,
}: {
  course: CourseSpec | undefined;
  units: UnitSpec[];
  progress: UserProgressSnapshot;
  onStartPlacement: () => void;
  onStartWeeklyCumulative: () => void;
  onStartFinalExam: () => void;
  onStartUnitMiniTest: (unit: UnitSpec) => void;
  onStartUnitTestOut: (unit: UnitSpec) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="milo-card rounded-3xl p-5 border-purple-500/40 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-purple-300 uppercase">
            <GraduationCap className="h-4 w-4" />
            {course?.examLabel || 'Cumulative Exam'}
          </div>
          <h3 className="text-lg font-extrabold">Full Course Readiness Check</h3>
          <p className="text-xs text-[var(--milo-text-secondary)]">
            {progress.bestMilestonesPercent !== null
              ? `Best score so far: ${progress.bestMilestonesPercent}%. Keep drilling weak areas to reach 100%!`
              : 'Graded full-course simulation with no hints shown during questions.'}
          </p>
          <button
            type="button"
            onClick={onStartFinalExam}
            className="milo-tactile-btn w-full rounded-2xl bg-purple-600 px-4 py-3 text-xs font-extrabold text-white shadow-[0_4px_0_#6d28d9] hover:bg-purple-500"
          >
            Start {course?.shortTitle || 'Course'} Exam
          </button>
        </div>

        <div className="milo-card rounded-3xl p-5 border-blue-500/40 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-blue-300 uppercase">
            <ClipboardCheck className="h-4 w-4" />
            Cumulative &amp; Diagnostic
          </div>
          <h3 className="text-lg font-extrabold">Weekly Cumulative Review</h3>
          <p className="text-xs text-[var(--milo-text-secondary)]">
            Mixes everything you have studied so far across completed units so skills stay fresh.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onStartWeeklyCumulative}
              className="milo-tactile-btn flex-1 rounded-2xl bg-blue-600 px-4 py-3 text-xs font-extrabold text-white shadow-[0_4px_0_#1d4ed8] hover:bg-blue-500"
            >
              Cumulative Quiz
            </button>
            <button
              type="button"
              onClick={onStartPlacement}
              className="rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3.5 py-3 text-xs font-bold hover:border-purple-400"
            >
              Placement
            </button>
          </div>
        </div>
      </div>

      {/* Unit Tests */}
      <div className="milo-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--milo-text-muted)] uppercase">
          <ShieldAlert className="h-4 w-4" />
          Unit Mini-Tests &amp; Fast Test-Outs
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {units.map((unit) => {
            const num = unit.id > 100 ? unit.id % 100 : unit.id;
            const testedOut = progress.testedOutUnits.includes(unit.id);
            const acc = progress.unitAccuracy[unit.id];
            return (
              <div
                key={unit.id}
                className="rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold">
                    Unit {num}: {unit.title}
                  </span>
                  {testedOut && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                </div>
                {acc !== undefined && (
                  <div className="text-xs text-blue-300 font-bold">
                    Last accuracy: {Math.round(acc * 100)}%
                  </div>
                )}
                <div className="flex gap-2">
                  {unit.miniTestQuestions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onStartUnitMiniTest(unit)}
                      className="flex-1 rounded-xl bg-blue-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-blue-500"
                    >
                      Mini-Test
                    </button>
                  )}
                  {unit.testOutQuestions.length > 0 && !testedOut && (
                    <button
                      type="button"
                      onClick={() => onStartUnitTestOut(unit)}
                      className="rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-emerald-300"
                    >
                      Test Out
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

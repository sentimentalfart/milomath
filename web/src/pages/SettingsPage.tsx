import { CheckCircle2, Cookie, FlaskConical, KeyRound, Moon, School, Sun } from 'lucide-react';
import type { CourseSpec, PaceSummary, SchoolProfile, UserProgressSnapshot } from '../types/models';

export function SettingsPage({
  progress,
  course,
  school,
  pace,
  cookieChunks,
  isDemoMode,
  onSetDemoMode,
  onOpenCourseSchoolPicker,
  onOpenRestoreModal,
  onToggleAutoBreak,
  onSetThemePref,
  onUpdateExamDate,
  onRetakePlacement,
}: {
  progress: UserProgressSnapshot;
  course: CourseSpec | undefined;
  school: SchoolProfile | undefined;
  pace: PaceSummary;
  cookieChunks: number;
  isDemoMode: boolean;
  onSetDemoMode: (enabled: boolean) => void;
  onOpenCourseSchoolPicker: () => void;
  onOpenRestoreModal: () => void;
  onToggleAutoBreak: (enabled: boolean) => void;
  onSetThemePref: (pref: boolean | null) => void;
  onUpdateExamDate: (isoDate: string) => void;
  onRetakePlacement: () => void;
}) {
  const examDateValue = new Date(progress.examEpochDay * 86_400_000).toISOString().slice(0, 10);

  return (
    <div className="space-y-5">
      {/* 1. Cookie Vault + Cross-Device Restore Code */}
      <div className="milo-card rounded-3xl p-5 border-emerald-500/40 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-300">
            <Cookie className="h-5 w-5" />
            Cookie Vault Auto-Save Active ✓
          </div>
          <span className="font-mono-math rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-0.5 text-xs font-extrabold text-emerald-300">
            Rev #{progress.saveRevision} • {cookieChunks} cookie{cookieChunks === 1 ? '' : 's'}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
          All progress, stars, streaks, gems, and settings save automatically into chunked browser
          cookies (plus a local mirror) with zero accidental delete buttons. Moving to a new browser
          or device? Use a quick Restore Code:
        </p>
        <button
          type="button"
          onClick={onOpenRestoreModal}
          className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#047857] hover:bg-emerald-500"
        >
          <KeyRound className="h-4 w-4" />
          Open Cross-Device Restore Code &amp; Sync
        </button>
      </div>

      {/* 2. Demo Mode */}
      <div
        className={`milo-card rounded-3xl p-5 space-y-2 ${
          isDemoMode ? 'border-amber-400 bg-amber-500/10' : 'border-purple-500/40'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-amber-400" />
            <div>
              <div className="text-sm font-extrabold">Demo Mode</div>
              <div className="text-xs text-[var(--milo-text-muted)]">
                Let friends test the app with zero saves to your real cookies
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={isDemoMode}
            onChange={(e) => onSetDemoMode(e.target.checked)}
            className="h-5 w-5 accent-amber-500 cursor-pointer"
          />
        </div>
      </div>

      {/* 3. Course & Local School */}
      <div className="milo-card rounded-3xl p-5 border-blue-500/40 space-y-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-blue-400 uppercase">
          <School className="h-4 w-4" />
          Math Course &amp; Local School
        </div>
        <div className="text-base font-extrabold">{course?.title || progress.activeCourseId}</div>
        <div className="text-xs text-[var(--milo-text-secondary)]">
          {school?.name} • {school?.district}
        </div>
        <div className="text-xs font-bold text-blue-300">
          Velocity: {pace.lessonsPerDayVelocity.toFixed(1)} lessons/day • Est.{' '}
          {pace.predictedDaysToFinish} days remaining
        </div>
        <button
          type="button"
          onClick={onOpenCourseSchoolPicker}
          className="milo-tactile-btn w-full rounded-2xl bg-blue-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#1d4ed8] hover:bg-blue-500"
        >
          Switch Math Course (17 Courses) or Local School
        </button>

        <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-[var(--milo-border)] pt-3">
          <div>
            <div className="text-xs font-extrabold">Auto School-Break Travel Mode</div>
            <div className="text-[11px] text-[var(--milo-text-muted)]">
              {pace.autoBreakReason ||
                'Automatically shields your streak on multi-day school breaks.'}
            </div>
          </div>
          <input
            type="checkbox"
            checked={progress.autoSchoolBreakTravelEnabled}
            onChange={(e) => onToggleAutoBreak(e.target.checked)}
            className="h-4 w-4 accent-purple-500"
          />
        </label>
      </div>

      {/* 4. Theme & Exam Target */}
      <div className="milo-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[var(--milo-text-muted)]">
            {progress.darkThemePref === false ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-blue-400" />
            )}
            Appearance Theme
          </div>
          <div className="flex gap-2">
            {[
              { label: 'Dark', val: true },
              { label: 'Light', val: false },
              { label: 'System', val: null },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => onSetThemePref(opt.val)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
                  progress.darkThemePref === opt.val
                    ? 'border-blue-500 bg-blue-600 text-white'
                    : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--milo-border)] pt-3">
          <div>
            <div className="text-xs font-extrabold">Target Exam Date</div>
            <div className="text-[11px] text-[var(--milo-text-muted)]">
              {course?.examLabel || school?.defaultExamName}
            </div>
          </div>
          <input
            type="date"
            value={examDateValue}
            onChange={(e) => e.target.value && onUpdateExamDate(e.target.value)}
            className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1.5 text-xs font-bold"
          />
        </div>

        <div className="border-t border-[var(--milo-border)] pt-3">
          <button
            type="button"
            onClick={onRetakePlacement}
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/40 bg-purple-500/15 px-3.5 py-2 text-xs font-extrabold text-purple-200 hover:bg-purple-500/25"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Retake Placement Diagnostic
          </button>
        </div>
      </div>
    </div>
  );
}

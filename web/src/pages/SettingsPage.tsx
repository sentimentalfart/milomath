import { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  FlaskConical,
  LogOut,
  Moon,
  School,
  Sun,
  UserCheck,
} from 'lucide-react';
import type { CourseSpec, PaceSummary, SchoolProfile, UserProgressSnapshot } from '../types/models';

const GRADE_CHOICES = [
  'Kindergarten',
  '1st–2nd Grade',
  '3rd–4th Grade',
  '5th Grade',
  '6th Grade',
  '7th Grade',
  '8th Grade',
  '9th–12th High School',
  'College / Pure Math',
];

export function SettingsPage({
  progress,
  course,
  school,
  pace,
  isDemoMode,
  isSignedIn,
  onSetDemoMode,
  onSignOut,
  onUpdateProfile,
  onOpenCourseSchoolPicker,
  onToggleAutoBreak,
  onSetThemePref,
  onUpdateExamDate,
  onRetakePlacement,
}: {
  progress: UserProgressSnapshot;
  course: CourseSpec | undefined;
  school: SchoolProfile | undefined;
  pace: PaceSummary;
  isDemoMode: boolean;
  isSignedIn: boolean;
  onSetDemoMode: (enabled: boolean) => void;
  onSignOut: () => void;
  onUpdateProfile: (displayName: string, gradeLevelLabel: string, dailyGoalMinutes: number) => void;
  onOpenCourseSchoolPicker: () => void;
  onToggleAutoBreak: (enabled: boolean) => void;
  onSetThemePref: (pref: boolean | null) => void;
  onUpdateExamDate: (isoDate: string) => void;
  onRetakePlacement: () => void;
}) {
  const [nameInput, setNameInput] = useState(progress.displayName || 'Milo Scholar');
  const [gradeInput, setGradeInput] = useState(progress.gradeLevelLabel || '7th Grade');
  const [goalInput, setGoalInput] = useState(progress.dailyGoalMinutes || 10);
  const [savedFlag, setSavedFlag] = useState(false);

  const examDateValue = new Date(progress.examEpochDay * 86_400_000).toISOString().slice(0, 10);

  return (
    <div className="space-y-5">
      {/* 1. Account & Cloud Sync Card */}
      <div className="milo-card space-y-4 rounded-3xl border-[#10B981]/40 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#34D399]">
            <Cloud className="h-5 w-5" />
            {isSignedIn ? 'Cloud Account Synced ✓' : 'Guest Session (Unsaved)'}
          </div>
          {progress.accountUsername && (
            <span className="font-mono-math rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-3 py-0.5 text-xs font-extrabold text-[#34D399]">
              @{progress.accountUsername} • Rev #{progress.saveRevision}
            </span>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-[var(--milo-text-muted)]">
              Display Name
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-[var(--milo-text-muted)]">
              Grade Level
            </label>
            <select
              value={gradeInput}
              onChange={(e) => setGradeInput(e.target.value)}
              className="w-full rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
            >
              {GRADE_CHOICES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-[var(--milo-text-muted)]">
              Daily Goal (min)
            </label>
            <select
              value={goalInput}
              onChange={(e) => setGoalInput(Number(e.target.value))}
              className="w-full rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
            >
              {[5, 10, 15, 20, 30].map((m) => (
                <option key={m} value={m}>
                  {m} minutes
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onUpdateProfile(nameInput.trim() || 'Milo Scholar', gradeInput, goalInput);
              setSavedFlag(true);
              setTimeout(() => setSavedFlag(false), 2000);
            }}
            className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2 text-xs font-extrabold text-white"
          >
            <UserCheck className="h-3.5 w-3.5" />
            {savedFlag ? 'Profile Saved!' : 'Save Profile'}
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-2 text-xs font-bold text-[var(--milo-text-secondary)] hover:border-amber-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            {isSignedIn ? 'Sign Out / Switch Account' : 'Open Sign In Screen'}
          </button>
        </div>
      </div>

      {/* 2. Demo Mode */}
      <div
        className={`milo-card space-y-2 rounded-3xl p-5 ${
          isDemoMode ? 'border-amber-400 bg-amber-500/10' : 'border-purple-500/40'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-amber-400" />
            <div>
              <div className="text-sm font-extrabold">Demo Mode</div>
              <div className="text-xs text-[var(--milo-text-muted)]">
                Let friends try MiloMath with zero cloud or local saves
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={isDemoMode}
            onChange={(e) => onSetDemoMode(e.target.checked)}
            className="h-5 w-5 cursor-pointer accent-amber-500"
          />
        </div>
      </div>

      {/* 3. Course & Local School */}
      <div className="milo-card space-y-3 rounded-3xl border-[#2563EB]/40 p-5">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#60A5FA] uppercase">
          <School className="h-4 w-4" />
          Math Course &amp; Local School
        </div>
        <div className="text-base font-extrabold">{course?.title || progress.activeCourseId}</div>
        <div className="text-xs text-[var(--milo-text-secondary)]">
          {school?.name} • {school?.district}
        </div>
        <div className="text-xs font-bold text-[#93C5FD]">
          Velocity: {pace.lessonsPerDayVelocity.toFixed(1)} lessons/day • Est.{' '}
          {pace.predictedDaysToFinish} days remaining
        </div>
        <button
          type="button"
          onClick={onOpenCourseSchoolPicker}
          className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white"
        >
          Switch Math Course (19 Courses) or Local School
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
      <div className="milo-card space-y-4 rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--milo-text-muted)] uppercase">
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
                    ? 'border-[#2563EB] bg-[#2563EB] text-white'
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

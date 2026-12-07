import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  Luggage,
  School,
  Shield,
  Snowflake,
  Upload,
  X,
} from 'lucide-react';
import { generateRestoreCode, parseRestoreCode, type RestoreParseResult } from '../engine/storage';
import type {
  CourseSpec,
  GradeBand,
  PaceSummary,
  SchoolProfile,
  UserProgressSnapshot,
} from '../types/models';

const GRADE_BANDS: { band: GradeBand; label: string }[] = [
  { band: 'ELEMENTARY', label: 'Elementary (K–5)' },
  { band: 'MIDDLE', label: 'Middle School (6–8)' },
  { band: 'HIGH_SCHOOL', label: 'High School (9–12 & Wheeler Magnet)' },
  { band: 'COLLEGE_MATHEMATICIAN', label: 'College & Pure Mathematician' },
];

export function CourseSchoolModal({
  courses,
  schools,
  activeCourseId,
  selectedSchoolId,
  onSelectCourse,
  onSelectSchool,
  onClose,
}: {
  courses: CourseSpec[];
  schools: SchoolProfile[];
  activeCourseId: string;
  selectedSchoolId: string;
  onSelectCourse: (courseId: string) => void;
  onSelectSchool: (schoolId: string, applyRecommendedCourse: boolean) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'courses' | 'schools'>('courses');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[88vh] w-full max-w-2xl overflow-hidden rounded-3xl border border-[var(--milo-border)] bg-[var(--milo-surface)] shadow-2xl flex flex-col">
        <div className="flex items-center justify-between border-b border-[var(--milo-border)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <School className="h-5 w-5 text-blue-400" />
            <h2 className="text-lg font-extrabold">Math Course &amp; Local School</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[var(--milo-text-muted)] hover:bg-[var(--milo-surface-elevated)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-2 border-b border-[var(--milo-border)] px-5 py-3">
          <button
            type="button"
            onClick={() => setTab('courses')}
            className={`flex-1 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              tab === 'courses'
                ? 'bg-blue-600 text-white'
                : 'bg-[var(--milo-surface-elevated)] text-[var(--milo-text-secondary)]'
            }`}
          >
            17 Math Courses (K → Pure Math)
          </button>
          <button
            type="button"
            onClick={() => setTab('schools')}
            className={`flex-1 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              tab === 'schools'
                ? 'bg-blue-600 text-white'
                : 'bg-[var(--milo-surface-elevated)] text-[var(--milo-text-secondary)]'
            }`}
          >
            Local School ({schools.length})
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {tab === 'courses' ? (
            GRADE_BANDS.map(({ band, label }) => {
              const items = courses.filter((c) => c.band === band);
              if (items.length === 0) return null;
              return (
                <div key={band} className="space-y-2.5">
                  <div className="text-xs font-extrabold tracking-wider text-blue-400 uppercase">
                    {label}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {items.map((course) => {
                      const active = course.id === activeCourseId;
                      return (
                        <button
                          key={course.id}
                          type="button"
                          onClick={() => {
                            onSelectCourse(course.id);
                            onClose();
                          }}
                          className={`rounded-2xl border p-3.5 text-left transition ${
                            active
                              ? 'border-blue-500 bg-blue-500/15'
                              : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] hover:border-blue-400/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-extrabold">{course.title}</span>
                            {active && (
                              <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[var(--milo-text-muted)]">
                            {course.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="space-y-3">
              {schools.map((school) => {
                const selected = school.id === selectedSchoolId;
                return (
                  <div
                    key={school.id}
                    className={`rounded-2xl border p-4 ${
                      selected
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-extrabold">{school.name}</div>
                        <div className="text-xs text-[var(--milo-text-muted)]">
                          {school.district} • Exam: {school.defaultExamName}
                        </div>
                      </div>
                      <span className="rounded-full border border-[var(--milo-border)] px-2.5 py-0.5 text-xs font-bold">
                        {school.shortCode}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSchool(school.id, false);
                          onClose();
                        }}
                        className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-blue-500"
                      >
                        Use School Calendar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSchool(school.id, true);
                          onClose();
                        }}
                        className="rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        Use School + Default Course
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function StreakVaultModal({
  progress,
  pace,
  schoolName,
  onBuyFreeze,
  onSetTripMode,
  onToggleAutoBreak,
  onClose,
}: {
  progress: UserProgressSnapshot;
  pace: PaceSummary;
  schoolName: string;
  onBuyFreeze: () => boolean;
  onSetTripMode: (enabled: boolean, days: number) => void;
  onToggleAutoBreak: (enabled: boolean) => void;
  onClose: () => void;
}) {
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[var(--milo-border)] bg-[var(--milo-surface)] p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-cyan-400" />
            <h2 className="text-lg font-extrabold">Streak Freezes &amp; Trip Guard</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[var(--milo-text-muted)] hover:bg-[var(--milo-surface-elevated)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3">
            <div className="text-xl font-extrabold text-orange-400">{progress.currentStreak}d</div>
            <div className="text-[11px] font-bold text-[var(--milo-text-muted)]">Streak</div>
          </div>
          <div className="rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3">
            <div className="text-xl font-extrabold text-cyan-400">{progress.gems}</div>
            <div className="text-[11px] font-bold text-[var(--milo-text-muted)]">Gems</div>
          </div>
          <div className="rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3">
            <div className="text-xl font-extrabold text-blue-400">{progress.streakFreezes}/2</div>
            <div className="text-[11px] font-bold text-[var(--milo-text-muted)]">Max Freezes</div>
          </div>
        </div>

        <div className="rounded-2xl border border-cyan-500/40 bg-cyan-500/10 p-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-cyan-300">
            <Snowflake className="h-4 w-4" />
            Buy Streak Freeze (100 Gems • Strict Max 2)
          </div>
          <p className="mt-1 text-xs text-[var(--milo-text-secondary)]">
            If you miss a school day, a freeze locks Milo in ice instead of resetting your streak.
          </p>
          <button
            type="button"
            disabled={progress.streakFreezes >= 2 || progress.gems < 100}
            onClick={() => {
              const ok = onBuyFreeze();
              setNotice(
                ok
                  ? 'Purchased 1 Streak Freeze!'
                  : 'Need 100 Gems and fewer than 2 equipped freezes.'
              );
            }}
            className="mt-3 w-full rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-40 hover:bg-cyan-500"
          >
            {progress.streakFreezes >= 2
              ? 'Max 2/2 Freezes Equipped'
              : progress.gems < 100
                ? `Need ${100 - progress.gems} More Gems`
                : 'Buy 1 Streak Freeze (-100 Gems)'}
          </button>
        </div>

        <div className="rounded-2xl border border-purple-500/40 bg-purple-500/10 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-extrabold text-purple-300">
              <Luggage className="h-4 w-4" />
              Trip Mode
            </div>
            <button
              type="button"
              onClick={() => onSetTripMode(!progress.tripModeEnabled, 5)}
              className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                progress.tripModeEnabled
                  ? 'bg-purple-600 text-white'
                  : 'bg-[var(--milo-surface-elevated)] text-[var(--milo-text-secondary)]'
              }`}
            >
              {progress.tripModeEnabled ? 'ON (Tap to End)' : 'Turn ON (5 Days)'}
            </button>
          </div>
          <p className="text-xs text-[var(--milo-text-secondary)]">
            Protects your streak while traveling without burning freezes.
          </p>

          <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-purple-500/25 pt-3">
            <div>
              <div className="text-xs font-extrabold">Auto School-Break Travel Mode</div>
              <div className="text-[11px] text-[var(--milo-text-muted)]">
                {pace.autoBreakReason || `Auto-protects multi-day breaks for ${schoolName}.`}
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

        {notice && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300">
            {notice}
          </div>
        )}
      </div>
    </div>
  );
}

export function RestoreSyncModal({
  progress,
  onRestoreSnapshot,
  onClose,
}: {
  progress: UserProgressSnapshot;
  onRestoreSnapshot: (incoming: UserProgressSnapshot, mode: 'merge' | 'replace') => void;
  onClose: () => void;
}) {
  const [restoreInput, setRestoreInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [parsed, setParsed] = useState<RestoreParseResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const myCode = generateRestoreCode(progress);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(myCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleCheckCode = (val: string) => {
    setRestoreInput(val);
    if (!val.trim()) {
      setParsed(null);
      setErrorMsg(null);
      return;
    }
    const res = parseRestoreCode(val);
    if (res.ok) {
      setParsed(res);
      setErrorMsg(null);
    } else {
      setParsed(null);
      setErrorMsg(res.error);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `milomath-backup-${progress.activeCourseId}.milo.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text) as UserProgressSnapshot;
      if (typeof json.totalXp === 'number') {
        onRestoreSnapshot(json, 'merge');
        onClose();
      } else {
        setErrorMsg('Backup file does not look like valid MiloMath data.');
      }
    } catch {
      setErrorMsg('Could not read backup file.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[var(--milo-border)] bg-[var(--milo-surface)] p-5 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-extrabold">Save &amp; Restore Across Devices</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[var(--milo-text-muted)] hover:bg-[var(--milo-surface-elevated)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-2.5">
          <div className="text-xs font-extrabold tracking-wider text-emerald-300 uppercase">
            1. Your Device Restore Code (Auto-Saved in Cookies)
          </div>
          <p className="text-xs text-[var(--milo-text-secondary)]">
            Your progress saves automatically in browser cookies. Copy this code to move your
            streak, XP, gems, and mastered lessons to another phone or computer:
          </p>
          <textarea
            readOnly
            rows={3}
            value={myCode}
            className="font-mono-math w-full rounded-xl border border-emerald-500/30 bg-slate-950/75 p-2.5 text-xs text-emerald-200 focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#047857] hover:bg-emerald-500"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied Code!' : 'Copy Restore Code'}
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3.5 py-2 text-xs font-bold hover:border-blue-400"
            >
              <Download className="h-3.5 w-3.5" />
              Download .milo Backup
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-blue-500/40 bg-blue-500/10 p-4 space-y-3">
          <div className="text-xs font-extrabold tracking-wider text-blue-300 uppercase">
            2. Type or Paste a Restore Code
          </div>
          <textarea
            rows={3}
            value={restoreInput}
            onChange={(e) => handleCheckCode(e.target.value)}
            placeholder="Paste MILO1-... code here"
            className="font-mono-math w-full rounded-xl border border-[var(--milo-border)] bg-slate-950/75 p-2.5 text-xs text-slate-100 placeholder-slate-500 focus:border-blue-400 focus:outline-none"
          />

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-300">
              {errorMsg}
            </div>
          )}

          {parsed && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3 space-y-2.5">
              <div className="text-xs font-extrabold text-emerald-300">
                Valid Code Found — Preview Before Applying:
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  Course: <strong>{parsed.summary.activeCourseId}</strong>
                </div>
                <div>
                  Streak: <strong>{parsed.summary.currentStreak} days</strong>
                </div>
                <div>
                  Total XP: <strong>{parsed.summary.totalXp}</strong>
                </div>
                <div>
                  Lessons Mastered: <strong>{parsed.summary.lessonsMastered}</strong>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onRestoreSnapshot(parsed.snapshot, 'merge');
                    onClose();
                  }}
                  className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-500"
                >
                  Merge (Keep Best Progress)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRestoreSnapshot(parsed.snapshot, 'replace');
                    onClose();
                  }}
                  className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-blue-500"
                >
                  Replace With This Code
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-blue-500/20 pt-2">
            <span className="text-xs text-[var(--milo-text-muted)]">
              Or import a saved backup file:
            </span>
            <input
              ref={fileRef}
              type="file"
              accept=".json,.milo.json"
              onChange={handleUploadJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1.5 text-xs font-bold hover:border-blue-400"
            >
              <Upload className="h-3.5 w-3.5" />
              Import File
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CountdownCalendarModal({
  school,
  examTargetMillis,
  onClose,
}: {
  school: SchoolProfile | undefined;
  examTargetMillis: number;
  onClose: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const rem = Math.max(0, examTargetMillis - now);
  const d = Math.floor(rem / 86_400_000);
  const h = Math.floor((rem % 86_400_000) / 3_600_000);
  const m = Math.floor((rem % 3_600_000) / 60_000);
  const s = Math.floor((rem % 60_000) / 1000);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[var(--milo-border)] bg-[var(--milo-surface)] p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-400" />
            <h2 className="text-lg font-extrabold">{school?.name || 'School Calendar'}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[var(--milo-text-muted)] hover:bg-[var(--milo-surface-elevated)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-2xl border border-blue-500/40 bg-blue-500/10 p-4 text-center">
          <div className="text-xs font-extrabold tracking-wider text-blue-300 uppercase">
            {school?.defaultExamName || 'Exam Target'}
          </div>
          <div className="font-mono-math mt-2 text-2xl font-extrabold text-amber-300">
            {d}d : {String(h).padStart(2, '0')}h : {String(m).padStart(2, '0')}m :{' '}
            {String(s).padStart(2, '0')}s
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-extrabold tracking-wider text-[var(--milo-text-muted)] uppercase">
            Official School Calendar Dates
          </div>
          {(school?.calendarEvents || []).map((ev) => (
            <div
              key={ev.id}
              className="flex items-center justify-between rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3.5 py-2.5"
            >
              <div>
                <div className="text-xs font-extrabold">{ev.title}</div>
                <div className="text-[11px] text-[var(--milo-text-muted)]">{ev.dateRangeLabel}</div>
              </div>
              {ev.isNoSchool && (
                <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-purple-300">
                  NO SCHOOL
                </span>
              )}
            </div>
          ))}
        </div>

        {school?.calendarUrl && (
          <a
            href={school.calendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-blue-500"
          >
            Open Official School Calendar
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}

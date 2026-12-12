import { useEffect, useMemo, useState } from 'react';
import { Clock, ExternalLink, Luggage, School, Search, Shield, Snowflake, X } from 'lucide-react';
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
  const [schoolQuery, setSchoolQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState<string>('ALL');

  const filteredSchools = useMemo(() => {
    const q = schoolQuery.trim().toLowerCase();
    return schools.filter((sch) => {
      if (districtFilter !== 'ALL') {
        const hay = `${sch.district} ${sch.name}`.toLowerCase();
        if (
          districtFilter === 'COBB' &&
          !hay.includes('cobb') &&
          !hay.includes('marietta') &&
          sch.id !== 'ecms' &&
          sch.id !== 'wheeler_hs'
        )
          return false;
        if (districtFilter === 'FULTON' && !hay.includes('fulton')) return false;
        if (districtFilter === 'GWINNETT' && !hay.includes('gwinnett') && !hay.includes('buford'))
          return false;
        if (districtFilter === 'FORSYTH' && !hay.includes('forsyth')) return false;
        if (
          districtFilter === 'DEKALB_APS' &&
          !hay.includes('dekalb') &&
          !hay.includes('decatur') &&
          !hay.includes('atlanta public')
        )
          return false;
        if (districtFilter === 'CHEROKEE' && !hay.includes('cherokee')) return false;
      }
      if (!q) return true;
      return (
        sch.name.toLowerCase().includes(q) ||
        sch.district.toLowerCase().includes(q) ||
        sch.shortCode.toLowerCase().includes(q) ||
        sch.id.toLowerCase().includes(q)
      );
    });
  }, [schools, schoolQuery, districtFilter]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[var(--milo-border)] bg-[var(--milo-surface)] shadow-2xl">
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
            {courses.length} Math Courses (K → Pure Math)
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

        <div className="space-y-5 overflow-y-auto p-5">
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
              <div className="space-y-2 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]/60 p-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--milo-text-muted)]" />
                  <input
                    type="text"
                    value={schoolQuery}
                    onChange={(e) => setSchoolQuery(e.target.value)}
                    placeholder={`Search ${schools.length} Georgia schools (e.g., Dodgen, Walton, Fulton, Gwinnett)...`}
                    className="w-full rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] py-2 pr-8 pl-9 text-xs font-bold focus:border-blue-400 focus:outline-none"
                  />
                  {schoolQuery && (
                    <button
                      type="button"
                      onClick={() => setSchoolQuery('')}
                      aria-label="Clear school search"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--milo-text-muted)] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    ['ALL', `All GA (${schools.length})`],
                    ['COBB', 'Cobb'],
                    ['FULTON', 'Fulton'],
                    ['GWINNETT', 'Gwinnett'],
                    ['FORSYTH', 'Forsyth'],
                    ['DEKALB_APS', 'DeKalb / APS'],
                    ['CHEROKEE', 'Cherokee'],
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setDistrictFilter(k)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold transition ${
                        districtFilter === k
                          ? 'bg-blue-600 text-white'
                          : 'border border-[var(--milo-border)] bg-[var(--milo-surface)] text-[var(--milo-text-muted)]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                  <span className="ml-auto text-[10px] font-bold text-[var(--milo-text-muted)]">
                    Showing {filteredSchools.length}
                  </span>
                </div>
              </div>

              {filteredSchools.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--milo-border)] p-6 text-center text-xs text-[var(--milo-text-muted)]">
                  No schools matched &ldquo;{schoolQuery}&rdquo;.
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSchoolQuery('');
                        setDistrictFilter('ALL');
                      }}
                      className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-extrabold text-white"
                    >
                      Reset Filter
                    </button>
                  </div>
                </div>
              ) : (
                filteredSchools.map((school) => {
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
                })
              )}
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
      <div className="max-h-[88vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl border border-[var(--milo-border)] bg-[var(--milo-surface)] p-5 shadow-2xl">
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
            className="mt-3 w-full rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-cyan-500 disabled:opacity-40"
          >
            {progress.streakFreezes >= 2
              ? 'Max 2/2 Freezes Equipped'
              : progress.gems < 100
                ? `Need ${100 - progress.gems} More Gems`
                : 'Buy 1 Streak Freeze (-100 Gems)'}
          </button>
        </div>

        <div className="space-y-3 rounded-2xl border border-purple-500/40 bg-purple-500/10 p-4">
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
      <div className="max-h-[88vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl border border-[var(--milo-border)] bg-[var(--milo-surface)] p-5 shadow-2xl">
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

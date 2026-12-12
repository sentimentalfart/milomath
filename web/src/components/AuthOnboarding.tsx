import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  FlaskConical,
  KeyRound,
  Lock,
  RefreshCw,
  School,
  Sparkles,
  UserPlus,
  WifiOff,
} from 'lucide-react';
import { checkCloudHealth } from '../engine/apiClient';
import type { CourseSpec, GradeBand, SchoolProfile } from '../types/models';

const GRADE_OPTIONS = [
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

const BAND_ORDER: { band: GradeBand; label: string }[] = [
  { band: 'ELEMENTARY', label: 'Elementary (K–5)' },
  { band: 'MIDDLE', label: 'Middle School (6–8)' },
  { band: 'HIGH_SCHOOL', label: 'High School (9–12 & Wheeler Magnet)' },
  { band: 'COLLEGE_MATHEMATICIAN', label: 'College & Pure Math' },
];

function recommendedCourseForGrade(grade: string, school: SchoolProfile | undefined): string {
  switch (grade) {
    case 'Kindergarten':
      return 'kindergarten';
    case '1st–2nd Grade':
      return 'grade_1_2';
    case '3rd–4th Grade':
      return 'grade_3_4';
    case '5th Grade':
      return 'grade_5';
    case '6th Grade':
      return 'grade_6';
    case '7th Grade':
      return school?.id === 'ecms' ? 'math_7_8' : 'grade_7';
    case '8th Grade':
      return school?.id === 'ecms' ? 'math_7_8' : 'grade_8';
    case '9th–12th High School':
      return 'wheeler_geometry';
    default:
      return 'college_linear_alg';
  }
}

export function AuthOnboarding({
  courses,
  schools,
  cloudAvailable,
  onLogin,
  onRegister,
  onStartDemo,
}: {
  courses: CourseSpec[];
  schools: SchoolProfile[];
  cloudAvailable: boolean;
  onLogin: (username: string, password: string) => Promise<void>;
  onRegister: (payload: {
    username: string;
    password: string;
    inviteCode: string;
    displayName: string;
    gradeLevel: string;
    schoolId: string;
    activeCourseId: string;
    dailyGoalMinutes: number;
  }) => Promise<void>;
  onStartDemo: () => void;
}) {
  const [mode, setMode] = useState<'register' | 'login'>('login');
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [gradeLevel, setGradeLevel] = useState('7th Grade');
  const [schoolId, setSchoolId] = useState(schools[0]?.id || 'ecms');
  const [schoolSearch, setSchoolSearch] = useState('');
  const [activeCourseId, setActiveCourseId] = useState('grade_7');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(10);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cloudReachable, setCloudReachable] = useState<boolean | null>(null);
  const [checkingCloud, setCheckingCloud] = useState(false);

  useEffect(() => {
    if (!cloudAvailable) return;
    let cancelled = false;
    checkCloudHealth(4500)
      .then((ok) => {
        if (!cancelled) setCloudReachable(ok);
      })
      .catch(() => {
        if (!cancelled) setCloudReachable(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cloudAvailable]);

  const handleRetryCheck = async () => {
    setCheckingCloud(true);
    const ok = await checkCloudHealth(4500);
    setCloudReachable(ok);
    setCheckingCloud(false);
  };

  const handleGradeChange = (g: string) => {
    setGradeLevel(g);
    const sch = schools.find((s) => s.id === schoolId);
    setActiveCourseId(recommendedCourseForGrade(g, sch));
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onLogin(username.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async () => {
    setError(null);
    setBusy(true);
    try {
      await onRegister({
        username: username.trim(),
        password,
        inviteCode: inviteCode.trim(),
        displayName: displayName.trim() || username.trim(),
        gradeLevel,
        schoolId,
        activeCourseId,
        dailyGoalMinutes,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--milo-bg)] p-4 sm:p-6">
      <div className="w-full max-w-xl rounded-3xl border-2 border-[var(--milo-border)] bg-[var(--milo-surface)] p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Milo Header */}
        <div className="flex items-center gap-4">
          <img
            src={`${import.meta.env.BASE_URL || './'}milo/milo_art_coach.png`}
            alt="Milo Coach"
            className="h-16 w-16 rounded-2xl border-2 border-[#38BDF8] object-cover shadow-md"
          />
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB]/20 px-2.5 py-0.5 text-[11px] font-extrabold text-[#60A5FA] uppercase">
              <Sparkles className="h-3 w-3" /> MiloMath Studio
            </div>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
              {mode === 'register' ? 'Tell Milo About Yourself' : 'Welcome Back!'}
            </h1>
            <p className="text-xs text-[var(--milo-text-secondary)]">
              {cloudAvailable
                ? 'Private invite-only club: sign in, redeem an admin invite code, or try 1 short demo lesson.'
                : 'Try the curated 1-lesson math preview or connect to your MiloMath server.'}
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[var(--milo-surface-elevated)] p-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
              mode === 'login'
                ? 'bg-[#2563EB] text-white shadow'
                : 'text-[var(--milo-text-secondary)]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
              mode === 'register'
                ? 'bg-[#2563EB] text-white shadow'
                : 'text-[var(--milo-text-secondary)]'
            }`}
          >
            Use Invite Code
          </button>
        </div>

        {cloudAvailable && cloudReachable === false && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            <div className="flex items-start gap-2">
              <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>
                Cloud server is unreachable from this network (school WiFi or firewall may block
                it). Sign in once on home WiFi or cellular to cache your account offline, or try the
                preview lesson below.
              </span>
            </div>
            <button
              type="button"
              disabled={checkingCloud}
              onClick={() => void handleRetryCheck()}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-amber-400/50 bg-amber-500/20 px-3 py-1.5 font-extrabold text-amber-100 hover:bg-amber-500/30 disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${checkingCloud ? 'animate-spin' : ''}`} />
              Retry
            </button>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-[#EF4444]/50 bg-[#EF4444]/15 px-4 py-3 text-xs font-bold text-[#FCA5A5]">
            {error}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-[var(--milo-text-secondary)]">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. math_star7"
                className="w-full rounded-2xl border-2 border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-sm font-bold focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-[var(--milo-text-secondary)]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-2xl border-2 border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-sm font-bold focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-5 py-3.5 text-sm font-extrabold text-white hover:brightness-105 disabled:opacity-50"
            >
              {busy ? 'Signing In...' : 'Sign In & Sync Progress'}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            {/* Step Progress Dots */}
            <div className="flex items-center gap-2">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-2 flex-1 rounded-full ${
                    step >= s ? 'bg-[#10B981]' : 'bg-[var(--milo-surface-elevated)]'
                  }`}
                />
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-3.5">
                <div className="text-xs font-extrabold text-[#38BDF8] uppercase">
                  Step 1 of 3 • Invite Code &amp; Account
                </div>
                <div className="relative">
                  <KeyRound className="absolute top-3.5 left-3.5 h-4 w-4 text-amber-400" />
                  <input
                    type="text"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="Admin Invite Code (e.g. MILO-XXXX-XXXX-XXXX)"
                    className="font-mono-math w-full rounded-2xl border-2 border-amber-500/40 bg-[var(--milo-surface-elevated)] py-3 pr-4 pl-10 text-sm font-bold uppercase focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="First Name or Nickname (shown on leaderboard)"
                  className="w-full rounded-2xl border-2 border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-sm font-bold focus:border-[#2563EB] focus:outline-none"
                />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username (letters, numbers, _ . -)"
                  className="w-full rounded-2xl border-2 border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-sm font-bold focus:border-[#2563EB] focus:outline-none"
                />
                <div className="relative">
                  <Lock className="absolute top-3.5 left-3.5 h-4 w-4 text-[var(--milo-text-muted)]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (8+ characters)"
                    className="w-full rounded-2xl border-2 border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] py-3 pr-4 pl-10 text-sm font-bold focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  disabled={
                    inviteCode.trim().length < 6 ||
                    username.trim().length < 3 ||
                    password.length < 8
                  }
                  onClick={() => setStep(2)}
                  className="milo-tactile-btn inline-flex w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-5 py-3.5 text-sm font-extrabold text-white disabled:opacity-40"
                >
                  Next: Grade &amp; School <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="text-xs font-extrabold text-[#38BDF8] uppercase">
                  Step 2 of 3 • Your Grade &amp; School
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {GRADE_OPTIONS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleGradeChange(g)}
                      className={`rounded-xl border-2 px-2.5 py-2 text-xs font-extrabold transition ${
                        gradeLevel === g
                          ? 'border-[#38BDF8] bg-[#2563EB]/20 text-white'
                          : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] text-[var(--milo-text-secondary)]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--milo-text-secondary)]">
                    <School className="h-3.5 w-3.5 text-[#38BDF8]" />
                    Select Your School Calendar ({schools.length} Georgia Schools)
                  </label>
                  <input
                    type="text"
                    value={schoolSearch}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSchoolSearch(val);
                      const q = val.trim().toLowerCase();
                      if (q) {
                        const firstMatch = schools.find(
                          (s) =>
                            s.name.toLowerCase().includes(q) ||
                            s.district.toLowerCase().includes(q) ||
                            s.shortCode.toLowerCase().includes(q)
                        );
                        if (firstMatch) setSchoolId(firstMatch.id);
                      }
                    }}
                    placeholder="Type to search GA schools (e.g. Dodgen, Wheeler, Walton, Fulton)..."
                    className="w-full rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-xs font-bold focus:border-[#2563EB] focus:outline-none"
                  />
                  <select
                    value={schoolId}
                    onChange={(e) => setSchoolId(e.target.value)}
                    className="w-full rounded-2xl border-2 border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3.5 py-2.5 text-sm font-bold focus:border-[#2563EB] focus:outline-none"
                  >
                    {schools
                      .filter((s) => {
                        const q = schoolSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          s.id === schoolId ||
                          s.name.toLowerCase().includes(q) ||
                          s.district.toLowerCase().includes(q) ||
                          s.shortCode.toLowerCase().includes(q)
                        );
                      })
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.shortCode})
                        </option>
                      ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-2xl border border-[var(--milo-border)] px-4 py-3 text-xs font-extrabold"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="milo-tactile-btn flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-5 py-3 text-sm font-extrabold text-white"
                  >
                    Next: Course &amp; Daily Goal <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="text-xs font-extrabold text-[#38BDF8] uppercase">
                  Step 3 of 3 • Pick Math Course &amp; Pace
                </div>

                <div className="max-h-52 space-y-3 overflow-y-auto pr-1">
                  {BAND_ORDER.map(({ band, label }) => {
                    const list = courses.filter((c) => c.band === band);
                    if (list.length === 0) return null;
                    return (
                      <div key={band} className="space-y-1.5">
                        <div className="text-[11px] font-extrabold text-[var(--milo-text-muted)] uppercase">
                          {label}
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {list.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setActiveCourseId(c.id)}
                              className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 text-left text-xs font-extrabold transition ${
                                activeCourseId === c.id
                                  ? 'border-[#10B981] bg-[#10B981]/15 text-white'
                                  : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] text-[var(--milo-text-secondary)]'
                              }`}
                            >
                              <span className="truncate">{c.shortTitle}</span>
                              {activeCourseId === c.id && (
                                <Check className="h-3.5 w-3.5 text-[#10B981]" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-extrabold text-[var(--milo-text-secondary)]">
                    Daily Study Goal
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[5, 10, 15, 20].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDailyGoalMinutes(m)}
                        className={`rounded-xl border-2 py-2 text-xs font-extrabold ${
                          dailyGoalMinutes === m
                            ? 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#FCD34D]'
                            : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]'
                        }`}
                      >
                        {m} min
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="rounded-2xl border border-[var(--milo-border)] px-4 py-3 text-xs font-extrabold"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleRegisterSubmit}
                    className="milo-tactile-btn flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-5 py-3 text-sm font-extrabold text-white disabled:opacity-40"
                  >
                    <UserPlus className="h-4 w-4" />
                    {busy ? 'Creating Account...' : 'Start Learning!'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="border-t border-[var(--milo-border)] pt-4 text-center">
          <button
            type="button"
            onClick={onStartDemo}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--milo-text-muted)] hover:text-[#FBBF24]"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Try 1 Small Demo Lesson (3 Quick Questions • No Account Needed)
          </button>
        </div>
      </div>
    </div>
  );
}

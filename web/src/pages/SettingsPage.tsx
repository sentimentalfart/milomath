import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Copy,
  Download,
  KeyRound,
  LogOut,
  Moon,
  Plus,
  School,
  Shield,
  Smartphone,
  Sun,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { createAdminInvite, fetchAdminInvites, revokeAdminInvite } from '../engine/apiClient';
import { ageDifficultyLabel } from '../engine/storage';
import type {
  AdminInvitesOverview,
  CourseSpec,
  PaceSummary,
  SchoolProfile,
  UserProgressSnapshot,
} from '../types/models';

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
  isSignedIn,
  isAdmin,
  authToken,
  onSignOut,
  onUpdateProfile,
  onOpenCourseSchoolPicker,
  onToggleAutoBreak,
  onSetThemePref,
  onUpdateExamDate,
  onRetakePlacement,
  canInstallPwa,
  isInstalledPwa,
  onInstallPwa,
}: {
  progress: UserProgressSnapshot;
  course: CourseSpec | undefined;
  school: SchoolProfile | undefined;
  pace: PaceSummary;
  isSignedIn: boolean;
  isAdmin: boolean;
  authToken: string | null;
  onSignOut: () => void;
  onUpdateProfile: (
    displayName: string,
    gradeLevelLabel: string,
    dailyGoalMinutes: number,
    gamerUsername?: string,
    learnerAge?: number | null
  ) => void;
  onOpenCourseSchoolPicker: () => void;
  onToggleAutoBreak: (enabled: boolean) => void;
  onSetThemePref: (pref: boolean | null) => void;
  onUpdateExamDate: (isoDate: string) => void;
  onRetakePlacement: () => void;
  canInstallPwa: boolean;
  isInstalledPwa: boolean;
  onInstallPwa: () => Promise<void>;
}) {
  const [nameInput, setNameInput] = useState(progress.displayName || 'Milo Scholar');
  const [gradeInput, setGradeInput] = useState(progress.gradeLevelLabel || '7th Grade');
  const [goalInput, setGoalInput] = useState(progress.dailyGoalMinutes || 10);
  const [gamerInput, setGamerInput] = useState(progress.gamerUsername || '');
  const [ageInput, setAgeInput] = useState<string>(
    progress.learnerAge !== null && progress.learnerAge !== undefined
      ? String(progress.learnerAge)
      : ''
  );
  const [savedFlag, setSavedFlag] = useState(false);
  const [installTip, setInstallTip] = useState<string | null>(null);

  // Admin invite manager state (only loaded when isAdmin === true)
  const [adminOverview, setAdminOverview] = useState<AdminInvitesOverview | null>(null);
  const [inviteNote, setInviteNote] = useState('');
  const [inviteMaxUses, setInviteMaxUses] = useState(1);
  const [inviteHours, setInviteHours] = useState(168);
  const [freshCode, setFreshCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [adminBusy, setAdminBusy] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadAdminOverview = useCallback(async () => {
    if (!isAdmin || !authToken) return;
    try {
      const ov = await fetchAdminInvites(authToken);
      setAdminOverview(ov);
      setNowMs(Date.now());
    } catch {
      // ignore cleanly
    }
  }, [isAdmin, authToken]);

  useEffect(() => {
    if (!isAdmin || !authToken) return;
    let cancelled = false;
    fetchAdminInvites(authToken)
      .then((ov) => {
        if (!cancelled) {
          setAdminOverview(ov);
          setNowMs(Date.now());
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAdmin, authToken]);

  const handleGenerateInvite = async () => {
    if (!authToken || adminBusy) return;
    setAdminBusy(true);
    setAdminError(null);
    setCopiedCode(false);
    try {
      const res = await createAdminInvite(authToken, {
        note: inviteNote.trim(),
        maxUses: inviteMaxUses,
        expiresInHours: inviteHours,
      });
      setFreshCode(res.code);
      setInviteNote('');
      await loadAdminOverview();
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Unable to generate invite code.');
    } finally {
      setAdminBusy(false);
    }
  };

  const handleRevokeInvite = async (inviteId: number) => {
    if (!authToken || adminBusy) return;
    setAdminBusy(true);
    try {
      await revokeAdminInvite(authToken, inviteId);
      await loadAdminOverview();
    } catch {
      // ignore
    } finally {
      setAdminBusy(false);
    }
  };

  const examDateValue = new Date(progress.examEpochDay * 86_400_000).toISOString().slice(0, 10);

  return (
    <div className="space-y-5">
      {/* 0. Install Site as App (PWA) */}
      <div className="milo-card space-y-3 rounded-3xl border-[#38BDF8]/40 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2563EB]/20 text-[#38BDF8]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold">Install MiloMath as an App</div>
              <div className="text-xs text-[var(--milo-text-muted)]">
                Launch fullscreen from your Home Screen, Chromebook, or desktop dock
              </div>
            </div>
          </div>

          {isInstalledPwa ? (
            <span className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-extrabold text-emerald-300">
              Installed as App ✓
            </span>
          ) : (
            <button
              type="button"
              onClick={async () => {
                if (canInstallPwa) {
                  await onInstallPwa();
                } else {
                  setInstallTip(
                    'On iPhone/iPad Safari tap Share -> "Add to Home Screen". On Chrome/Edge desktop click the Install icon in the address bar or browser menu -> "Install MiloMath".'
                  );
                }
              }}
              className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2.5 text-xs font-extrabold text-white"
            >
              <Download className="h-4 w-4" />
              {canInstallPwa ? 'Install App Now' : 'How to Install App'}
            </button>
          )}
        </div>

        {installTip && (
          <div className="rounded-2xl border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2.5 text-xs font-bold text-cyan-200">
            {installTip}
          </div>
        )}
      </div>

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

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-[var(--milo-text-muted)]">
              Arcade Gamer Username
            </label>
            <input
              type="text"
              maxLength={16}
              value={gamerInput}
              onChange={(e) => setGamerInput(e.target.value)}
              placeholder="e.g. TurboFox99"
              className="w-full rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="text-[11px] font-bold text-[var(--milo-text-muted)]">
              Age (Sets Game Math Difficulty)
            </label>
            <select
              value={ageInput}
              onChange={(e) => setAgeInput(e.target.value)}
              className="w-full rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
            >
              <option value="">Use My Selected Course ({course?.shortTitle || 'Course'})</option>
              {[5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((a) => (
                <option key={a} value={String(a)}>
                  {ageDifficultyLabel(a)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const parsedAge = ageInput ? Number(ageInput) : null;
              onUpdateProfile(
                nameInput.trim() || 'Milo Scholar',
                gradeInput,
                goalInput,
                gamerInput,
                parsedAge
              );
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

      {/* 2. Admin Invite Code Generator (Strictly Visible to Admin Account Only) */}
      {isAdmin && authToken && (
        <div className="milo-card space-y-4 rounded-3xl border-amber-400/50 bg-gradient-to-br from-amber-500/10 to-transparent p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300 uppercase">
              <Shield className="h-4 w-4" />
              Admin Invite Generator
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-200">
              <Users className="h-3 w-3" /> {adminOverview?.users.length ?? 1} Registered
            </span>
          </div>

          <p className="text-xs text-[var(--milo-text-secondary)]">
            New accounts can only join with an invite code you generate here. Unused codes expire
            automatically and can be revoked anytime.
          </p>

          <div className="grid gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              maxLength={40}
              value={inviteNote}
              onChange={(e) => setInviteNote(e.target.value)}
              placeholder="Note (e.g. Classmate name)"
              className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
            />
            <select
              value={inviteMaxUses}
              onChange={(e) => setInviteMaxUses(Number(e.target.value))}
              className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
            >
              <option value={1}>1 use (Single person)</option>
              <option value={3}>3 uses</option>
              <option value={5}>5 uses</option>
              <option value={10}>10 uses</option>
            </select>
            <select
              value={inviteHours}
              onChange={(e) => setInviteHours(Number(e.target.value))}
              className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
            >
              <option value={24}>Expires in 24 hours</option>
              <option value={168}>Expires in 7 days</option>
              <option value={720}>Expires in 30 days</option>
            </select>
          </div>

          <button
            type="button"
            disabled={adminBusy}
            onClick={() => void handleGenerateInvite()}
            className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-4 border-[#B45309] bg-[#F59E0B] px-4 py-2.5 text-xs font-extrabold text-slate-950 disabled:opacity-45"
          >
            <Plus className="h-4 w-4" />
            {adminBusy ? 'Generating…' : 'Generate Invite Code'}
          </button>

          {adminError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300">
              {adminError}
            </div>
          )}

          {freshCode && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-emerald-400/60 bg-emerald-500/15 p-3.5">
              <div>
                <div className="text-[10px] font-extrabold text-emerald-300 uppercase">
                  Share this code once (hashed on server)
                </div>
                <div className="font-mono-math mt-0.5 text-sm font-black tracking-wider text-white">
                  {freshCode}
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(freshCode);
                  setCopiedCode(true);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedCode ? 'Copied!' : 'Copy'}
              </button>
            </div>
          )}

          {adminOverview && adminOverview.invites.length > 0 && (
            <div className="space-y-2 border-t border-[var(--milo-border)] pt-3">
              <div className="text-[11px] font-extrabold text-[var(--milo-text-muted)] uppercase">
                Recent Invite Codes
              </div>
              <div className="space-y-1.5">
                {adminOverview.invites.map((inv) => {
                  const isRevoked = Boolean(inv.revokedAt);
                  const isExhausted = inv.usesCount >= inv.maxUses;
                  const isExpired = Boolean(inv.expiresAt && inv.expiresAt <= nowMs);
                  const statusLabel = isRevoked
                    ? 'Revoked'
                    : isExhausted
                      ? `Used${inv.usedByUsername ? ` (@${inv.usedByUsername})` : ''}`
                      : isExpired
                        ? 'Expired'
                        : `${inv.usesCount}/${inv.maxUses} uses`;
                  return (
                    <div
                      key={inv.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <KeyRound className="h-3.5 w-3.5 text-amber-400" />
                        <span className="font-mono-math font-bold">{inv.codePreview}</span>
                        {inv.note && (
                          <span className="text-[var(--milo-text-secondary)]">• {inv.note}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-extrabold text-slate-300">
                          {statusLabel}
                        </span>
                        {!isRevoked && !isExhausted && !isExpired && (
                          <button
                            type="button"
                            onClick={() => void handleRevokeInvite(inv.id)}
                            className="rounded-lg bg-rose-500/20 p-1 text-rose-300 hover:bg-rose-500/35"
                            title="Revoke invite code"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {adminOverview && adminOverview.users.length > 0 && (
            <div className="space-y-1.5 border-t border-[var(--milo-border)] pt-3">
              <div className="text-[11px] font-extrabold text-[var(--milo-text-muted)] uppercase">
                Registered Members ({adminOverview.users.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {adminOverview.users.map((u) => (
                  <span
                    key={u.id}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                      u.isAdmin
                        ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                        : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] text-[var(--milo-text-secondary)]'
                    }`}
                  >
                    @{u.username} {u.isAdmin ? '(Admin)' : ''}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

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

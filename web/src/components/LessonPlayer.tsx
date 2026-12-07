import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { checkQuestionAnswer } from '../engine/answerChecker';
import { generateFreshQuestions } from '../engine/dynamicQuestions';
import type { LessonSpec, MathQuestion, SavedDrawing } from '../types/models';
import { MiloMascotBubble } from './MiloAvatar';
import { WorkspaceTools } from './WorkspaceTools';

export type ActivePlayerSession =
  | {
      kind: 'lesson';
      lessons: LessonSpec[];
      isDaily: boolean;
    }
  | {
      kind: 'assessment';
      title: string;
      badgeText: string;
      questions: MathQuestion[];
      isGradedTest: boolean;
      isPlacement?: boolean;
      unitTestOutId?: number;
      unitMiniTestId?: number;
      isMilestones?: boolean;
    };

type LessonStage = 'PRETEST' | 'PRETEST_RESULT' | 'WATCH' | 'TEACH' | 'PRACTICE';

export function LessonPlayer({
  session,
  allLessons,
  onCompleteLesson,
  onCompleteAssessment,
  onSaveDrawing,
  onExit,
}: {
  session: ActivePlayerSession;
  allLessons: LessonSpec[];
  onCompleteLesson: (payload: {
    lessonId: string;
    unitId: number;
    stars: number;
    accuracy: number;
    minutes: number;
    xp: number;
  }) => void;
  onCompleteAssessment: (payload: {
    scorePercent: number;
    xpEarned: number;
    unitTestOutId?: number;
    unitMiniTestId?: number;
    isMilestones?: boolean;
    isPlacement?: boolean;
  }) => void;
  onSaveDrawing: (drawing: SavedDrawing) => void;
  onExit: () => void;
}) {
  if (session.kind === 'assessment') {
    return (
      <AssessmentRunner
        session={session}
        allLessons={allLessons}
        onCompleteAssessment={onCompleteAssessment}
        onSaveDrawing={onSaveDrawing}
        onExit={onExit}
      />
    );
  }
  return (
    <LessonQueueRunner
      lessons={session.lessons}
      isDaily={session.isDaily}
      onCompleteLesson={onCompleteLesson}
      onSaveDrawing={onSaveDrawing}
      onExit={onExit}
    />
  );
}

function ShinyProgressBar({ fraction }: { fraction: number }) {
  const pct = Math.max(6, Math.min(100, Math.round(fraction * 100)));
  return (
    <div className="relative h-3.5 flex-1 overflow-hidden rounded-full bg-[var(--milo-surface-elevated)]">
      <div
        style={{ width: `${pct}%` }}
        className="relative h-full rounded-full bg-[#10B981] transition-all duration-300"
      >
        <div className="mx-2 mt-0.5 h-1 rounded-full bg-white/30" />
      </div>
    </div>
  );
}

function QuestionBody({
  question,
  primary,
  secondary,
  onPrimary,
  onSecondary,
  locked,
  allowHints,
  hintLevel,
  onShowHint,
}: {
  question: MathQuestion;
  primary: string;
  secondary: string;
  onPrimary: (v: string) => void;
  onSecondary: (v: string) => void;
  locked: boolean;
  allowHints: boolean;
  hintLevel: number;
  onShowHint: () => void;
}) {
  return (
    <div className="milo-card space-y-4 rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-[#2563EB]/40 bg-[#2563EB]/15 px-3 py-1 text-[11px] font-extrabold text-[#60A5FA]">
          {question.standardCode}
        </span>
        {allowHints && hintLevel < 2 && !locked && (
          <button
            type="button"
            onClick={onShowHint}
            className="text-xs font-extrabold text-[#FBBF24] hover:underline"
          >
            {hintLevel === 0 ? 'Need a Hint?' : 'Show Second Hint'}
          </button>
        )}
      </div>

      <h3 className="text-base leading-relaxed font-bold sm:text-lg">{question.prompt}</h3>

      {hintLevel >= 1 && (
        <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3 text-xs text-[#FCD34D]">
          <strong>Hint 1:</strong> {question.hint1}
          {hintLevel >= 2 && (
            <div className="mt-1">
              <strong>Hint 2:</strong> {question.hint2}
            </div>
          )}
        </div>
      )}

      {question.choices.length > 0 ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {question.choices.map((choice, idx) => {
            const selected = primary === choice;
            return (
              <button
                key={`${choice}_${idx}`}
                type="button"
                disabled={locked}
                onClick={() => onPrimary(choice)}
                className={`milo-tactile-btn flex items-center rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left text-sm font-bold transition ${
                  selected
                    ? 'border-[#38BDF8] border-b-[#0284C7] bg-[#2563EB]/20 text-[var(--milo-text)]'
                    : 'border-[var(--milo-border)] border-b-slate-950/50 bg-[var(--milo-surface-elevated)] hover:border-[#38BDF8]/50'
                }`}
              >
                <span
                  className={`mr-3 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-extrabold ${
                    selected
                      ? 'border-[#38BDF8] bg-[#2563EB] text-white'
                      : 'border-[var(--milo-border)] bg-[var(--milo-surface)] text-[var(--milo-text-secondary)]'
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{choice}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <input
          type="text"
          disabled={locked}
          value={primary}
          onChange={(e) => onPrimary(e.target.value)}
          placeholder="Type your answer (e.g. 12, 3/4, (-2, 5), x <= -2)"
          className="font-mono-math w-full rounded-2xl border-2 border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-sm font-bold focus:border-[#2563EB] focus:outline-none"
        />
      )}

      {question.kind === 'MULTI_PART' && question.secondaryPrompt && (
        <div className="space-y-2.5 border-t border-[var(--milo-border)] pt-4">
          <div className="text-sm font-bold">{question.secondaryPrompt}</div>
          {question.secondaryChoices.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {question.secondaryChoices.map((ch, idx) => (
                <button
                  key={`${ch}_${idx}`}
                  type="button"
                  disabled={locked}
                  onClick={() => onSecondary(ch)}
                  className={`rounded-2xl border-2 border-b-4 px-4 py-2.5 text-left text-sm font-bold transition ${
                    secondary === ch
                      ? 'border-purple-400 border-b-purple-700 bg-purple-500/20'
                      : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] hover:border-purple-400/50'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          ) : (
            <input
              type="text"
              disabled={locked}
              value={secondary}
              onChange={(e) => onSecondary(e.target.value)}
              placeholder="Part B answer..."
              className="font-mono-math w-full rounded-2xl border-2 border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-2.5 text-sm font-bold focus:border-purple-400 focus:outline-none"
            />
          )}
        </div>
      )}
    </div>
  );
}

function ShowMeHowModal({
  question,
  ixlUrl,
  ixlSkillName,
  onClose,
}: {
  question: MathQuestion;
  ixlUrl?: string;
  ixlSkillName?: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[85vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl border border-[#38BDF8]/50 bg-[var(--milo-surface)] p-5 shadow-2xl">
        <MiloMascotBubble
          mood="TEACHING"
          title="Milo Step-by-Step Guide"
          speech={question.prompt}
          size="sm"
        />

        <div className="space-y-2.5">
          {question.stepByStepExplanation.map((line, i) => (
            <div
              key={i}
              className="flex items-start gap-3 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xs font-extrabold text-white">
                {i + 1}
              </span>
              <p className="text-sm leading-relaxed">{line}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {ixlUrl && (
            <a
              href={ixlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2.5 text-xs font-extrabold text-white"
            >
              Practice {ixlSkillName || 'on IXL'}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white"
          >
            Got It — Back to Problem
          </button>
        </div>
      </div>
    </div>
  );
}

function LessonQueueRunner({
  lessons,
  isDaily,
  onCompleteLesson,
  onSaveDrawing,
  onExit,
}: {
  lessons: LessonSpec[];
  isDaily: boolean;
  onCompleteLesson: (payload: {
    lessonId: string;
    unitId: number;
    stars: number;
    accuracy: number;
    minutes: number;
    xp: number;
  }) => void;
  onSaveDrawing: (drawing: SavedDrawing) => void;
  onExit: () => void;
}) {
  const [lessonIdx, setLessonIdx] = useState(0);
  const activeLesson = lessons[lessonIdx];

  const [freshPretest, setFreshPretest] = useState<MathQuestion[]>(() =>
    activeLesson ? generateFreshQuestions(activeLesson.pretestQuestions) : []
  );
  const [freshPractice, setFreshPractice] = useState<MathQuestion[]>(() =>
    activeLesson
      ? generateFreshQuestions([activeLesson.guidedQuestion, ...activeLesson.practiceQuestions])
      : []
  );

  const hasPretest = freshPretest.length > 0;
  const hasWatch = (activeLesson?.watchExampleSteps.length || 0) > 0;

  const [stage, setStage] = useState<LessonStage>(
    hasPretest ? 'PRETEST' : hasWatch ? 'WATCH' : 'TEACH'
  );
  const [preIdx, setPreIdx] = useState(0);
  const [preCorrect, setPreCorrect] = useState(0);
  const [watchRevealed, setWatchRevealed] = useState(1);
  const [watchPlaying, setWatchPlaying] = useState(true);
  const [teachIdx, setTeachIdx] = useState(0);
  const [practiceIdx, setPracticeIdx] = useState(0);

  const [primary, setPrimary] = useState('');
  const [secondary, setSecondary] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [wrongCount, setWrongCount] = useState(0);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [seenIds, setSeenIds] = useState<Record<string, boolean>>({});
  const [showMeHowQ, setShowMeHowQ] = useState<MathQuestion | null>(null);
  const [doneSummary, setDoneSummary] = useState<{ xp: number; stars: number } | null>(null);

  useEffect(() => {
    if (stage !== 'WATCH' || !watchPlaying || !activeLesson) return;
    if (watchRevealed >= activeLesson.watchExampleSteps.length) return;
    const timer = setTimeout(() => setWatchRevealed((c) => c + 1), 2800);
    return () => clearTimeout(timer);
  }, [stage, watchPlaying, watchRevealed, activeLesson]);

  if (!activeLesson) return null;

  const jumpToTeach = () => {
    setFeedback('none');
    setPrimary('');
    setSecondary('');
    setHintLevel(0);
    setStage(hasWatch ? 'WATCH' : activeLesson.teachSteps.length > 0 ? 'TEACH' : 'PRACTICE');
    setWatchRevealed(1);
    setWatchPlaying(true);
    setTeachIdx(0);
  };

  const resetInputs = () => {
    setPrimary('');
    setSecondary('');
    setHintLevel(0);
    setFeedback('none');
  };

  const finishCurrentLesson = (customStars?: number, customAcc?: number, bonusXp = 0) => {
    const acc = customAcc ?? Math.min(1, firstTryCorrect / Math.max(1, freshPractice.length));
    const stars = customStars ?? (acc >= 0.85 ? 3 : acc >= 0.65 ? 2 : 1);
    const xp = 30 + Math.round(acc * 25) + bonusXp;
    onCompleteLesson({
      lessonId: activeLesson.id,
      unitId: activeLesson.unitId,
      stars,
      accuracy: acc,
      minutes: activeLesson.estimatedMinutes,
      xp,
    });

    if (lessonIdx + 1 < lessons.length) {
      const next = lessons[lessonIdx + 1];
      setLessonIdx(lessonIdx + 1);
      setFreshPretest(generateFreshQuestions(next.pretestQuestions));
      setFreshPractice(generateFreshQuestions([next.guidedQuestion, ...next.practiceQuestions]));
      setPreIdx(0);
      setPreCorrect(0);
      setWatchRevealed(1);
      setWatchPlaying(true);
      setTeachIdx(0);
      setPracticeIdx(0);
      setWrongCount(0);
      setFirstTryCorrect(0);
      setSeenIds({});
      resetInputs();
      setStage(
        next.pretestQuestions.length > 0
          ? 'PRETEST'
          : next.watchExampleSteps.length > 0
            ? 'WATCH'
            : 'TEACH'
      );
    } else {
      setDoneSummary({ xp, stars });
    }
  };

  if (doneSummary) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <div className="milo-card space-y-5 rounded-3xl p-6 text-center">
          <MiloMascotBubble
            mood="CELEBRATING"
            title={isDaily ? 'Daily Goal Crushed!' : 'Lesson Complete!'}
            speech={`Awesome work on ${activeLesson.title}! Your streak & gems are synced to your account.`}
            size="lg"
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#10B981]/40 bg-[#10B981]/15 p-3">
              <div className="text-2xl font-extrabold text-[#34D399]">+{doneSummary.xp} XP</div>
              <div className="text-xs font-bold text-[var(--milo-text-muted)]">Earned</div>
            </div>
            <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/15 p-3">
              <div className="text-2xl font-extrabold text-[#FBBF24]">
                {'★'.repeat(doneSummary.stars)}
              </div>
              <div className="text-xs font-bold text-[var(--milo-text-muted)]">Mastery Stars</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-5 py-3.5 text-sm font-extrabold text-white"
          >
            Back to Learning Path
          </button>
        </div>
      </div>
    );
  }

  const stageLabel =
    stage === 'PRETEST' || stage === 'PRETEST_RESULT'
      ? `Pretest (${preIdx + 1}/${freshPretest.length})`
      : stage === 'WATCH'
        ? 'Watch First'
        : stage === 'TEACH'
          ? `Learn (${teachIdx + 1}/${Math.max(1, activeLesson.teachSteps.length)})`
          : `Practice (${practiceIdx + 1}/${freshPractice.length})`;

  const progressFraction =
    stage === 'PRETEST'
      ? (preIdx + 1) / Math.max(1, freshPretest.length)
      : stage === 'PRETEST_RESULT'
        ? 1
        : stage === 'WATCH'
          ? watchRevealed / Math.max(1, activeLesson.watchExampleSteps.length)
          : stage === 'TEACH'
            ? (teachIdx + 1) / Math.max(1, activeLesson.teachSteps.length)
            : (practiceIdx + 1) / Math.max(1, freshPractice.length);

  const activeQuestion =
    stage === 'PRETEST'
      ? freshPretest[preIdx]
      : stage === 'PRACTICE'
        ? freshPractice[practiceIdx]
        : null;

  const isAnswerReady = activeQuestion
    ? primary.trim().length > 0 &&
      (activeQuestion.kind !== 'MULTI_PART' || secondary.trim().length > 0)
    : false;

  const pretestWrongCount = freshPretest.length - preCorrect;
  const canSkipAfterPretest = pretestWrongCount <= 1;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {showMeHowQ && (
        <ShowMeHowModal
          question={showMeHowQ}
          ixlUrl={activeLesson.ixlUrl}
          ixlSkillName={activeLesson.ixlSkillName}
          onClose={() => setShowMeHowQ(null)}
        />
      )}

      {/* Duolingo Shiny Top Progress Header */}
      <div className="milo-card flex items-center gap-3 rounded-2xl px-4 py-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1 rounded-xl px-2 py-1 text-xs font-bold text-[var(--milo-text-secondary)] hover:bg-[var(--milo-surface-elevated)]"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <ShinyProgressBar fraction={progressFraction} />

        <div className="flex items-center gap-2 shrink-0">
          <span className="rounded-full border border-[#2563EB]/40 bg-[#2563EB]/15 px-3 py-1 text-xs font-extrabold text-[#60A5FA]">
            {stageLabel}
          </span>
          {stage === 'PRETEST' && (
            <button
              type="button"
              onClick={jumpToTeach}
              className="rounded-full border border-cyan-500/50 bg-cyan-500/15 px-3 py-1 text-xs font-extrabold text-cyan-300 hover:bg-cyan-500/25"
            >
              Teach Me
            </button>
          )}
        </div>
      </div>

      {/* STAGE 0: PRETEST */}
      {stage === 'PRETEST' && activeQuestion && (
        <div className="space-y-4">
          <MiloMascotBubble
            mood="HYPED"
            title={`3-Question Pretest (${preIdx + 1}/${freshPretest.length})`}
            speech={`Get at most 1 wrong on "${activeLesson.title}" to unlock skipping ahead! New numbers every attempt.`}
            size="sm"
          />

          <WorkspaceTools
            questionPrompt={activeQuestion.prompt}
            lessonTitle={activeLesson.title}
            allowCalculator={activeQuestion.allowCalculator && activeLesson.allowCalculator}
            ixlUrl={activeLesson.ixlUrl}
            ixlSkillName={activeLesson.ixlSkillName}
            onSaveDrawing={onSaveDrawing}
          />

          <QuestionBody
            question={activeQuestion}
            primary={primary}
            secondary={secondary}
            onPrimary={setPrimary}
            onSecondary={setSecondary}
            locked={feedback !== 'none'}
            allowHints={false}
            hintLevel={0}
            onShowHint={() => {}}
          />

          {feedback === 'none' ? (
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={!isAnswerReady}
                onClick={() => {
                  const ok = checkQuestionAnswer(activeQuestion, primary, secondary);
                  if (ok) {
                    setPreCorrect((c) => c + 1);
                    setFeedback('correct');
                  } else {
                    setFeedback('wrong');
                  }
                }}
                className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#6D28D9] bg-[#8B5CF6] px-5 py-3.5 text-sm font-extrabold text-white disabled:opacity-40"
              >
                Check Pretest Answer
              </button>
              <button
                type="button"
                onClick={jumpToTeach}
                className="milo-tactile-btn w-full rounded-2xl border-2 border-[#2563EB]/50 border-b-4 border-b-[#1D4ED8] bg-[#2563EB]/15 px-5 py-3 text-sm font-extrabold text-[#60A5FA]"
              >
                I don&apos;t know this yet — Teach me!
              </button>
            </div>
          ) : (
            <div
              className={`rounded-2xl border-2 p-4 space-y-3 ${
                feedback === 'correct'
                  ? 'border-[#10B981]/60 bg-[#10B981]/15'
                  : 'border-[#F59E0B]/60 bg-[#F59E0B]/15'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-extrabold">
                {feedback === 'correct' ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-[#10B981]" />
                    <span>Correct!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-[#F59E0B]" />
                    <span>Answer: {activeQuestion.correctAnswer}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  resetInputs();
                  if (preIdx + 1 < freshPretest.length) {
                    setPreIdx(preIdx + 1);
                  } else {
                    setStage('PRETEST_RESULT');
                  }
                }}
                className="milo-tactile-btn w-full rounded-xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white"
              >
                {preIdx + 1 < freshPretest.length ? 'Next Pretest Question' : 'See Pretest Result'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* STAGE 0.2: PRETEST RESULT (Skip ONLY allowed if <= 1 wrong) */}
      {stage === 'PRETEST_RESULT' && (
        <div className="milo-card space-y-4 rounded-3xl p-6">
          <MiloMascotBubble
            mood={canSkipAfterPretest ? 'CELEBRATING' : 'TEACHING'}
            title={`Pretest Score: ${preCorrect}/${freshPretest.length} (${pretestWrongCount} wrong)`}
            speech={
              canSkipAfterPretest
                ? `Awesome job! With ${pretestWrongCount} wrong, you can skip straight ahead with 3★ & +25 Gems, or review the lesson anyway.`
                : `You missed ${pretestWrongCount} out of ${freshPretest.length}, so let's learn this together step-by-step before unlocking mastery!`
            }
          />
          {canSkipAfterPretest ? (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => finishCurrentLesson(3, preCorrect / freshPretest.length, 25)}
                className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-5 py-3.5 text-sm font-extrabold text-white"
              >
                Skip Lesson &amp; Claim Mastery (3★ + 25 Gems)
              </button>
              <button
                type="button"
                onClick={jumpToTeach}
                className="milo-tactile-btn w-full rounded-2xl border-2 border-[var(--milo-border)] border-b-4 bg-[var(--milo-surface-elevated)] px-5 py-3 text-sm font-extrabold"
              >
                Review Lesson Anyway
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={jumpToTeach}
              className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-5 py-3.5 text-sm font-extrabold text-white"
            >
              Watch Worked Example &amp; Start Lesson
            </button>
          )}
        </div>
      )}

      {/* STAGE 1: WATCH-FIRST WORKED EXAMPLE */}
      {stage === 'WATCH' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#38BDF8] uppercase">
              {activeLesson.watchExampleTitle || 'Watch Milo Solve One First'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (watchRevealed >= activeLesson.watchExampleSteps.length) {
                    setWatchRevealed(1);
                    setWatchPlaying(true);
                  } else {
                    setWatchPlaying((p) => !p);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1 text-xs font-bold"
              >
                {watchRevealed >= activeLesson.watchExampleSteps.length ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" /> Replay
                  </>
                ) : watchPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> Play
                  </>
                )}
              </button>
              <a
                href={activeLesson.ixlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/50 bg-[#10B981]/15 px-3 py-1 text-xs font-bold text-[#34D399]"
              >
                IXL <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <MiloMascotBubble
            mood="TEACHING"
            title={activeLesson.title}
            speech="Watch how Milo breaks this down step-by-step before you try!"
            size="sm"
          />

          <div className="space-y-2.5">
            {activeLesson.watchExampleSteps.slice(0, watchRevealed).map((step, i) => (
              <div
                key={i}
                className={`milo-card rounded-2xl border p-4 ${
                  i === watchRevealed - 1 ? 'border-[#38BDF8] bg-[#38BDF8]/10' : ''
                }`}
              >
                <div className="font-mono-math text-sm font-extrabold text-[#38BDF8]">
                  {step.mathLine}
                </div>
                <p className="mt-1 text-sm text-[var(--milo-text-secondary)]">{step.coachSpeech}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setStage(activeLesson.teachSteps.length > 0 ? 'TEACH' : 'PRACTICE');
              setTeachIdx(0);
            }}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-5 py-3.5 text-sm font-extrabold text-white"
          >
            Got It — Continue to Lesson
          </button>
        </div>
      )}

      {/* STAGE 2: TEACH STEPS */}
      {stage === 'TEACH' && activeLesson.teachSteps[teachIdx] && (
        <div className="space-y-4">
          <MiloMascotBubble
            mood="TEACHING"
            title={activeLesson.title}
            speech={
              activeLesson.miloTipSpeech || 'Read this key idea, then let’s try practice problems!'
            }
            size="sm"
          />

          <div className="milo-card space-y-3 rounded-3xl p-5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#38BDF8] uppercase">
              <BookOpen className="h-4 w-4" />
              Concept {teachIdx + 1} of {activeLesson.teachSteps.length}
            </div>
            <h3 className="text-lg font-extrabold">{activeLesson.teachSteps[teachIdx].headline}</h3>
            <p className="text-sm leading-relaxed text-[var(--milo-text-secondary)]">
              {activeLesson.teachSteps[teachIdx].body}
            </p>
            {activeLesson.teachSteps[teachIdx].highlightFormula && (
              <div className="font-mono-math rounded-2xl border border-[#2563EB]/40 bg-[#2563EB]/15 p-3.5 text-center text-sm font-extrabold text-[#93C5FD]">
                {activeLesson.teachSteps[teachIdx].highlightFormula}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            {teachIdx > 0 && (
              <button
                type="button"
                onClick={() => setTeachIdx(teachIdx - 1)}
                className="flex-1 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-xs font-extrabold"
              >
                Previous
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (teachIdx + 1 < activeLesson.teachSteps.length) {
                  setTeachIdx(teachIdx + 1);
                } else {
                  setStage('PRACTICE');
                }
              }}
              className="milo-tactile-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-5 py-3 text-sm font-extrabold text-white"
            >
              {teachIdx + 1 < activeLesson.teachSteps.length ? 'Next Step' : 'Start Practice'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STAGE 3: PRACTICE */}
      {stage === 'PRACTICE' && activeQuestion && (
        <div className="space-y-4">
          <WorkspaceTools
            questionPrompt={activeQuestion.prompt}
            lessonTitle={activeLesson.title}
            allowCalculator={activeQuestion.allowCalculator && activeLesson.allowCalculator}
            ixlUrl={activeLesson.ixlUrl}
            ixlSkillName={activeLesson.ixlSkillName}
            onSaveDrawing={onSaveDrawing}
          />

          {wrongCount >= 2 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3.5 text-xs">
              <span className="font-bold text-[#FCD34D]">
                Need extra reps? Try the direct IXL skill or tap Show Me How!
              </span>
              <a
                href={activeLesson.ixlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-extrabold text-[#34D399] underline"
              >
                Open {activeLesson.ixlSkillName} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}

          <QuestionBody
            question={activeQuestion}
            primary={primary}
            secondary={secondary}
            onPrimary={setPrimary}
            onSecondary={setSecondary}
            locked={feedback !== 'none'}
            allowHints={true}
            hintLevel={hintLevel}
            onShowHint={() => setHintLevel((h) => Math.min(2, h + 1))}
          />

          {feedback === 'none' ? (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowMeHowQ(activeQuestion)}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[#2563EB]/50 border-b-4 border-b-[#1D4ED8] bg-[var(--milo-surface)] px-4 py-3 text-xs font-extrabold text-[#60A5FA]"
              >
                <HelpCircle className="h-4 w-4" />
                Show Me How
              </button>
              <button
                type="button"
                disabled={!isAnswerReady}
                onClick={() => {
                  const ok = checkQuestionAnswer(activeQuestion, primary, secondary);
                  const alreadySeen = seenIds[activeQuestion.id];
                  setSeenIds((prev) => ({ ...prev, [activeQuestion.id]: true }));
                  if (ok) {
                    if (!alreadySeen) setFirstTryCorrect((c) => c + 1);
                    setFeedback('correct');
                  } else {
                    setWrongCount((w) => w + 1);
                    setFeedback('wrong');
                  }
                }}
                className="milo-tactile-btn flex-1 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-5 py-3.5 text-sm font-extrabold text-white disabled:opacity-40"
              >
                Check Answer
              </button>
            </div>
          ) : (
            <div
              className={`space-y-3 rounded-2xl border-2 p-4 ${
                feedback === 'correct'
                  ? 'border-[#10B981]/60 bg-[#10B981]/15'
                  : 'border-[#EF4444]/60 bg-[#EF4444]/15'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-extrabold">
                  {feedback === 'correct' ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-[#10B981]" />
                      <span>Spot on!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-[#EF4444]" />
                      <span>Correct Answer: {activeQuestion.correctAnswer}</span>
                    </>
                  )}
                </div>
                {feedback === 'wrong' && (
                  <button
                    type="button"
                    onClick={() => setShowMeHowQ(activeQuestion)}
                    className="text-xs font-extrabold text-[#60A5FA] underline"
                  >
                    See Steps
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  resetInputs();
                  if (practiceIdx + 1 < freshPractice.length) {
                    setPracticeIdx(practiceIdx + 1);
                  } else {
                    finishCurrentLesson();
                  }
                }}
                className="milo-tactile-btn w-full rounded-xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white"
              >
                {practiceIdx + 1 < freshPractice.length ? 'Continue' : 'Finish Lesson'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AssessmentRunner({
  session,
  allLessons,
  onCompleteAssessment,
  onSaveDrawing,
  onExit,
}: {
  session: Extract<ActivePlayerSession, { kind: 'assessment' }>;
  allLessons: LessonSpec[];
  onCompleteAssessment: (payload: {
    scorePercent: number;
    xpEarned: number;
    unitTestOutId?: number;
    unitMiniTestId?: number;
    isMilestones?: boolean;
    isPlacement?: boolean;
  }) => void;
  onSaveDrawing: (drawing: SavedDrawing) => void;
  onExit: () => void;
}) {
  const [freshQuestions] = useState<MathQuestion[]>(() =>
    generateFreshQuestions(session.questions)
  );
  const [idx, setIdx] = useState(0);
  const [primary, setPrimary] = useState('');
  const [secondary, setSecondary] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong' | 'skipped'>('none');
  const [correctCount, setCorrectCount] = useState(0);
  const [showMeHowQ, setShowMeHowQ] = useState<MathQuestion | null>(null);
  const [finishedPct, setFinishedPct] = useState<number | null>(null);

  const q = freshQuestions[idx];
  const matchingLesson = q ? allLessons.find((l) => l.id === q.lessonId) : undefined;

  if (!q || finishedPct !== null) {
    const pct = finishedPct ?? 100;
    return (
      <div className="mx-auto max-w-xl py-8">
        <div className="milo-card space-y-5 rounded-3xl p-6 text-center">
          <MiloMascotBubble
            mood={pct >= 80 ? 'CELEBRATING' : 'THINKING'}
            title={session.title}
            speech={
              session.unitTestOutId && pct >= 80
                ? `Score: ${pct}%! Unit tested out and mastered!`
                : session.isPlacement
                  ? `Placement complete (${pct}%)! Your personalized learning path is ready.`
                  : `Completed with ${pct}% (${correctCount}/${freshQuestions.length} correct)!`
            }
            size="lg"
          />
          <button
            type="button"
            onClick={onExit}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-5 py-3.5 text-sm font-extrabold text-white"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  const ready =
    primary.trim().length > 0 && (q.kind !== 'MULTI_PART' || secondary.trim().length > 0);

  const advanceNext = (finalCorrect = correctCount) => {
    setPrimary('');
    setSecondary('');
    setHintLevel(0);
    setFeedback('none');
    if (idx + 1 < freshQuestions.length) {
      setIdx(idx + 1);
    } else {
      const pct = Math.round((finalCorrect / freshQuestions.length) * 100);
      onCompleteAssessment({
        scorePercent: pct,
        xpEarned: 35 + finalCorrect * 8,
        unitTestOutId: session.unitTestOutId,
        unitMiniTestId: session.unitMiniTestId,
        isMilestones: session.isMilestones,
        isPlacement: session.isPlacement,
      });
      setFinishedPct(pct);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {!session.isGradedTest && showMeHowQ && (
        <ShowMeHowModal
          question={showMeHowQ}
          ixlUrl={matchingLesson?.ixlUrl}
          ixlSkillName={matchingLesson?.ixlSkillName}
          onClose={() => setShowMeHowQ(null)}
        />
      )}

      <div className="milo-card flex items-center gap-3 rounded-2xl px-4 py-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1 rounded-xl px-2 py-1 text-xs font-bold text-[var(--milo-text-secondary)]"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <ShinyProgressBar fraction={(idx + 1) / Math.max(1, freshQuestions.length)} />

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-1 text-xs font-extrabold text-purple-300">
          <Sparkles className="h-3.5 w-3.5" />
          {session.badgeText} {idx + 1}/{freshQuestions.length}
        </span>
      </div>

      <WorkspaceTools
        questionPrompt={q.prompt}
        lessonTitle={session.title}
        allowCalculator={q.allowCalculator && (matchingLesson?.allowCalculator ?? true)}
        ixlUrl={!session.isGradedTest ? matchingLesson?.ixlUrl : null}
        ixlSkillName={matchingLesson?.ixlSkillName}
        onSaveDrawing={onSaveDrawing}
      />

      <QuestionBody
        question={q}
        primary={primary}
        secondary={secondary}
        onPrimary={setPrimary}
        onSecondary={setSecondary}
        locked={feedback !== 'none'}
        allowHints={!session.isGradedTest}
        hintLevel={hintLevel}
        onShowHint={() => setHintLevel((h) => Math.min(2, h + 1))}
      />

      {feedback === 'none' ? (
        <div className="flex flex-wrap gap-3">
          {!session.isGradedTest && (
            <button
              type="button"
              onClick={() => setShowMeHowQ(q)}
              className="rounded-2xl border-2 border-[#2563EB]/50 border-b-4 border-b-[#1D4ED8] bg-[var(--milo-surface)] px-4 py-3 text-xs font-extrabold text-[#60A5FA]"
            >
              Show Me How
            </button>
          )}
          {session.isPlacement && (
            <button
              type="button"
              onClick={() => setFeedback('skipped')}
              className="rounded-2xl border-2 border-[var(--milo-border)] border-b-4 bg-[var(--milo-surface-elevated)] px-4 py-3 text-xs font-extrabold text-[var(--milo-text-secondary)] hover:border-amber-400"
            >
              I don&apos;t know
            </button>
          )}
          <button
            type="button"
            disabled={!ready}
            onClick={() => {
              const ok = checkQuestionAnswer(q, primary, secondary);
              if (ok) {
                setCorrectCount((c) => c + 1);
                setFeedback('correct');
              } else {
                setFeedback('wrong');
              }
            }}
            className="milo-tactile-btn flex-1 rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-5 py-3.5 text-sm font-extrabold text-white disabled:opacity-40"
          >
            Submit Answer
          </button>
        </div>
      ) : (
        <div
          className={`space-y-3 rounded-2xl border-2 p-4 ${
            feedback === 'correct'
              ? 'border-[#10B981]/60 bg-[#10B981]/15'
              : feedback === 'skipped'
                ? 'border-[#38BDF8]/50 bg-[#38BDF8]/10'
                : 'border-[#EF4444]/60 bg-[#EF4444]/15'
          }`}
        >
          <div className="text-sm font-extrabold">
            {feedback === 'correct'
              ? 'Correct!'
              : feedback === 'skipped'
                ? "Marked as 'I don't know' — Milo will teach this topic on your path!"
                : `Answer: ${q.correctAnswer}`}
          </div>
          <button
            type="button"
            onClick={() => advanceNext(correctCount)}
            className="milo-tactile-btn w-full rounded-xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white"
          >
            {idx + 1 < freshQuestions.length ? 'Next Question' : 'Finish & Save Score'}
          </button>
        </div>
      )}
    </div>
  );
}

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
    <div className="milo-card rounded-3xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-blue-500/40 bg-blue-500/15 px-3 py-1 text-[11px] font-extrabold text-blue-300">
          {question.standardCode}
        </span>
        {allowHints && hintLevel < 2 && !locked && (
          <button
            type="button"
            onClick={onShowHint}
            className="text-xs font-extrabold text-amber-300 hover:underline"
          >
            {hintLevel === 0 ? 'Need a Hint?' : 'Show Second Hint'}
          </button>
        )}
      </div>

      <h3 className="text-base leading-relaxed font-bold sm:text-lg">{question.prompt}</h3>

      {hintLevel >= 1 && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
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
                className={`rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition ${
                  selected
                    ? 'border-blue-400 bg-blue-500/20 text-white'
                    : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] hover:border-blue-400/50'
                }`}
              >
                <span className="mr-2.5 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-800 text-xs font-extrabold text-slate-300">
                  {String.fromCharCode(65 + idx)}
                </span>
                {choice}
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
          className="font-mono-math w-full rounded-2xl border-2 border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-sm font-bold focus:border-blue-400 focus:outline-none"
        />
      )}

      {question.kind === 'MULTI_PART' && question.secondaryPrompt && (
        <div className="border-t border-[var(--milo-border)] pt-4 space-y-2.5">
          <div className="text-sm font-bold">{question.secondaryPrompt}</div>
          {question.secondaryChoices.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {question.secondaryChoices.map((ch, idx) => (
                <button
                  key={`${ch}_${idx}`}
                  type="button"
                  disabled={locked}
                  onClick={() => onSecondary(ch)}
                  className={`rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition ${
                    secondary === ch
                      ? 'border-purple-400 bg-purple-500/20 text-white'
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
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-blue-500/40 bg-[var(--milo-surface)] p-5 shadow-2xl space-y-4">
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
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-extrabold text-white">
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
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500"
            >
              Practice {ixlSkillName || 'on IXL'}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-2xl bg-blue-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-blue-500"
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

  const hasPretest = (activeLesson?.pretestQuestions.length || 0) > 0;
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

  const practicePool = activeLesson
    ? [activeLesson.guidedQuestion, ...activeLesson.practiceQuestions]
    : [];

  const [primary, setPrimary] = useState('');
  const [secondary, setSecondary] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [wrongCount, setWrongCount] = useState(0);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [seenIds, setSeenIds] = useState<Record<string, boolean>>({});
  const [showMeHowQ, setShowMeHowQ] = useState<MathQuestion | null>(null);
  const [doneSummary, setDoneSummary] = useState<{ xp: number; stars: number } | null>(null);

  // Auto-step Watch-First example
  useEffect(() => {
    if (stage !== 'WATCH' || !watchPlaying || !activeLesson) return;
    if (watchRevealed >= activeLesson.watchExampleSteps.length) {
      return;
    }
    const timer = setTimeout(() => setWatchRevealed((c) => c + 1), 2800);
    return () => clearTimeout(timer);
  }, [stage, watchPlaying, watchRevealed, activeLesson]);

  if (!activeLesson) {
    return null;
  }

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
    const acc = customAcc ?? Math.min(1, firstTryCorrect / Math.max(1, practicePool.length));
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
        <div className="milo-card rounded-3xl p-6 text-center space-y-5">
          <MiloMascotBubble
            mood="CELEBRATING"
            title={isDaily ? 'Daily Goal Crushed!' : 'Lesson Complete!'}
            speech={`Awesome work on ${activeLesson.title}! Your streak & gems are safely updated in cookies.`}
            size="lg"
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-3">
              <div className="text-2xl font-extrabold text-emerald-300">+{doneSummary.xp} XP</div>
              <div className="text-xs font-bold text-[var(--milo-text-muted)]">Earned</div>
            </div>
            <div className="rounded-2xl border border-amber-500/40 bg-amber-500/15 p-3">
              <div className="text-2xl font-extrabold text-amber-300">
                {'★'.repeat(doneSummary.stars)}
              </div>
              <div className="text-xs font-bold text-[var(--milo-text-muted)]">Mastery Stars</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="milo-tactile-btn w-full rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#047857] hover:bg-emerald-500"
          >
            Back to Learning Path
          </button>
        </div>
      </div>
    );
  }

  const stageLabel =
    stage === 'PRETEST' || stage === 'PRETEST_RESULT'
      ? `3-Q Pretest (${preIdx + 1}/${activeLesson.pretestQuestions.length})`
      : stage === 'WATCH'
        ? 'Watch First'
        : stage === 'TEACH'
          ? `Learn (${teachIdx + 1}/${Math.max(1, activeLesson.teachSteps.length)})`
          : `Practice (${practiceIdx + 1}/${practicePool.length})`;

  const activeQuestion =
    stage === 'PRETEST'
      ? activeLesson.pretestQuestions[preIdx]
      : stage === 'PRACTICE'
        ? practicePool[practiceIdx]
        : null;

  const isAnswerReady = activeQuestion
    ? primary.trim().length > 0 &&
      (activeQuestion.kind !== 'MULTI_PART' || secondary.trim().length > 0)
    : false;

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

      {/* Single Crisp Top Header Pill */}
      <div className="milo-card flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-[var(--milo-text-secondary)] hover:bg-[var(--milo-surface-elevated)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Exit
        </button>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-blue-500/40 bg-blue-500/15 px-3 py-1 text-xs font-extrabold text-blue-300">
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

        <span className="text-xs font-bold text-[var(--milo-text-muted)]">
          {lessons.length > 1
            ? `Lesson ${lessonIdx + 1}/${lessons.length}`
            : activeLesson.standardCode}
        </span>
      </div>

      {/* STAGE 0: PRETEST */}
      {stage === 'PRETEST' && activeQuestion && (
        <div className="space-y-4">
          <MiloMascotBubble
            mood="HYPED"
            title={`3-Question Pretest (${preIdx + 1}/${activeLesson.pretestQuestions.length})`}
            speech={`Score 3/3 on "${activeLesson.title}" to skip ahead with 3★ & +25 Gems, or tap Teach Me below if this is brand new!`}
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
                className="milo-tactile-btn w-full rounded-2xl bg-purple-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#6d28d9] disabled:opacity-40 hover:bg-purple-500"
              >
                Check Pretest Answer
              </button>
              <button
                type="button"
                onClick={jumpToTeach}
                className="milo-tactile-btn w-full rounded-2xl border border-blue-500/50 bg-blue-500/15 px-5 py-3 text-sm font-extrabold text-blue-300 hover:bg-blue-500/25"
              >
                I don&apos;t know this yet — Teach me!
              </button>
            </div>
          ) : (
            <div
              className={`rounded-2xl border p-4 space-y-3 ${
                feedback === 'correct'
                  ? 'border-emerald-500/50 bg-emerald-500/15'
                  : 'border-amber-500/50 bg-amber-500/15'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-extrabold">
                {feedback === 'correct' ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    <span>Correct!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-amber-400" />
                    <span>Answer: {activeQuestion.correctAnswer}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  resetInputs();
                  if (preIdx + 1 < activeLesson.pretestQuestions.length) {
                    setPreIdx(preIdx + 1);
                  } else {
                    setStage('PRETEST_RESULT');
                  }
                }}
                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-blue-500"
              >
                {preIdx + 1 < activeLesson.pretestQuestions.length
                  ? 'Next Pretest Question'
                  : 'See Pretest Result'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* STAGE 0.2: PRETEST RESULT */}
      {stage === 'PRETEST_RESULT' && (
        <div className="milo-card rounded-3xl p-6 space-y-4">
          <MiloMascotBubble
            mood={preCorrect >= 3 ? 'CELEBRATING' : 'TEACHING'}
            title={`Pretest Result: ${preCorrect}/${activeLesson.pretestQuestions.length}`}
            speech={
              preCorrect >= 3
                ? 'Perfect 3/3! You already know this — skip ahead with 3★ & +25 Bonus Gems!'
                : 'Nice warm-up! Let’s walk through a quick Watch-First example together.'
            }
          />
          {preCorrect >= 3 ? (
            <button
              type="button"
              onClick={() => finishCurrentLesson(3, 1.0, 25)}
              className="milo-tactile-btn w-full rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#047857]"
            >
              Claim 3★ &amp; +25 Gems — Skip Lesson!
            </button>
          ) : (
            <button
              type="button"
              onClick={jumpToTeach}
              className="milo-tactile-btn w-full rounded-2xl bg-blue-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#1d4ed8]"
            >
              Start Guided Lesson
            </button>
          )}
        </div>
      )}

      {/* STAGE 1: WATCH-FIRST WORKED EXAMPLE */}
      {stage === 'WATCH' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-blue-400 uppercase">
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
                className="inline-flex items-center gap-1 rounded-full border border-emerald-500/50 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300"
              >
                IXL <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <MiloMascotBubble
            mood="TEACHING"
            title={activeLesson.title}
            speech="Watch how Milo breaks this problem down step-by-step before you try!"
            size="sm"
          />

          <div className="space-y-2.5">
            {activeLesson.watchExampleSteps.slice(0, watchRevealed).map((step, i) => (
              <div
                key={i}
                className={`milo-card rounded-2xl p-4 border ${
                  i === watchRevealed - 1 ? 'border-blue-500/70 bg-blue-500/10' : ''
                }`}
              >
                <div className="font-mono-math text-sm font-extrabold text-blue-300">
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
            className="milo-tactile-btn w-full rounded-2xl bg-blue-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#1d4ed8] hover:bg-blue-500"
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

          <div className="milo-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-blue-400 uppercase">
              <BookOpen className="h-4 w-4" />
              Concept {teachIdx + 1} of {activeLesson.teachSteps.length}
            </div>
            <h3 className="text-lg font-extrabold">{activeLesson.teachSteps[teachIdx].headline}</h3>
            <p className="text-sm leading-relaxed text-[var(--milo-text-secondary)]">
              {activeLesson.teachSteps[teachIdx].body}
            </p>
            {activeLesson.teachSteps[teachIdx].highlightFormula && (
              <div className="font-mono-math rounded-2xl border border-blue-500/40 bg-blue-500/15 p-3.5 text-center text-sm font-extrabold text-blue-200">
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
              className="milo-tactile-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#047857] hover:bg-emerald-500"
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
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs">
              <span className="font-bold text-amber-200">
                Need extra reps? Try the direct IXL skill or tap Show Me How!
              </span>
              <a
                href={activeLesson.ixlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-extrabold text-emerald-300 underline"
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
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-blue-500/50 bg-[var(--milo-surface)] px-4 py-3 text-xs font-extrabold text-blue-300 hover:bg-blue-500/15"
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
                className="milo-tactile-btn flex-1 rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#047857] disabled:opacity-40 hover:bg-emerald-500"
              >
                Check Answer
              </button>
            </div>
          ) : (
            <div
              className={`rounded-2xl border p-4 space-y-3 ${
                feedback === 'correct'
                  ? 'border-emerald-500/50 bg-emerald-500/15'
                  : 'border-rose-500/50 bg-rose-500/15'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-extrabold">
                  {feedback === 'correct' ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      <span>Spot on!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-rose-400" />
                      <span>Correct Answer: {activeQuestion.correctAnswer}</span>
                    </>
                  )}
                </div>
                {feedback === 'wrong' && (
                  <button
                    type="button"
                    onClick={() => setShowMeHowQ(activeQuestion)}
                    className="text-xs font-extrabold text-blue-300 underline"
                  >
                    See Steps
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  resetInputs();
                  if (practiceIdx + 1 < practicePool.length) {
                    setPracticeIdx(practiceIdx + 1);
                  } else {
                    finishCurrentLesson();
                  }
                }}
                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-blue-500"
              >
                {practiceIdx + 1 < practicePool.length ? 'Continue' : 'Finish Lesson'}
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
  }) => void;
  onSaveDrawing: (drawing: SavedDrawing) => void;
  onExit: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [primary, setPrimary] = useState('');
  const [secondary, setSecondary] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [correctCount, setCorrectCount] = useState(0);
  const [showMeHowQ, setShowMeHowQ] = useState<MathQuestion | null>(null);
  const [finishedPct, setFinishedPct] = useState<number | null>(null);

  const q = session.questions[idx];
  const matchingLesson = q ? allLessons.find((l) => l.id === q.lessonId) : undefined;

  if (!q || finishedPct !== null) {
    const pct = finishedPct ?? 100;
    return (
      <div className="mx-auto max-w-xl py-8">
        <div className="milo-card rounded-3xl p-6 text-center space-y-5">
          <MiloMascotBubble
            mood={pct >= 80 ? 'CELEBRATING' : 'THINKING'}
            title={session.title}
            speech={
              session.unitTestOutId && pct >= 80
                ? `Score: ${pct}%! Unit tested out and mastered!`
                : `Completed with ${pct}% (${correctCount}/${session.questions.length} correct)!`
            }
            size="lg"
          />
          <button
            type="button"
            onClick={onExit}
            className="milo-tactile-btn w-full rounded-2xl bg-blue-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#1d4ed8]"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  const ready =
    primary.trim().length > 0 && (q.kind !== 'MULTI_PART' || secondary.trim().length > 0);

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

      <div className="milo-card flex items-center justify-between gap-2 rounded-2xl px-4 py-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-[var(--milo-text-secondary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Exit
        </button>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-1 text-xs font-extrabold text-purple-300">
          <Sparkles className="h-3.5 w-3.5" />
          {session.badgeText} • {idx + 1}/{session.questions.length}
        </span>
        <span className="text-xs font-bold text-emerald-400">{correctCount} ✓</span>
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
        <div className="flex gap-3">
          {!session.isGradedTest && (
            <button
              type="button"
              onClick={() => setShowMeHowQ(q)}
              className="rounded-2xl border border-blue-500/50 bg-[var(--milo-surface)] px-4 py-3 text-xs font-extrabold text-blue-300"
            >
              Show Me How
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
            className="milo-tactile-btn flex-1 rounded-2xl bg-blue-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#1d4ed8] disabled:opacity-40"
          >
            Submit Answer
          </button>
        </div>
      ) : (
        <div
          className={`rounded-2xl border p-4 space-y-3 ${
            feedback === 'correct'
              ? 'border-emerald-500/50 bg-emerald-500/15'
              : 'border-rose-500/50 bg-rose-500/15'
          }`}
        >
          <div className="text-sm font-extrabold">
            {feedback === 'correct' ? 'Correct!' : `Answer: ${q.correctAnswer}`}
          </div>
          <button
            type="button"
            onClick={() => {
              const totalRight = correctCount;
              setPrimary('');
              setSecondary('');
              setHintLevel(0);
              setFeedback('none');
              if (idx + 1 < session.questions.length) {
                setIdx(idx + 1);
              } else {
                const pct = Math.round((totalRight / session.questions.length) * 100);
                onCompleteAssessment({
                  scorePercent: pct,
                  xpEarned: 35 + totalRight * 8,
                  unitTestOutId: session.unitTestOutId,
                  unitMiniTestId: session.unitMiniTestId,
                  isMilestones: session.isMilestones,
                });
                setFinishedPct(pct);
              }
            }}
            className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-extrabold text-white"
          >
            {idx + 1 < session.questions.length ? 'Next Question' : 'Finish & Save Score'}
          </button>
        </div>
      )}
    </div>
  );
}

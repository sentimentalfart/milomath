import { useMemo, useState } from 'react';
import { CheckCircle2, Flame, Gem, HeartHandshake, XCircle } from 'lucide-react';
import { checkQuestionAnswer } from '../engine/answerChecker';
import { generateFreshQuestions } from '../engine/dynamicQuestions';
import type { MathQuestion } from '../types/models';

function buildFallbackPool(): MathQuestion[] {
  const mk = (id: string, prompt: string, ans: string, choices: string[]): MathQuestion => ({
    id,
    unitId: 1,
    lessonId: 'arcade_mix',
    standardCode: 'MATH.FLUENCY',
    domain: 'NUMERICAL_REASONING',
    prompt,
    kind: 'MULTIPLE_CHOICE',
    choices,
    correctAnswer: ans,
    secondaryChoices: [],
    hint1: 'Break the numbers into friendly parts and double-check your sign.',
    hint2: `The correct value is close to ${ans}.`,
    stepByStepExplanation: [`Compute step by step carefully to get ${ans}.`],
    visualType: 'NONE',
    visualConfig: {},
    points: 10,
    allowCalculator: false,
  });

  const a1 = 12 + Math.floor(Math.random() * 14);
  const b1 = 6 + Math.floor(Math.random() * 9);
  const a2 = 4 + Math.floor(Math.random() * 8);
  const x2 = 3 + Math.floor(Math.random() * 7);
  const b2 = 3 + Math.floor(Math.random() * 9);
  return [
    mk('fb1', `What is ${a1} × ${b1}?`, String(a1 * b1), [
      String(a1 * b1),
      String(a1 * b1 + 6),
      String(a1 * b1 - 4),
      String((a1 + 1) * b1),
    ]),
    mk('fb2', `Solve for x: ${a2}x + ${b2} = ${a2 * x2 + b2}`, String(x2), [
      String(x2),
      String(x2 + 2),
      String(Math.max(1, x2 - 1)),
      String(x2 + 4),
    ]),
    mk('fb3', `Find 25% of ${80 + a2 * 4}`, String((80 + a2 * 4) / 4), [
      String((80 + a2 * 4) / 4),
      String((80 + a2 * 4) / 2),
      String((80 + a2 * 4) / 5),
      String((80 + a2 * 4) / 4 + 5),
    ]),
    mk('fb4', `Evaluate: -${a1} + ${b1 + 15}`, String(-a1 + b1 + 15), [
      String(-a1 + b1 + 15),
      String(a1 + b1 + 15),
      String(-a1 + b1 + 11),
      String(-a1 - b1),
    ]),
    mk('fb5', `What is ${a2 * 12} ÷ ${a2}?`, '12', ['12', '10', '14', '16']),
  ];
}

function pickFreshBatch(pool: MathQuestion[], count: number): MathQuestion[] {
  const usable = pool.filter((q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT');
  const source = usable.length >= 5 ? usable : buildFallbackPool();
  const randomized = generateFreshQuestions(source);
  const picked: MathQuestion[] = [];
  for (let i = 0; i < count; i += 1) {
    picked.push(randomized[Math.floor(Math.random() * randomized.length)]);
  }
  return generateFreshQuestions(picked);
}

export function MathReviveGate({
  questionPool,
  requiredCount = 5,
  reasonTitle,
  subtitle = 'Solve 5 fresh math problems to revive right where you left off!',
  onReviveComplete,
  onGiveUp,
}: {
  questionPool: MathQuestion[];
  requiredCount?: number;
  reasonTitle: string;
  subtitle?: string;
  onReviveComplete: (stats: {
    solvedCount: number;
    attemptsCount: number;
    earnedGems: number;
    earnedXp: number;
  }) => void;
  onGiveUp?: () => void;
}) {
  const [queue, setQueue] = useState<MathQuestion[]>(() =>
    pickFreshBatch(questionPool, requiredCount + 6)
  );
  const [cursor, setCursor] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');

  const current = useMemo(() => queue[cursor] || queue[0], [queue, cursor]);

  const submitAnswer = (chosen?: string) => {
    const submitted = (chosen ?? inputVal).trim();
    if (!submitted || feedback !== 'none' || !current) return;
    setAttemptsCount((c) => c + 1);
    const ok = checkQuestionAnswer(current, submitted);
    if (ok) {
      setFeedback('correct');
    } else {
      setFeedback('wrong');
    }
  };

  const handleContinue = () => {
    const nextSolved = feedback === 'correct' ? solvedCount + 1 : solvedCount;
    if (nextSolved >= requiredCount) {
      onReviveComplete({
        solvedCount: nextSolved,
        attemptsCount,
        earnedGems: 15,
        earnedXp: 35,
      });
      return;
    }

    if (feedback === 'correct') {
      setSolvedCount(nextSolved);
    } else {
      // Append a newly randomized replacement so answers can never be brute-forced
      const [extra] = pickFreshBatch(questionPool, 1);
      setQueue((prev) => [...prev, extra]);
    }

    const nextIdx = cursor + 1;
    if (nextIdx >= queue.length) {
      const [extra] = pickFreshBatch(questionPool, 2);
      setQueue((prev) => [...prev, extra]);
    }
    setCursor(nextIdx);
    setInputVal('');
    setFeedback('none');
  };

  const pct = Math.round((solvedCount / requiredCount) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md">
      <div className="milo-card w-full max-w-lg space-y-4 rounded-3xl border-[#F59E0B]/60 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-[11px] font-extrabold text-amber-300 uppercase">
              <Flame className="h-3.5 w-3.5" />
              5-Question Math Revive
            </div>
            <h2 className="mt-2 text-lg font-extrabold sm:text-xl">{reasonTitle}</h2>
            <p className="mt-0.5 text-xs text-[var(--milo-text-secondary)]">{subtitle}</p>
          </div>
          <div className="rounded-2xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-center">
            <div className="font-mono-math text-sm font-extrabold text-cyan-300">
              {solvedCount}/{requiredCount}
            </div>
            <div className="text-[10px] font-bold text-cyan-200">SOLVED</div>
          </div>
        </div>

        {/* Shiny Progress Bar */}
        <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-900">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#10B981] transition-all duration-300"
            style={{ width: `${Math.max(6, pct)}%` }}
          />
        </div>

        {/* Question Card */}
        {current && (
          <div className="space-y-3 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-4">
            <div className="flex items-center justify-between text-[11px] font-extrabold text-[#38BDF8]">
              <span>{current.standardCode}</span>
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Gem className="h-3 w-3" /> +15 Gems on Revive
              </span>
            </div>
            <p className="text-base leading-snug font-extrabold">{current.prompt}</p>

            {current.choices.length > 0 ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {current.choices.map((choice, idx) => {
                  const chosen = inputVal === choice;
                  return (
                    <button
                      key={`${current.id}_${idx}`}
                      type="button"
                      disabled={feedback !== 'none'}
                      onClick={() => {
                        setInputVal(choice);
                        submitAnswer(choice);
                      }}
                      className={`milo-tactile-btn rounded-xl border-2 border-b-4 px-3.5 py-2.5 text-left text-xs font-extrabold transition ${
                        chosen
                          ? 'border-[#2563EB] bg-[#2563EB]/25 text-white'
                          : 'border-[var(--milo-border)] bg-[var(--milo-surface)] hover:border-[#38BDF8]'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}. {choice}
                    </button>
                  );
                })}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitAnswer();
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={inputVal}
                  disabled={feedback !== 'none'}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder="Type your answer..."
                  autoFocus
                  className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3.5 py-2.5 text-sm font-bold"
                />
                <button
                  type="submit"
                  disabled={!inputVal.trim() || feedback !== 'none'}
                  className="milo-tactile-btn rounded-xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-45"
                >
                  Check
                </button>
              </form>
            )}
          </div>
        )}

        {feedback !== 'none' && (
          <div
            className={`space-y-2 rounded-2xl border p-3.5 text-xs ${
              feedback === 'correct'
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                : 'border-rose-500/50 bg-rose-500/15 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2 font-extrabold">
              {feedback === 'correct' ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Spot on! ({solvedCount + 1}/{requiredCount})
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-rose-400" />
                  Correct answer: {current?.correctAnswer}. Here&apos;s why + another fresh problem:
                </>
              )}
            </div>
            {feedback === 'wrong' && current?.stepByStepExplanation?.[0] && (
              <p className="text-[11px] opacity-90">{current.stepByStepExplanation[0]}</p>
            )}
            <button
              type="button"
              onClick={handleContinue}
              className="milo-tactile-btn mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2.5 text-xs font-extrabold text-white"
            >
              <HeartHandshake className="h-4 w-4" />
              {feedback === 'correct' && solvedCount + 1 >= requiredCount
                ? 'Revive Now! (+15 💎)'
                : 'Next Problem'}
            </button>
          </div>
        )}

        {onGiveUp && feedback === 'none' && (
          <button
            type="button"
            onClick={onGiveUp}
            className="w-full rounded-xl border border-[var(--milo-border)] py-2 text-xs font-bold text-[var(--milo-text-muted)] hover:border-slate-500"
          >
            End Run &amp; Bank Current Score
          </button>
        )}
      </div>
    </div>
  );
}

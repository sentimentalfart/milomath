import { useState } from 'react';
import { Sparkles, X, Play, RotateCcw } from 'lucide-react';
import {
  recommendGamesFromQuiz,
  type GameQuizAnswers,
  type QuizRecommendation,
} from '../engine/arcadeCatalog';

const QUESTIONS: {
  key: keyof GameQuizAnswers;
  title: string;
  options: { value: string; label: string; sub: string; emoji: string }[];
}[] = [
  {
    key: 'mood',
    title: 'What kind of game are you in the mood for?',
    options: [
      {
        value: 'action',
        label: 'Fast Arena & Action',
        sub: 'Agar.io, Slither, Survivors, Space',
        emoji: '⚡',
      },
      {
        value: 'puzzle',
        label: 'Brainy Puzzles & Logic',
        sub: '2048, Sudoku, Bridges, Tetris',
        emoji: '🧩',
      },
      {
        value: 'sports_racing',
        label: 'Sports, Racing & 3D',
        sub: 'OutRun, Mini Golf, Pool, 3D Racers',
        emoji: '🏎️',
      },
      {
        value: 'strategy_board',
        label: 'Strategy & Board',
        sub: 'Chess, Checkers, Drop Four, Go',
        emoji: '♟️',
      },
    ],
  },
  {
    key: 'social',
    title: 'Who do you want to play against?',
    options: [
      {
        value: 'online_bots',
        label: 'Online Players + AI Bots',
        sub: 'Real classmates & optional smart bots',
        emoji: '🌐',
      },
      {
        value: 'solo_bots',
        label: 'Solo vs Smart AI Bots',
        sub: 'Instant offline action at your pace',
        emoji: '🤖',
      },
      {
        value: 'either',
        label: 'Surprise Me (Anything Great)',
        sub: 'Best match across all 116 games',
        emoji: '🎲',
      },
    ],
  },
  {
    key: 'pace',
    title: 'How fast should rounds feel?',
    options: [
      {
        value: 'fast_reflex',
        label: 'Fast & High Adrenaline',
        sub: 'Quick dodges, boosts & survival',
        emoji: '🚀',
      },
      {
        value: 'chill_brain',
        label: 'Thoughtful & Relaxed',
        sub: 'Plan moves cleanly with no rush',
        emoji: '🧠',
      },
      {
        value: 'physics_3d',
        label: '3D & Physics Playgrounds',
        sub: 'Pinball, marbles, cars & grapples',
        emoji: '🔮',
      },
    ],
  },
  {
    key: 'style',
    title: 'Which vibe do you like best?',
    options: [
      {
        value: 'modern_arena',
        label: 'Modern Arenas & New Hits',
        sub: 'Live multiplayer & newest releases',
        emoji: '✨',
      },
      {
        value: 'retro_classic',
        label: 'Retro Arcade Classics',
        sub: 'Pac-Man, Dino Run, Asteroids, Frogger',
        emoji: '🕹️',
      },
      {
        value: 'number_logic',
        label: 'Numbers & Pattern Mastery',
        sub: 'KenKen, 2048, Minesweeper, Nonograms',
        emoji: '🔢',
      },
    ],
  },
];

const DEFAULT_ANSWERS: GameQuizAnswers = {
  mood: 'action',
  social: 'online_bots',
  pace: 'fast_reflex',
  style: 'modern_arena',
};

export function GameFinderQuizModal({
  onClose,
  onSelectGame,
}: {
  onClose: () => void;
  onSelectGame: (gameId: string) => void;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<GameQuizAnswers>(DEFAULT_ANSWERS);
  const [results, setResults] = useState<QuizRecommendation[] | null>(null);

  const handleChoose = (val: string) => {
    const q = QUESTIONS[step];
    const nextAnswers = { ...answers, [q.key]: val } as GameQuizAnswers;
    setAnswers(nextAnswers);
    if (step + 1 < QUESTIONS.length) {
      setStep(step + 1);
    } else {
      setResults(recommendGamesFromQuiz(nextAnswers));
    }
  };

  const handleReset = () => {
    setStep(0);
    setResults(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="milo-card relative w-full max-w-xl rounded-3xl border-cyan-400/50 bg-[#0b132b] p-6 shadow-2xl">
        <button
          type="button"
          aria-label="Close Game Finder Quiz"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {!results ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-cyan-400 uppercase">
              <Sparkles className="h-4 w-4" />
              Game Finder Quiz • Question {step + 1} of {QUESTIONS.length}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all"
                style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>
            <h2 className="text-lg font-extrabold text-white">{QUESTIONS[step].title}</h2>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {QUESTIONS[step].options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleChoose(opt.value)}
                  className="flex items-start gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/80 p-3.5 text-left transition hover:border-sky-400 hover:bg-slate-800"
                >
                  <span className="text-2xl" aria-hidden="true">
                    {opt.emoji}
                  </span>
                  <div>
                    <div className="text-sm font-extrabold text-slate-100">{opt.label}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{opt.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-emerald-400 uppercase">
                  <Sparkles className="h-4 w-4" /> Top Matches Out of 116 Games
                </div>
                <h2 className="text-lg font-extrabold text-white">Your Recommended Games</h2>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Retake
              </button>
            </div>

            <div className="grid max-h-[55vh] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {results.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col justify-between gap-2.5 rounded-2xl border border-slate-700/80 bg-slate-900/90 p-3.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
                        {rec.matchPercent}% Match
                      </span>
                      {rec.isBotOnline && (
                        <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-extrabold text-cyan-300">
                          Online + Bots
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 text-sm font-extrabold text-white">
                      <span>{rec.emoji}</span>
                      <span className="truncate">{rec.title}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{rec.reason}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectGame(rec.id);
                      onClose();
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-sky-500 py-2 text-xs font-extrabold text-slate-950 hover:bg-sky-400"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" /> Play Now
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

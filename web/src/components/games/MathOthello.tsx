import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Crown,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { fetchGameLeaderboard } from '../../engine/apiClient';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import type { MiloRealtimeClient } from '../../engine/realtimeClient';
import { soundFx } from '../../engine/soundFx';
import type {
  GameLeaderboardEntry,
  MathQuestion,
  OthelloRoomState,
  OthelloRoomSummary,
} from '../../types/models';

const DIRS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

const WEIGHTS = [
  100, -20, 10, 5, 5, 10, -20, 100, -20, -50, -2, -2, -2, -2, -50, -20, 10, -2, 5, 1, 1, 5, -2, 10,
  5, -2, 1, 0, 0, 1, -2, 5, 5, -2, 1, 0, 0, 1, -2, 5, 10, -2, 5, 1, 1, 5, -2, 10, -20, -50, -2, -2,
  -2, -2, -50, -20, 100, -20, 10, 5, 5, 10, -20, 100,
];

function createInitialBoard(): number[] {
  const b = Array(64).fill(0);
  b[27] = 2;
  b[28] = 1;
  b[35] = 1;
  b[36] = 2;
  return b;
}

function getFlips(board: number[], idx: number, color: 1 | 2): number[] {
  if (idx < 0 || idx >= 64 || board[idx] !== 0) return [];
  const opp = color === 1 ? 2 : 1;
  const r0 = Math.floor(idx / 8);
  const c0 = idx % 8;
  const flips: number[] = [];
  for (const [dr, dc] of DIRS) {
    let r = r0 + dr;
    let c = c0 + dc;
    const line: number[] = [];
    while (r >= 0 && r < 8 && c >= 0 && c < 8 && board[r * 8 + c] === opp) {
      line.push(r * 8 + c);
      r += dr;
      c += dc;
    }
    if (line.length > 0 && r >= 0 && r < 8 && c >= 0 && c < 8 && board[r * 8 + c] === color) {
      flips.push(...line);
    }
  }
  return flips;
}

function getLegalMoves(board: number[], color: 1 | 2): Map<number, number[]> {
  const map = new Map<number, number[]>();
  for (let i = 0; i < 64; i += 1) {
    const flips = getFlips(board, i, color);
    if (flips.length > 0) map.set(i, flips);
  }
  return map;
}

function chooseBotMove(
  board: number[],
  color: 1 | 2,
  diff: 'easy' | 'medium' | 'hard'
): number | null {
  const legal = Array.from(getLegalMoves(board, color).entries());
  if (legal.length === 0) return null;
  if (diff === 'easy') {
    return legal[Math.floor(Math.random() * legal.length)][0];
  }
  let bestIdx = legal[0][0];
  let bestScore = -99999;
  for (const [idx, flips] of legal) {
    const score = WEIGHTS[idx] + flips.length * (diff === 'hard' ? 2 : 4);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  }
  return bestIdx;
}

export function MathOthello({
  questionPool,
  userGems,
  currentUserId,
  gamerTag,
  difficultyLabel,
  authToken,
  realtime,
  initialOthelloRooms = [],
  onSpendGems,
  onMathSolved,
  onCreditRewards,
  onExit,
}: {
  questionPool: MathQuestion[];
  userGems: number;
  currentUserId: number;
  gamerTag: string;
  difficultyLabel: string;
  authToken: string | null;
  realtime: MiloRealtimeClient;
  initialOthelloRooms?: OthelloRoomSummary[];
  onSpendGems: (amount: number, reason: string) => Promise<void>;
  onMathSolved?: (count?: number) => void;
  onCreditRewards: (payload: {
    score: number;
    revivesCompleted: number;
    earnedXp: number;
    earnedGems: number;
  }) => Promise<void>;
  onExit: () => void;
}) {
  const [playMode, setPlayMode] = useState<'bot' | 'pass' | 'online'>('bot');
  const [botDifficulty, setBotDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [board, setBoard] = useState<number[]>(() => createInitialBoard());
  const [turn, setTurn] = useState<1 | 2>(1);
  const [moveCount, setMoveCount] = useState(0);
  const [lastMove, setLastMove] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState('Black moves first! Tap a glowing square.');
  const [gameEnded, setGameEnded] = useState(false);
  const [hintCell, setHintCell] = useState<number | null>(null);

  // Math Flip Gate state (fires every 3 moves or when claiming a corner)
  const [pendingCell, setPendingCell] = useState<number | null>(null);
  const [gateQuestion, setGateQuestion] = useState<MathQuestion | null>(null);
  const [gateInput, setGateInput] = useState('');
  const [gateFeedback, setGateFeedback] = useState<string | null>(null);
  const [mathBoostsEarned, setMathBoostsEarned] = useState(0);

  // Online tables + Leaderboard
  const [onlineRooms, setOnlineRooms] = useState<OthelloRoomSummary[]>(initialOthelloRooms);
  const [activeOnline, setActiveOnline] = useState<OthelloRoomState | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [leaderboard, setLeaderboard] = useState<GameLeaderboardEntry[]>([]);

  useEffect(() => {
    if (!authToken) return;
    fetchGameLeaderboard(authToken, 'math_othello')
      .then(setLeaderboard)
      .catch(() => {});
  }, [authToken]);

  useEffect(() => {
    realtime.send({ type: 'othello:list' });
    const unsub = realtime.subscribe((ev) => {
      if (ev.type === 'othello:list' && Array.isArray(ev.rooms)) {
        setOnlineRooms(ev.rooms as OthelloRoomSummary[]);
      } else if (ev.type === 'othello:state' && ev.room) {
        const rm = ev.room as OthelloRoomState;
        setActiveOnline(rm);
        setOnlineError(null);
      } else if (ev.type === 'othello:error' && typeof ev.error === 'string') {
        setOnlineError(ev.error);
      }
    });
    return () => {
      unsub();
    };
  }, [realtime]);

  const effectiveBoard = playMode === 'online' && activeOnline ? activeOnline.board : board;
  const effectiveTurn: 1 | 2 = playMode === 'online' && activeOnline ? activeOnline.turn : turn;
  const effectiveLastMove =
    playMode === 'online' && activeOnline ? activeOnline.lastMove : lastMove;

  const { blackCount, whiteCount } = useMemo(() => {
    let b = 0;
    let w = 0;
    for (const c of effectiveBoard) {
      if (c === 1) b += 1;
      else if (c === 2) w += 1;
    }
    return { blackCount: b, whiteCount: w };
  }, [effectiveBoard]);

  const legalMoves = useMemo(
    () => getLegalMoves(effectiveBoard, effectiveTurn),
    [effectiveBoard, effectiveTurn]
  );

  const pickFreshQuestion = useCallback((): MathQuestion => {
    const usable = questionPool.filter(
      (q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT'
    );
    const chosen = usable[Math.floor(Math.random() * usable.length)] || questionPool[0];
    return generateFreshQuestions([chosen])[0];
  }, [questionPool]);

  const finishOfflineGame = useCallback(
    (finalBoard: number[]) => {
      let b = 0;
      let w = 0;
      for (const c of finalBoard) {
        if (c === 1) b += 1;
        else if (c === 2) w += 1;
      }
      setGameEnded(true);
      const playerWon = b > w;
      const runScore = b * 25 + (playerWon ? 350 : 90) + mathBoostsEarned * 40;
      const earnedXp = playerWon ? 55 : 25;
      const earnedGems = playerWon ? 16 : 6;
      setStatusMsg(
        b > w
          ? `🏆 Black (${gamerTag}) wins ${b}–${w}! +${earnedXp} XP & +${earnedGems} Gems`
          : w > b
            ? `White wins ${w}–${b}! +${earnedXp} XP & +${earnedGems} Gems`
            : `Draw ${b}–${w}! +${earnedXp} XP & +${earnedGems} Gems`
      );
      void onCreditRewards({
        score: runScore,
        revivesCompleted: mathBoostsEarned,
        earnedXp,
        earnedGems,
      });
    },
    [gamerTag, mathBoostsEarned, onCreditRewards]
  );

  const commitOfflineMove = useCallback(
    (idx: number, currentBoard: number[], activeColor: 1 | 2) => {
      const flips = getFlips(currentBoard, idx, activeColor);
      if (flips.length === 0) return;
      const next = [...currentBoard];
      next[idx] = activeColor;
      for (const f of flips) next[f] = activeColor;
      soundFx.playSuccess();
      setBoard(next);
      setLastMove(idx);
      setHintCell(null);
      setMoveCount((m) => m + 1);

      const opp: 1 | 2 = activeColor === 1 ? 2 : 1;
      const oppMoves = getLegalMoves(next, opp);
      if (oppMoves.size > 0) {
        setTurn(opp);
        setStatusMsg(
          `${activeColor === 1 ? 'Black' : 'White'} flipped ${flips.length} disc${flips.length === 1 ? '' : 's'}!`
        );
      } else {
        const myAgain = getLegalMoves(next, activeColor);
        if (myAgain.size > 0) {
          setTurn(activeColor);
          setStatusMsg(
            `No legal moves for opponent—${activeColor === 1 ? 'Black' : 'White'} goes again!`
          );
        } else {
          finishOfflineGame(next);
        }
      }
    },
    [finishOfflineGame]
  );

  // Bot turn automation in Solo vs Bot mode
  useEffect(() => {
    if (playMode !== 'bot' || gameEnded || turn !== 2 || pendingCell !== null) return;
    const t = window.setTimeout(() => {
      const choice = chooseBotMove(board, 2, botDifficulty);
      if (choice !== null) {
        commitOfflineMove(choice, board, 2);
      }
    }, 520);
    return () => window.clearTimeout(t);
  }, [playMode, gameEnded, turn, pendingCell, board, botDifficulty, commitOfflineMove]);

  const executeCellSelection = (idx: number) => {
    if (playMode === 'online') {
      if (!activeOnline || activeOnline.status !== 'playing') return;
      const myColor =
        activeOnline.blackUserId === currentUserId
          ? 1
          : activeOnline.whiteUserId === currentUserId
            ? 2
            : 0;
      if (myColor !== activeOnline.turn) return;
      if (!legalMoves.has(idx)) return;
      realtime.send({ type: 'othello:move', code: activeOnline.code, cellIndex: idx });
      return;
    }

    if (gameEnded || (playMode === 'bot' && turn !== 1)) return;
    if (!legalMoves.has(idx)) return;

    const isCorner = idx === 0 || idx === 7 || idx === 56 || idx === 63;
    const shouldAskMath = isCorner || (moveCount > 0 && moveCount % 3 === 0);
    if (shouldAskMath) {
      setPendingCell(idx);
      setGateQuestion(pickFreshQuestion());
      setGateInput('');
      setGateFeedback(null);
      return;
    }
    commitOfflineMove(idx, board, turn);
  };

  const handleAnswerGate = (ans: string) => {
    if (!gateQuestion || pendingCell === null) return;
    const correct = checkQuestionAnswer(gateQuestion, ans);
    if (correct) {
      soundFx.playSuccess();
      onMathSolved?.(1);
      setMathBoostsEarned((c) => c + 1);
      const cell = pendingCell;
      setPendingCell(null);
      setGateQuestion(null);
      setGateFeedback(null);
      commitOfflineMove(cell, board, turn);
    } else {
      soundFx.playError();
      setGateFeedback(
        `Not quite (${gateQuestion.correctAnswer})—you can still retry with a fresh problem!`
      );
      setGateQuestion(pickFreshQuestion());
      setGateInput('');
    }
  };

  const handleResetOffline = () => {
    setBoard(createInitialBoard());
    setTurn(1);
    setMoveCount(0);
    setLastMove(null);
    setGameEnded(false);
    setHintCell(null);
    setPendingCell(null);
    setGateQuestion(null);
    setStatusMsg('Black moves first! Tap a glowing square.');
  };

  const handleGemHint = async () => {
    if (userGems < 10) {
      setStatusMsg('Need 10 Gems for an AI Tactical Move Hint!');
      return;
    }
    const best = chooseBotMove(effectiveBoard, effectiveTurn, 'hard');
    if (best === null) return;
    try {
      await onSpendGems(10, 'Math Othello Best Move Hint');
      setHintCell(best);
      setStatusMsg('💎 Best strategic square highlighted in gold!');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to spend Gems.');
    }
  };

  const canHumanMoveOnline =
    playMode === 'online' &&
    activeOnline?.status === 'playing' &&
    ((activeOnline.blackUserId === currentUserId && activeOnline.turn === 1) ||
      (activeOnline.whiteUserId === currentUserId && activeOnline.turn === 2));

  return (
    <div className="space-y-4">
      {gateQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="milo-card w-full max-w-lg space-y-4 rounded-3xl border-amber-400/50 bg-[#0b132b] p-6 shadow-2xl">
            <div className="flex items-center justify-between text-xs font-extrabold text-amber-300 uppercase">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4" /> Math Othello Power Flip
              </span>
              <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-[10px] text-purple-200">
                {difficultyLabel}
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-white">{gateQuestion.prompt}</h3>
            {gateFeedback && (
              <p className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-200">
                {gateFeedback}
              </p>
            )}
            {gateQuestion.choices.length > 0 ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {gateQuestion.choices.map((ch, idx) => (
                  <button
                    key={`${gateQuestion.id}_${idx}`}
                    type="button"
                    onClick={() => handleAnswerGate(ch)}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-left text-xs font-extrabold text-slate-100 hover:border-emerald-400 hover:bg-slate-800"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAnswerGate(gateInput);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={gateInput}
                  onChange={(e) => setGateInput(e.target.value)}
                  placeholder="Enter your answer..."
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950"
                >
                  Check
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="milo-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (activeOnline) realtime.send({ type: 'othello:leave' });
              onExit();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Arcade
          </button>
          <div>
            <h1 className="text-lg font-extrabold sm:text-xl">⚫⚪ Math Othello Arena</h1>
            <p className="text-xs text-[var(--milo-text-secondary)]">
              Playing as <strong>{gamerTag}</strong> • {difficultyLabel} • Every 3 moves &amp;
              corners trigger Math Flip Gates!
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPlayMode('bot');
              setActiveOnline(null);
            }}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
              playMode === 'bot'
                ? 'bg-sky-500 text-slate-950'
                : 'border border-slate-700 bg-slate-900 text-slate-200'
            }`}
          >
            <Bot className="h-3.5 w-3.5" /> Solo vs Bot
          </button>
          <button
            type="button"
            onClick={() => {
              setPlayMode('pass');
              setActiveOnline(null);
            }}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
              playMode === 'pass'
                ? 'bg-purple-500 text-white'
                : 'border border-slate-700 bg-slate-900 text-slate-200'
            }`}
          >
            <Users className="h-3.5 w-3.5" /> Pass &amp; Play
          </button>
          <button
            type="button"
            onClick={() => setPlayMode('online')}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
              playMode === 'online'
                ? 'bg-emerald-500 text-slate-950'
                : 'border border-slate-700 bg-slate-900 text-slate-200'
            }`}
          >
            Online Tables
          </button>
        </div>
      </div>

      {/* Online Lobby when Online mode selected without an active table */}
      {playMode === 'online' && !activeOnline && (
        <div className="milo-card space-y-3 rounded-3xl border-emerald-500/40 p-5">
          {onlineError && (
            <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-300">
              {onlineError}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={!authToken}
              onClick={() => realtime.send({ type: 'othello:create', isPublic: true })}
              className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-45"
            >
              <Play className="h-4 w-4 fill-current" /> Create Online Othello Table
            </button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (joinCode.trim())
                  realtime.send({ type: 'othello:join', code: joinCode.trim().toUpperCase() });
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="4-letter code..."
                className="w-32 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold uppercase text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-sky-500 px-3 py-2 text-xs font-extrabold text-slate-950"
              >
                <Send className="h-3.5 w-3.5" /> Join
              </button>
            </form>
          </div>

          {onlineRooms.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {onlineRooms.map((r) => (
                <button
                  key={r.code}
                  type="button"
                  onClick={() => realtime.send({ type: 'othello:join', code: r.code })}
                  className="flex items-center justify-between rounded-2xl border border-slate-700 bg-slate-900/75 p-3 text-left text-xs font-bold hover:border-emerald-400"
                >
                  <span>
                    ⚫ {r.blackName} vs {r.whiteName || 'Open Seat'} [{r.code}]
                  </span>
                  <span className="text-emerald-300">Join</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Board + Controls + Leaderboard */}
      <div className="grid gap-4 lg:grid-cols-[1fr_290px]">
        <div className="milo-card flex flex-col items-center gap-4 rounded-3xl p-4 sm:p-6">
          <div className="flex w-full max-w-[460px] flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-extrabold">
              <span className="inline-block h-4 w-4 rounded-full border border-slate-400 bg-slate-950" />
              Black: {blackCount}
            </div>
            <div className="text-xs font-extrabold text-cyan-300">
              {playMode === 'online' && activeOnline
                ? `Table ${activeOnline.code} • ${activeOnline.turn === 1 ? 'Black' : 'White'}'s Turn`
                : gameEnded
                  ? 'Final Score'
                  : `${effectiveTurn === 1 ? 'Black' : 'White'}'s Turn`}
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-extrabold">
              <span className="inline-block h-4 w-4 rounded-full border border-slate-400 bg-white" />
              White: {whiteCount}
            </div>
          </div>

          <div className="grid w-full max-w-[460px] grid-cols-8 gap-1 rounded-2xl border-4 border-emerald-900 bg-emerald-950 p-2 shadow-2xl">
            {effectiveBoard.map((cell, idx) => {
              const isLegal =
                legalMoves.has(idx) &&
                (playMode !== 'online' ? !(playMode === 'bot' && turn !== 1) : canHumanMoveOnline);
              const isHint = hintCell === idx;
              const isLast = effectiveLastMove === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => executeCellSelection(idx)}
                  aria-label={`Othello square ${idx + 1}`}
                  className={`relative flex aspect-square items-center justify-center rounded-md transition ${
                    isHint
                      ? 'bg-amber-500/40 ring-2 ring-amber-300'
                      : isLegal
                        ? 'bg-emerald-600/80 hover:bg-emerald-500'
                        : 'bg-emerald-700/85'
                  }`}
                >
                  {cell !== 0 && (
                    <span
                      className={`h-[78%] w-[78%] rounded-full shadow-md transition-transform duration-200 ${
                        cell === 1
                          ? 'border-2 border-slate-700 bg-slate-950'
                          : 'border-2 border-slate-300 bg-white'
                      } ${isLast ? 'ring-2 ring-sky-400' : ''}`}
                    />
                  )}
                  {cell === 0 && isLegal && (
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-200/80" />
                  )}
                </button>
              );
            })}
          </div>

          <p className="text-center text-xs font-bold text-slate-300">
            {playMode === 'online' && activeOnline ? activeOnline.lastEvent : statusMsg}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {playMode === 'bot' && (
              <select
                value={botDifficulty}
                onChange={(e) => setBotDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-100"
              >
                <option value="easy">Bot: Easy</option>
                <option value="medium">Bot: Smart</option>
                <option value="hard">Bot: Master</option>
              </select>
            )}
            <button
              type="button"
              onClick={() => void handleGemHint()}
              className="inline-flex items-center gap-1 rounded-xl border border-amber-500/50 bg-amber-500/15 px-3 py-2 text-xs font-extrabold text-amber-200"
            >
              <Lightbulb className="h-3.5 w-3.5" /> Tactical Hint (-10 💎)
            </button>
            {playMode !== 'online' && (
              <button
                type="button"
                onClick={handleResetOffline}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-extrabold text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" /> New Board
              </button>
            )}
          </div>
        </div>

        {/* Othello Leaderboard */}
        <div className="milo-card space-y-3 rounded-3xl p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-amber-400 uppercase">
            <Crown className="h-4 w-4" /> Math Othello Leaderboard
          </div>
          {leaderboard.length === 0 ? (
            <p className="text-xs text-[var(--milo-text-secondary)]">
              Finish a match to post the first Othello record!
            </p>
          ) : (
            <div className="space-y-1.5">
              {leaderboard.slice(0, 8).map((row, idx) => (
                <div
                  key={`${row.userId}-${idx}`}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <span className="truncate font-bold">
                    <strong className="mr-1.5 text-amber-400">#{idx + 1}</strong>
                    {row.displayName}
                  </span>
                  <span className="font-mono font-extrabold text-cyan-300">
                    <Trophy className="mr-1 inline h-3 w-3 text-amber-400" />
                    {row.bestScore.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

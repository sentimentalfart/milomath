import { useEffect, useMemo, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  Crown,
  Flag,
  Lightbulb,
  Palette,
  Play,
  RotateCw,
  Send,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import type { MiloRealtimeClient } from '../../engine/realtimeClient';
import { soundFx } from '../../engine/soundFx';
import type { ChessRoomState, ChessRoomSummary, MathQuestion } from '../../types/models';

const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const BOARD_THEMES = [
  { id: 'emerald', name: 'Tournament Emerald', light: '#ecfdf5', dark: '#059669' },
  { id: 'walnut', name: 'Classic Walnut', light: '#fef3c7', dark: '#92400e' },
  { id: 'cobalt', name: 'Midnight Cobalt', light: '#e0f2fe', dark: '#1d4ed8' },
];

const CHESS_REACTIONS = ['👏 Nice move!', '🧠 Big brain!', '🔥 GG!', '⚡ Fast equation!'];

// Crisp SVG Staunton silhouettes so every piece scales razor-sharp
function ChessPieceSvg({ type, color }: { type: string; color: 'w' | 'b' }) {
  const fill = color === 'w' ? '#ffffff' : '#1e293b';
  const stroke = color === 'w' ? '#0f172a' : '#e2e8f0';

  return (
    <svg viewBox="0 0 45 45" className="h-[78%] w-[78%] drop-shadow-sm select-none">
      {type === 'p' && (
        <path
          d="M22.5 10a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm-4 11c-2.5 2.5-3.5 6-3.5 9h15c0-3-1-6.5-3.5-9h-8zm-6 11v4h20v-4h-20z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {type === 'r' && (
        <path
          d="M11 36h23v-4H11v4zm3-4l2-14h13l2 14H14zm-2-14V9h5v4h3V9h5v4h3V9h5v9H12z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {type === 'n' && (
        <path
          d="M13 36h19l-1-12c0-7-5-13-11-14l-2 4-5 3 2 4 4-1c-3 4-4 10-2 16zm8-21a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {type === 'b' && (
        <path
          d="M22.5 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm-5 7c-3 4-3.5 9-1.5 14h13c2-5 1.5-10-1.5-14h-10zm-4.5 16v5h19v-5H13z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {type === 'q' && (
        <path
          d="M11 36h23v-4H11v4zm1-4L8 15l7 6 7.5-11L30 21l7-6-4 17H12zm10.5-25a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM8 12a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm29 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {type === 'k' && (
        <path
          d="M22.5 6v8m-4-4h8M12 36h21v-4H12v4zm1-4l-3-11c0-4 4-7 12.5-7S35 17 35 21l-3 11H13z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

function pickBotMove(
  game: Chess,
  smart: boolean
): { from: Square; to: Square; promotion?: string } | null {
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return null;
  if (!smart) {
    const m = moves[Math.floor(Math.random() * moves.length)];
    return { from: m.from, to: m.to, promotion: m.promotion || 'q' };
  }

  let bestScore = -999_999;
  let best = moves[0];
  const aiColor = game.turn();

  for (const m of moves) {
    const clone = new Chess(game.fen());
    clone.move(m);
    let score = 0;
    if (clone.isCheckmate()) {
      return { from: m.from, to: m.to, promotion: m.promotion || 'q' };
    }
    if (clone.isCheck()) score += 45;
    if (m.captured) score += PIECE_VALUES[m.captured] || 100;

    // 1-ply opponent reply lookahead to avoid blundering pieces
    const replies = clone.moves({ verbose: true });
    let worstReplyPenalty = 0;
    for (const r of replies.slice(0, 28)) {
      if (r.captured) {
        worstReplyPenalty = Math.max(worstReplyPenalty, PIECE_VALUES[r.captured] || 100);
      }
    }
    score -= worstReplyPenalty * 0.85;
    if (aiColor === 'w' && ['e4', 'd4', 'c4', 'f4'].includes(m.to)) score += 15;
    if (aiColor === 'b' && ['e5', 'd5', 'c5', 'f5'].includes(m.to)) score += 15;
    score += Math.random() * 8;

    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return { from: best.from, to: best.to, promotion: best.promotion || 'q' };
}

function pickEquation(pool: MathQuestion[]): MathQuestion {
  const usable = pool.filter((q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT');
  if (usable.length > 0) {
    return generateFreshQuestions([usable[Math.floor(Math.random() * usable.length)]])[0];
  }
  const a = 3 + Math.floor(Math.random() * 6);
  const x = 4 + Math.floor(Math.random() * 8);
  const b = 2 + Math.floor(Math.random() * 9);
  return {
    id: `chess_eq_${Date.now()}`,
    unitId: 1,
    lessonId: 'chess',
    standardCode: 'MATH.CHESS',
    domain: 'PATTERNING_ALGEBRAIC',
    prompt: `Solve equation to unlock your move: ${a}x + ${b} = ${a * x + b}`,
    kind: 'MULTIPLE_CHOICE',
    choices: [String(x), String(x + 2), String(Math.max(1, x - 2)), String(x + 4)].sort(
      () => Math.random() - 0.5
    ),
    correctAnswer: String(x),
    secondaryChoices: [],
    hint1: `Subtract ${b}, then divide by ${a}.`,
    hint2: `x = ${x}.`,
    stepByStepExplanation: [`${a}x = ${a * x}, so x = ${x}.`],
    visualType: 'NONE',
    visualConfig: {},
    points: 20,
    allowCalculator: false,
  };
}

export function MathChess({
  questionPool,
  userGems,
  currentUserId,
  authToken,
  realtime,
  initialChessRooms,
  onSpendGems,
  onMathSolved,
  onCreditRewards,
  onExit,
}: {
  questionPool: MathQuestion[];
  userGems: number;
  currentUserId: number;
  authToken: string | null;
  realtime: MiloRealtimeClient;
  initialChessRooms?: ChessRoomSummary[];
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
  const [mode, setMode] = useState<'bot' | 'online'>('bot');
  const [botDifficulty, setBotDifficulty] = useState<'easy' | 'smart'>('smart');
  const [boardThemeId, setBoardThemeId] = useState('emerald');
  const [flipped, setFlipped] = useState(false);

  // Solo / Shared Board State
  const [fen, setFen] = useState(() => new Chess().fen());
  const [movesLog, setMovesLog] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [selectedSq, setSelectedSq] = useState<Square | null>(null);
  const [hintMove, setHintMove] = useState<{ from: string; to: string } | null>(null);

  // Online Room State
  const [onlineRooms, setOnlineRooms] = useState<ChessRoomSummary[]>(initialChessRooms || []);
  const [activeRoom, setActiveRoom] = useState<ChessRoomState | null>(null);
  const [timeControl, setTimeControl] = useState<number>(300);
  const [joinCode, setJoinCode] = useState('');
  const [roomError, setRoomError] = useState<string | null>(null);

  // Equation Power Lock every 3rd turn
  const [turnsUnlockedUpTo, setTurnsUnlockedUpTo] = useState(0);
  const [eqQuestion, setEqQuestion] = useState<MathQuestion | null>(null);
  const [eqInput, setEqInput] = useState('');
  const [eqFeedback, setEqFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [pendingBonusSec, setPendingBonusSec] = useState(false);

  const game = useMemo(() => new Chess(fen), [fen]);
  const boardTheme = BOARD_THEMES.find((t) => t.id === boardThemeId) || BOARD_THEMES[0];

  const myOnlineColor: 'w' | 'b' =
    mode === 'online' && activeRoom ? (activeRoom.blackUserId === currentUserId ? 'b' : 'w') : 'w';

  const isMyTurn =
    mode === 'bot'
      ? game.turn() === 'w' && !game.isGameOver()
      : Boolean(activeRoom && activeRoom.status === 'playing' && activeRoom.turn === myOnlineColor);

  const playerTurnNumber = Math.floor(movesLog.length / 2) + (isMyTurn ? 1 : 0);

  const isEquationGateNeeded =
    isMyTurn &&
    playerTurnNumber > 0 &&
    playerTurnNumber % 3 === 0 &&
    turnsUnlockedUpTo < playerTurnNumber;

  const autoTurnEquation = useMemo(
    () => (isEquationGateNeeded ? pickEquation(questionPool) : null),
    [isEquationGateNeeded, playerTurnNumber, questionPool]
  );
  const activeEquation = eqQuestion ?? autoTurnEquation;

  useEffect(() => {
    const unsub = realtime.subscribe((ev) => {
      if (ev.type === 'hello' && ev.overview) {
        const ov = ev.overview as { chessRooms?: ChessRoomSummary[] };
        if (ov.chessRooms) setOnlineRooms(ov.chessRooms);
      }
      if (ev.type === 'chess:list' && Array.isArray(ev.rooms)) {
        setOnlineRooms(ev.rooms as ChessRoomSummary[]);
      }
      if (ev.type === 'chess:state' && ev.room) {
        const rm = ev.room as ChessRoomState;
        setActiveRoom(rm);
        setFen(rm.fen);
        setMovesLog(rm.moves);
        setLastMove(rm.lastMove);
        setSelectedSq(null);
        setHintMove(null);
        setRoomError(null);
        if (rm.blackUserId === currentUserId) setFlipped(true);
      }
      if (ev.type === 'chess:error' && typeof ev.error === 'string') {
        setRoomError(ev.error);
      }
    });
    if (authToken) realtime.send({ type: 'chess:list' });
    return () => {
      unsub();
      realtime.send({ type: 'chess:leave' });
    };
  }, [realtime, authToken, currentUserId]);

  // Bot automatic reply when playing solo
  useEffect(() => {
    if (mode !== 'bot' || game.turn() !== 'b' || game.isGameOver()) return;
    const timer = window.setTimeout(() => {
      const botMv = pickBotMove(game, botDifficulty === 'smart');
      if (!botMv) return;
      const next = new Chess(game.fen());
      const res = next.move(botMv);
      if (res.captured) soundFx.playChessCapture();
      else soundFx.playChessMove();
      if (next.isCheckmate()) {
        soundFx.playCheckmate();
      }
      setFen(next.fen());
      setMovesLog((prev) => [...prev, res.san]);
      setLastMove({ from: res.from, to: res.to });
      setHintMove(null);
    }, 520);
    return () => window.clearTimeout(timer);
  }, [mode, game, botDifficulty]);

  const legalTargets = useMemo(() => {
    if (!selectedSq || !isMyTurn || isEquationGateNeeded) return new Set<string>();
    const list = game.moves({ square: selectedSq, verbose: true });
    return new Set(list.map((m) => m.to));
  }, [selectedSq, isMyTurn, isEquationGateNeeded, game]);

  const handleSquareClick = (sq: Square) => {
    if (!isMyTurn || isEquationGateNeeded) return;

    if (selectedSq && legalTargets.has(sq)) {
      if (mode === 'online' && activeRoom) {
        realtime.send({
          type: 'chess:move',
          code: activeRoom.code,
          from: selectedSq,
          to: sq,
          promotion: 'q',
          equationBonusSec: pendingBonusSec,
        });
        setPendingBonusSec(false);
        setSelectedSq(null);
        setHintMove(null);
        soundFx.playChessMove();
        return;
      }

      const next = new Chess(game.fen());
      const mv = next.move({ from: selectedSq, to: sq, promotion: 'q' });
      if (mv.captured) soundFx.playChessCapture();
      else soundFx.playChessMove();
      setFen(next.fen());
      setMovesLog((prev) => [...prev, mv.san]);
      setLastMove({ from: mv.from, to: mv.to });
      setSelectedSq(null);
      setHintMove(null);

      if (next.isCheckmate()) {
        soundFx.playCheckmate();
        void onCreditRewards({ score: 250, revivesCompleted: 0, earnedXp: 65, earnedGems: 20 });
      }
      return;
    }

    const piece = game.get(sq);
    if (piece && piece.color === game.turn()) {
      setSelectedSq(sq);
    } else {
      setSelectedSq(null);
    }
  };

  const handleUseGemHint = async () => {
    if (!isMyTurn || isEquationGateNeeded) return;
    try {
      await onSpendGems(15, 'Chess Tactical Hint');
      soundFx.playGemSpend();
      const suggested = pickBotMove(game, true);
      if (suggested) {
        setHintMove({ from: suggested.from, to: suggested.to });
        setSelectedSq(suggested.from);
      }
    } catch (err) {
      setRoomError(err instanceof Error ? err.message : 'Need 15 Gems for Hint.');
    }
  };

  const handleCheckEquation = (chosen?: string) => {
    if (!activeEquation || eqFeedback !== 'none') return;
    const ans = (chosen ?? eqInput).trim();
    if (!ans) return;
    const ok = checkQuestionAnswer(activeEquation, ans);
    setEqFeedback(ok ? 'correct' : 'wrong');
    if (ok) soundFx.playGift();
  };

  const handleEquationContinue = async () => {
    if (eqFeedback === 'correct') {
      onMathSolved?.(1);
      setTurnsUnlockedUpTo(playerTurnNumber);
      setEqQuestion(null);
      setEqInput('');
      setEqFeedback('none');
      setPendingBonusSec(true);
      await onCreditRewards({ score: 25, revivesCompleted: 0, earnedXp: 10, earnedGems: 5 });
    } else {
      setEqQuestion(pickEquation(questionPool));
      setEqInput('');
      setEqFeedback('none');
    }
  };

  const resetSoloGame = () => {
    setFen(new Chess().fen());
    setMovesLog([]);
    setLastMove(null);
    setSelectedSq(null);
    setHintMove(null);
    setTurnsUnlockedUpTo(0);
    setEqQuestion(null);
  };

  const board = game.board();
  const ranks = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const files = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const fileLetters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-xs font-extrabold"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Arcade
        </button>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('bot');
              setActiveRoom(null);
            }}
            className={`milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-2 px-3 py-2 text-xs font-extrabold ${
              mode === 'bot'
                ? 'border-[#059669] bg-[#10B981] text-white'
                : 'border-[var(--milo-border)] bg-[var(--milo-surface)]'
            }`}
          >
            <Bot className="h-3.5 w-3.5" /> Solo vs Milo Bot
          </button>
          <button
            type="button"
            onClick={() => setMode('online')}
            className={`milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-2 px-3 py-2 text-xs font-extrabold ${
              mode === 'online'
                ? 'border-[#1D4ED8] bg-[#2563EB] text-white'
                : 'border-[var(--milo-border)] bg-[var(--milo-surface)]'
            }`}
          >
            <Users className="h-3.5 w-3.5" /> Online vs Friends ({onlineRooms.length})
          </button>
        </div>
      </div>

      {roomError && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-300">
          {roomError}
        </div>
      )}

      {/* Online Table Creation / Join Card */}
      {mode === 'online' && !activeRoom && (
        <div className="milo-card space-y-3 rounded-3xl border-[#2563EB]/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={timeControl}
                onChange={(e) => setTimeControl(Number(e.target.value))}
                className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
              >
                <option value={300}>5 Min Blitz</option>
                <option value={600}>10 Min Rapid</option>
                <option value={0}>Untimed Casual</option>
              </select>
              <button
                type="button"
                disabled={!authToken}
                onClick={() =>
                  realtime.send({
                    type: 'chess:create',
                    timeControlSec: timeControl,
                    isPublic: true,
                  })
                }
                className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-2 text-xs font-extrabold text-white disabled:opacity-45"
              >
                <Play className="h-3.5 w-3.5 fill-current" /> Create Friend Table
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (joinCode.trim())
                  realtime.send({ type: 'chess:join', code: joinCode.trim().toUpperCase() });
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="4-letter code..."
                className="font-mono-math w-36 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1.5 text-xs font-bold uppercase"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white"
              >
                <Send className="h-3.5 w-3.5" /> Join
              </button>
            </form>
          </div>

          {!authToken && (
            <p className="text-xs text-amber-300">
              Sign in with your account to host or join live online chess matches.
            </p>
          )}

          {onlineRooms.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {onlineRooms.map((r) => (
                <button
                  key={r.code}
                  type="button"
                  onClick={() => realtime.send({ type: 'chess:join', code: r.code })}
                  className="flex items-center justify-between rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3 text-left text-xs font-bold hover:border-blue-400"
                >
                  <span>
                    ♔ {r.whiteName} vs {r.blackName || 'Open Seat'} [{r.code}]
                  </span>
                  <span className="text-cyan-300">
                    {r.status === 'waiting' ? 'Join Black' : 'View'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Chess Arena */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,480px)_1fr]">
        {/* Chessboard Container */}
        <div className="milo-card relative space-y-3 rounded-3xl p-4">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span>
              {mode === 'online' && activeRoom
                ? flipped
                  ? `♔ White: ${activeRoom.whiteName}`
                  : `♚ Black: ${activeRoom.blackName || 'Waiting...'}`
                : flipped
                  ? 'You (White)'
                  : `🤖 Milo Bot (${botDifficulty})`}
            </span>
            {mode === 'online' && activeRoom && (
              <span className="font-mono-math rounded-full bg-cyan-500/15 px-3 py-0.5 text-cyan-300">
                CODE: {activeRoom.code}
              </span>
            )}
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[440px] overflow-hidden rounded-2xl border-4 border-slate-900 shadow-2xl">
            <div className="grid h-full w-full grid-cols-8 grid-rows-8">
              {ranks.map((r) =>
                files.map((c) => {
                  const sq = `${fileLetters[c]}${8 - r}` as Square;
                  const piece = board[r]?.[c];
                  const isLight = (r + c) % 2 === 0;
                  const isSel = selectedSq === sq;
                  const isLegal = legalTargets.has(sq);
                  const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
                  const isHint = hintMove && (hintMove.from === sq || hintMove.to === sq);
                  const isKingInCheck =
                    game.isCheck() && piece?.type === 'k' && piece.color === game.turn();

                  let bg = isLight ? boardTheme.light : boardTheme.dark;
                  if (isLast) bg = isLight ? '#fef08a' : '#ca8a04';
                  if (isSel) bg = '#38bdf8';
                  if (isHint) bg = '#a855f7';
                  if (isKingInCheck) bg = '#ef4444';

                  return (
                    <button
                      key={sq}
                      type="button"
                      onClick={() => handleSquareClick(sq)}
                      style={{ backgroundColor: bg }}
                      className="relative flex items-center justify-center transition-colors"
                    >
                      {piece && <ChessPieceSvg type={piece.type} color={piece.color} />}
                      {isLegal && !piece && (
                        <span className="h-3.5 w-3.5 rounded-full bg-slate-950/35" />
                      )}
                      {isLegal && piece && (
                        <span className="pointer-events-none absolute inset-1 rounded-full border-4 border-amber-400/80" />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Equation Gate Overlay Every 3 Turns */}
            {isEquationGateNeeded && activeEquation && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/88 p-4 backdrop-blur-sm">
                <div className="milo-card w-full max-w-sm space-y-3 rounded-2xl border-amber-400 p-4">
                  <div className="flex items-center justify-between text-xs font-extrabold text-amber-300">
                    <span>
                      <Zap className="mr-1 inline h-4 w-4" /> TURN {playerTurnNumber} EQUATION LOCK
                    </span>
                    <span>+5 💎 Bonus</span>
                  </div>
                  <p className="text-sm font-extrabold">{activeEquation.prompt}</p>
                  {activeEquation.choices.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {activeEquation.choices.map((c, idx) => (
                        <button
                          key={`${activeEquation.id}_${idx}`}
                          type="button"
                          disabled={eqFeedback !== 'none'}
                          onClick={() => {
                            setEqInput(c);
                            handleCheckEquation(c);
                          }}
                          className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-left text-xs font-extrabold hover:border-amber-400"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleCheckEquation();
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={eqInput}
                        disabled={eqFeedback !== 'none'}
                        onChange={(e) => setEqInput(e.target.value)}
                        autoFocus
                        className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-amber-500 px-3 py-2 text-xs font-extrabold text-slate-950"
                      >
                        Solve
                      </button>
                    </form>
                  )}

                  {eqFeedback !== 'none' && (
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span
                        className={eqFeedback === 'correct' ? 'text-emerald-300' : 'text-rose-300'}
                      >
                        {eqFeedback === 'correct' ? (
                          <>
                            <CheckCircle2 className="mr-1 inline h-4 w-4" /> Board Unlocked!
                          </>
                        ) : (
                          <>
                            <XCircle className="mr-1 inline h-4 w-4" /> Answer:{' '}
                            {activeEquation.correctAnswer}
                          </>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={handleEquationContinue}
                        className="rounded-xl bg-emerald-600 px-3 py-1.5 text-white"
                      >
                        {eqFeedback === 'correct' ? 'Make Move' : 'Try Next'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-xs font-extrabold">
            <span>
              {mode === 'online' && activeRoom
                ? flipped
                  ? `♚ You: ${activeRoom.blackName || 'Black'}`
                  : `♔ You: ${activeRoom.whiteName}`
                : '♔ You (White)'}
            </span>
            <span className="text-[#38BDF8]">
              {game.isCheckmate()
                ? 'CHECKMATE!'
                : game.isDraw()
                  ? 'DRAW'
                  : activeRoom?.status === 'finished'
                    ? `WINNER: ${activeRoom.winner === 'w' ? activeRoom.whiteName : activeRoom.blackName}`
                    : isMyTurn
                      ? 'Your Move'
                      : 'Waiting on Opponent...'}
            </span>
          </div>
        </div>

        {/* Side Panel: Controls, Tactical Hint (Gems), Board Themes, Move History */}
        <div className="space-y-4">
          <div className="milo-card space-y-3 rounded-3xl p-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!isMyTurn || isEquationGateNeeded || userGems < 15}
                onClick={handleUseGemHint}
                className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-4 border-[#7C3AED] bg-[#8B5CF6] px-3.5 py-2 text-xs font-extrabold text-white disabled:opacity-45"
              >
                <Lightbulb className="h-3.5 w-3.5" /> Milo Hint (15 💎)
              </button>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
              >
                <RotateCw className="h-3.5 w-3.5" /> Flip
              </button>
              {mode === 'bot' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setBotDifficulty((d) => (d === 'smart' ? 'easy' : 'smart'))}
                    className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold capitalize"
                  >
                    Bot: {botDifficulty}
                  </button>
                  <button
                    type="button"
                    onClick={resetSoloGame}
                    className="rounded-xl bg-[#2563EB] px-3 py-2 text-xs font-extrabold text-white"
                  >
                    New Game
                  </button>
                </>
              ) : (
                activeRoom &&
                activeRoom.status === 'playing' && (
                  <button
                    type="button"
                    onClick={() => realtime.send({ type: 'chess:resign', code: activeRoom.code })}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-extrabold text-white"
                  >
                    <Flag className="h-3.5 w-3.5" /> Resign
                  </button>
                )
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--milo-border)] pt-3">
              <Palette className="h-3.5 w-3.5 text-[var(--milo-text-muted)]" />
              {BOARD_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setBoardThemeId(t.id)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                    boardThemeId === t.id
                      ? 'border-[#38BDF8] bg-[#2563EB]/20 text-[#93C5FD]'
                      : 'border-[var(--milo-border)]'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {/* Info Card: Equation Rule + Move History */}
          <div className="milo-card space-y-3 rounded-3xl p-4">
            <div className="flex items-center justify-between text-xs font-extrabold text-amber-400">
              <span>
                <Crown className="mr-1 inline h-4 w-4" /> Equation Check Every 3 Turns
              </span>
              <span>Gems: {userGems} 💎</span>
            </div>
            <p className="text-xs text-[var(--milo-text-secondary)]">
              Every 3rd turn locks the board briefly for 1 math equation—solving it earns +5 Gems
              and +15s on timed matches!
            </p>
            <div className="max-h-36 overflow-y-auto rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3 font-mono-math text-xs">
              {movesLog.length === 0 ? 'No moves played yet.' : movesLog.join('  ')}
            </div>

            {mode === 'online' && activeRoom && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {CHESS_REACTIONS.map((rx) => (
                  <button
                    key={rx}
                    type="button"
                    onClick={() =>
                      realtime.send({ type: 'chess:react', code: activeRoom.code, reaction: rx })
                    }
                    className="rounded-full border border-[var(--milo-border)] px-2.5 py-1 text-[11px] font-bold hover:border-[#38BDF8]"
                  >
                    {rx}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

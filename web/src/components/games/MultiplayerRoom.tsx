import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, Plus, Send, Swords, Users, XCircle } from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import type { MiloRealtimeClient } from '../../engine/realtimeClient';
import type {
  CourseSpec,
  MathQuestion,
  MultiplayerRoomState,
  MultiplayerRoomSummary,
  UnitSpec,
} from '../../types/models';
import { CHARACTER_FRAMES } from '../MiloAvatar';

const QUICK_REACTIONS = ['🔥 Nice!', '🚀 Fast!', '🧠 Big Brain!', '👏 GG!', '❄️ Cool!'];

export function MultiplayerRoom({
  units,
  course,
  questionPool,
  authToken,
  realtime,
  publicRooms,
  onCompleteMatch,
  onExit,
}: {
  units: UnitSpec[];
  course: CourseSpec | undefined;
  questionPool: MathQuestion[];
  authToken: string | null;
  realtime: MiloRealtimeClient;
  publicRooms: MultiplayerRoomSummary[];
  onCompleteMatch: (payload: {
    score: number;
    earnedXp: number;
    earnedGems: number;
  }) => Promise<void>;
  onExit: () => void;
}) {
  const [rooms, setRooms] = useState<MultiplayerRoomSummary[] | null>(null);
  const [activeRoom, setActiveRoom] = useState<MultiplayerRoomState | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [questionCount, setQuestionCount] = useState(5);
  const [selectedUnitId, setSelectedUnitId] = useState<number>(0);
  const [isPublic, setIsPublic] = useState(true);
  const [roomError, setRoomError] = useState<string | null>(null);

  const [cursor, setCursor] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [score, setScore] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [claimedReward, setClaimedReward] = useState(false);

  const displayedRooms = rooms ?? publicRooms;

  useEffect(() => {
    const unsub = realtime.subscribe((ev) => {
      if (ev.type === 'room:list' && Array.isArray(ev.rooms)) {
        setRooms(ev.rooms as MultiplayerRoomSummary[]);
      }
      if (ev.type === 'room:state' && ev.room) {
        const nextRoom = ev.room as MultiplayerRoomState;
        setActiveRoom((prev) => {
          if (prev?.status !== 'playing' && nextRoom.status === 'playing') {
            setCursor(0);
            setCorrectCount(0);
            setScore(0);
            setInputVal('');
            setFeedback('none');
            setClaimedReward(false);
          }
          return nextRoom;
        });
        setRoomError(null);
      }
      if (ev.type === 'room:error' && typeof ev.error === 'string') {
        setRoomError(ev.error);
      }
    });

    if (authToken) {
      realtime.send({ type: 'room:list' });
    }
    return () => {
      unsub();
      realtime.send({ type: 'room:leave' });
    };
  }, [realtime, authToken]);

  const handleCreateRoom = () => {
    if (!authToken) {
      setRoomError('Sign into a MiloMath account in Settings to host or join live multiplayer!');
      return;
    }
    const basePool =
      selectedUnitId === 0
        ? questionPool
        : units
            .filter((u) => u.id === selectedUnitId)
            .flatMap((u) => [
              ...u.lessons.flatMap((l) => [l.guidedQuestion, ...l.practiceQuestions]),
            ]);
    const valid = basePool.filter(
      (q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT'
    );
    const chosenUnit = units.find((u) => u.id === selectedUnitId);
    const generated = generateFreshQuestions(valid).slice(0, questionCount);
    if (generated.length === 0) {
      setRoomError('No compatible questions found for this unit.');
      return;
    }

    realtime.send({
      type: 'room:create',
      courseId: course?.id || 'math_7_8',
      topicLabel: chosenUnit
        ? `${chosenUnit.title}`
        : `${course?.shortTitle || 'Math'} Mixed Arena`,
      isPublic,
      questions: generated,
    });
  };

  const handleJoinRoom = (code: string) => {
    if (!code.trim()) return;
    setRoomError(null);
    realtime.send({ type: 'room:join', code: code.trim().toUpperCase() });
  };

  if (activeRoom) {
    const q = activeRoom.questions[cursor];
    const finishedSelf = cursor >= activeRoom.questions.length;

    const handleSubmit = (chosen?: string) => {
      if (!q || feedback !== 'none') return;
      const ans = (chosen ?? inputVal).trim();
      if (!ans) return;
      const ok = checkQuestionAnswer(q, ans);
      const nextCorrect = ok ? correctCount + 1 : correctCount;
      const nextScore = ok ? score + 100 : score;
      setCorrectCount(nextCorrect);
      setScore(nextScore);
      setFeedback(ok ? 'correct' : 'wrong');

      const nextAnswered = cursor + 1;
      const doneNow = nextAnswered >= activeRoom.questions.length;
      realtime.send({
        type: 'room:progress',
        code: activeRoom.code,
        answered: nextAnswered,
        correct: nextCorrect,
        score: nextScore,
        finished: doneNow,
      });
    };

    const handleNext = async () => {
      const nextIdx = cursor + 1;
      setCursor(nextIdx);
      setInputVal('');
      setFeedback('none');
      if (nextIdx >= activeRoom.questions.length && !claimedReward) {
        setClaimedReward(true);
        await onCompleteMatch({
          score,
          earnedXp: 25 + correctCount * 10,
          earnedGems: 10 + correctCount * 3,
        });
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              realtime.send({ type: 'room:leave' });
              setActiveRoom(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-xs font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Leave Room
          </button>

          <div className="flex items-center gap-2">
            <span className="font-mono-math rounded-full border border-cyan-500/50 bg-cyan-500/15 px-3.5 py-1 text-xs font-extrabold text-cyan-300">
              CODE: {activeRoom.code}
            </span>
            <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-extrabold text-blue-300">
              {activeRoom.players.length} Players
            </span>
          </div>
        </div>

        {/* Live Match Standings */}
        <div className="milo-card space-y-2 rounded-3xl p-4">
          <div className="flex items-center justify-between text-xs font-extrabold text-amber-400 uppercase">
            <span>{activeRoom.topicLabel}</span>
            <span>{activeRoom.status.toUpperCase()}</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {activeRoom.players.map((p, idx) => {
              const frame = CHARACTER_FRAMES[p.characterId] || CHARACTER_FRAMES.milo_classic;
              const pct = Math.round((p.answered / Math.max(1, activeRoom.questionCount)) * 100);
              return (
                <div
                  key={p.userId}
                  className="space-y-1.5 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3"
                >
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span>
                      #{idx + 1} {frame.badge || '🦊'} {p.displayName}
                    </span>
                    <span className="font-mono-math text-amber-300">{p.score} pts</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#10B981] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {activeRoom.status === 'lobby' && (
          <div className="milo-card space-y-3 rounded-3xl border-emerald-500/40 p-6 text-center">
            <h2 className="text-xl font-extrabold">Waiting in Lobby ({activeRoom.code})</h2>
            <p className="text-xs text-[var(--milo-text-secondary)]">
              Share room code <strong className="text-cyan-300">{activeRoom.code}</strong> with
              friends! Host <strong>{activeRoom.hostName}</strong> can launch whenever ready.
            </p>
            <button
              type="button"
              onClick={() => realtime.send({ type: 'room:start', code: activeRoom.code })}
              className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-6 py-3 text-sm font-extrabold text-white"
            >
              <Play className="h-4 w-4 fill-current" /> Start Match ({activeRoom.questionCount} Qs)
            </button>
          </div>
        )}

        {(activeRoom.status === 'playing' || activeRoom.status === 'finished') &&
          !finishedSelf &&
          q && (
            <div className="milo-card space-y-4 rounded-3xl p-5">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#38BDF8]">
                <span>
                  Question {cursor + 1} / {activeRoom.questions.length}
                </span>
                <span className="font-mono-math text-emerald-300">Score: {score}</span>
              </div>
              <p className="text-base font-extrabold sm:text-lg">{q.prompt}</p>

              {q.choices.length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.choices.map((c, idx) => (
                    <button
                      key={`${q.id}_${idx}`}
                      type="button"
                      disabled={feedback !== 'none'}
                      onClick={() => {
                        setInputVal(c);
                        handleSubmit(c);
                      }}
                      className="milo-tactile-btn rounded-xl border-2 border-b-4 border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-left text-xs font-extrabold hover:border-[#38BDF8]"
                    >
                      {String.fromCharCode(65 + idx)}. {c}
                    </button>
                  ))}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmit();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={inputVal}
                    disabled={feedback !== 'none'}
                    onChange={(e) => setInputVal(e.target.value)}
                    placeholder="Enter answer..."
                    className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3.5 py-2.5 text-sm font-bold"
                  />
                  <button
                    type="submit"
                    disabled={!inputVal.trim() || feedback !== 'none'}
                    className="milo-tactile-btn rounded-xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white"
                  >
                    Submit
                  </button>
                </form>
              )}

              {feedback !== 'none' && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3 text-xs font-extrabold ${
                    feedback === 'correct'
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {feedback === 'correct' ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> +100 pts!
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" /> Answer: {q.correctAnswer}
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="milo-tactile-btn rounded-xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-1.5 text-xs font-extrabold text-white"
                  >
                    {cursor + 1 >= activeRoom.questions.length ? 'Finish Race' : 'Next'}
                  </button>
                </div>
              )}
            </div>
          )}

        {finishedSelf && (
          <div className="milo-card space-y-2 rounded-3xl border-amber-400/50 p-6 text-center">
            <h3 className="text-xl font-extrabold">Race Complete!</h3>
            <p className="text-sm font-bold text-cyan-300">
              {correctCount}/{activeRoom.questions.length} Correct • {score} pts • Earned +
              {10 + correctCount * 3} Gems &amp; +{25 + correctCount * 10} XP!
            </p>
          </div>
        )}

        {/* School-Appropriate Quick Reactions Only (No Free-Text Chat) */}
        <div className="milo-card space-y-2 rounded-3xl p-4">
          <div className="flex flex-wrap gap-2">
            {QUICK_REACTIONS.map((rx) => (
              <button
                key={rx}
                type="button"
                onClick={() =>
                  realtime.send({ type: 'room:react', code: activeRoom.code, reaction: rx })
                }
                className="rounded-full border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1 text-xs font-extrabold hover:border-[#38BDF8]"
              >
                {rx}
              </button>
            ))}
          </div>
          {activeRoom.reactions.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-[var(--milo-text-secondary)]">
              {activeRoom.reactions.map((item) => (
                <span key={item.id} className="rounded-lg bg-slate-900/60 px-2 py-0.5 font-bold">
                  {item.displayName}: {item.reaction}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-xs font-extrabold"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Arcade
        </button>
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#38BDF8]">
          <Swords className="h-4 w-4" /> Live Multiplayer Practice
        </span>
      </div>

      {roomError && (
        <div className="rounded-2xl border border-rose-500/50 bg-rose-500/15 px-4 py-2.5 text-xs font-extrabold text-rose-300">
          {roomError}
        </div>
      )}

      {/* Create Live Room */}
      <div className="milo-card space-y-4 rounded-3xl border-[#2563EB]/40 p-5">
        <div className="flex items-center gap-2 text-xs font-extrabold text-blue-400 uppercase">
          <Plus className="h-4 w-4" /> Host a Live Practice Match
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <select
            value={selectedUnitId}
            onChange={(e) => setSelectedUnitId(Number(e.target.value))}
            className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
          >
            <option value={0}>All Units ({course?.shortTitle || 'Course'})</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.title}
              </option>
            ))}
          </select>
          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
          >
            {[5, 10, 15].map((n) => (
              <option key={n} value={n}>
                {n} Dynamic Questions
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="accent-blue-500"
            />
            Public Room List
          </label>
        </div>
        <button
          type="button"
          onClick={handleCreateRoom}
          className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-5 py-3 text-xs font-extrabold text-white"
        >
          <Users className="h-4 w-4" /> Create Online Match Room
        </button>
      </div>

      {/* Join by Code or Public Rooms */}
      <div className="milo-card space-y-4 rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-emerald-400 uppercase">
            Join Room ({displayedRooms.length} Active)
          </span>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleJoinRoom(joinCode);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              maxLength={6}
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

        {displayedRooms.length === 0 ? (
          <p className="text-xs text-[var(--milo-text-muted)]">
            No public rooms open right now—host one above and send the 4-letter code to a friend!
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {displayedRooms.map((rm) => (
              <div
                key={rm.code}
                className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3.5"
              >
                <div>
                  <div className="text-xs font-extrabold">
                    {rm.topicLabel}{' '}
                    <span className="font-mono-math text-cyan-300">[{rm.code}]</span>
                  </div>
                  <div className="text-[11px] text-[var(--milo-text-muted)]">
                    Host: {rm.hostName} • {rm.playerCount} players • {rm.questionCount} Qs
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleJoinRoom(rm.code)}
                  className="rounded-xl bg-[#2563EB] px-3 py-1.5 text-xs font-extrabold text-white"
                >
                  Join
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

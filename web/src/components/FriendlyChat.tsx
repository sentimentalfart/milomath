import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Lock,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { CHARACTER_FRAMES } from './MiloAvatar';
import { sendChatMessageRest } from '../engine/apiClient';
import type { MiloRealtimeClient, WsConnectionStatus } from '../engine/realtimeClient';
import type { ChatMessageItem, FriendProfile } from '../types/models';

const QUICK_CHEERS = [
  'GG! Great match!',
  'Good luck on your streak!',
  'Who wants to play Puffer Party?',
  'Check out Deep Reef Daily Dive!',
  'Nice solve!',
];

export function FriendlyChat({
  authToken,
  currentUserId,
  friends,
  realtime,
}: {
  authToken: string | null;
  currentUserId: number;
  friends: FriendProfile[];
  realtime: MiloRealtimeClient;
}) {
  const [selectedChannel, setSelectedChannel] = useState<'lounge' | number>('lounge');
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [draft, setDraft] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [wsStatus, setWsStatus] = useState<WsConnectionStatus>(() => realtime.getStatus());
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return realtime.subscribeStatus((next) => setWsStatus(next));
  }, [realtime]);

  const activeChannelKey = useMemo(() => {
    if (selectedChannel === 'lounge') return 'lounge';
    const low = Math.min(currentUserId, selectedChannel);
    const high = Math.max(currentUserId, selectedChannel);
    return `dm_${low}_${high}`;
  }, [selectedChannel, currentUserId]);

  const selectedFriend = useMemo(
    () =>
      selectedChannel === 'lounge'
        ? null
        : (friends.find((f) => f.userId === selectedChannel) ?? null),
    [friends, selectedChannel]
  );

  useEffect(() => {
    const unsub = realtime.subscribe((ev) => {
      if (ev.type === 'chat:message' && ev.message) {
        const msg = ev.message as ChatMessageItem;
        if (msg.channelKey === activeChannelKey) {
          setMessages((prev) => {
            if (prev.some((m) => String(m.id) === String(msg.id))) return prev;
            return [...prev, msg].slice(-80);
          });
        }
      } else if (ev.type === 'chat:blocked') {
        const reason =
          typeof ev.reason === 'string'
            ? ev.reason
            : 'Message blocked by MiloMath Friendly Filter.';
        setStatusError(reason);
      }
    });
    return unsub;
  }, [realtime, activeChannelKey]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, selectedChannel]);

  const switchChannel = (next: 'lounge' | number) => {
    setSelectedChannel(next);
    setMessages([]);
    setStatusError(null);
  };

  const sendText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || !authToken || sending) return;
    setStatusError(null);

    const isDm = selectedChannel !== 'lounge';
    const sentViaWs = realtime.send(
      isDm
        ? { type: 'chat:send', channel: 'dm', friendUserId: selectedChannel, text: trimmed }
        : { type: 'chat:send', channel: 'lounge', text: trimmed }
    );

    if (sentViaWs) {
      setDraft('');
      return;
    }

    setSending(true);
    try {
      const msg = await sendChatMessageRest(
        authToken,
        isDm
          ? { channel: 'dm', friendUserId: selectedChannel, text: trimmed }
          : { channel: 'lounge', text: trimmed }
      );
      setMessages((prev) => {
        if (prev.some((m) => String(m.id) === String(msg.id))) return prev;
        return [...prev, msg].slice(-80);
      });
      setDraft('');
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  if (!authToken) {
    return (
      <div className="milo-card rounded-3xl p-5">
        <div className="flex items-center gap-2 text-sm font-black">
          <MessageCircle className="h-4 w-4 text-sky-400" />
          Friendly Study Chat
        </div>
        <p className="mt-2 text-xs text-[var(--milo-text-muted)]">
          Sign in with an invited MiloMath account to chat live in the Study Lounge and friend DMs.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-[var(--milo-border)] bg-[var(--milo-surface)]">
      {/* Header + Safe Filter + Ephemeral Notice */}
      <div className="border-b border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <MessageCircle className="h-4 w-4 text-sky-400" />
            <h3 className="text-sm font-black">Friendly Chat</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
              <ShieldCheck className="h-3 w-3" /> Safe Filter On
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300">
              Live Only • Never Saved
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--milo-text-muted)]">
            {wsStatus === 'connected' ? (
              <>
                <Wifi className="h-3.5 w-3.5 text-emerald-400" /> Live
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5 text-amber-400" /> Reconnecting
              </>
            )}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-[var(--milo-text-muted)]">
          Messages vanish when you refresh or leave—zero chat history is stored on the server.
          Profanity, bullying, personal info, and web links are blocked.
        </p>
      </div>

      {/* Responsive Split: Channel List + Thread */}
      <div className="grid min-h-[380px] lg:grid-cols-[210px_minmax(0,1fr)]">
        {/* Channels Sidebar */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]/60 p-2.5 lg:flex-col lg:border-r lg:border-b-0">
          <button
            type="button"
            onClick={() => switchChannel('lounge')}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
              selectedChannel === 'lounge'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'bg-[var(--milo-surface)] text-[var(--milo-text-muted)] hover:text-white'
            }`}
          >
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Study Lounge</span>
          </button>

          {friends.map((friend) => (
            <button
              key={friend.userId}
              type="button"
              onClick={() => switchChannel(friend.userId)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                selectedChannel === friend.userId
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'bg-[var(--milo-surface)] text-[var(--milo-text-muted)] hover:text-white'
              }`}
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  friend.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                }`}
              />
              <span className="max-w-[120px] truncate">{friend.displayName}</span>
              <Lock className="ml-auto h-3 w-3 shrink-0 opacity-65" />
            </button>
          ))}
        </div>

        {/* Message Feed + Composer */}
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center justify-between border-b border-[var(--milo-border)] px-4 py-2 text-xs font-bold">
            <span>
              {selectedFriend
                ? `Direct Chat with ${selectedFriend.displayName} (@${selectedFriend.username})`
                : 'Friendly Study Lounge (Live Only)'}
            </span>
          </div>

          <div className="max-h-[300px] flex-1 space-y-2.5 overflow-y-auto p-3.5">
            {messages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--milo-border)] p-6 text-center text-xs text-[var(--milo-text-muted)]">
                Live room ready! Say hello—messages appear only for people currently online and are
                never saved.
              </div>
            ) : (
              messages.map((msg) => {
                const isMine = msg.senderId === currentUserId;
                const charInfo = CHARACTER_FRAMES[msg.senderChar] ?? CHARACTER_FRAMES.milo_classic;
                return (
                  <div
                    key={String(msg.id)}
                    className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isMine && (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--milo-surface-elevated)] text-xs font-black">
                        {charInfo?.badge || '🦊'}
                      </div>
                    )}
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                        isMine
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] text-[var(--milo-text-primary)]'
                      }`}
                    >
                      {!isMine && (
                        <div className="mb-0.5 text-[10px] font-black opacity-80">
                          {msg.senderName}{' '}
                          <span className="font-semibold opacity-65">@{msg.senderUsername}</span>
                        </div>
                      )}
                      <div className="break-words">{msg.body}</div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={listEndRef} />
          </div>

          {/* Quick Positive Cheers */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]/40 px-3 py-2">
            {QUICK_CHEERS.map((cheer) => (
              <button
                key={cheer}
                type="button"
                onClick={() => void sendText(cheer)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--milo-border)] bg-[var(--milo-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--milo-text-muted)] hover:border-sky-400 hover:text-white"
              >
                <Sparkles className="h-3 w-3 text-sky-400" />
                {cheer}
              </button>
            ))}
          </div>

          {statusError && (
            <div className="mx-3 mt-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300">
              {statusError}
            </div>
          )}

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendText(draft);
            }}
            className="flex gap-2 p-3"
          >
            <input
              type="text"
              maxLength={240}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (statusError) setStatusError(null);
              }}
              placeholder={
                selectedFriend
                  ? `Message ${selectedFriend.displayName} live…`
                  : 'Say hello live to the Study Lounge…'
              }
              className="min-w-0 flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={!draft.trim() || sending}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-black text-white disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

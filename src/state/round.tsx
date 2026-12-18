// Today's round. The server owns the clock and the score: the app starts an attempt, shows the question,
// counts down from the server's start time, and sends the guess. The answer only arrives with the reveal.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { api, type Reveal, type StartedAttempt } from '@/lib/api';
import { localDeadline } from '@/lib/standing';

type Round = {
  attempt: StartedAttempt | null;
  /** When the answer window ends, in this phone's clock (ms). */
  deadline: number | null;
  reveal: Reveal | null;
  /** Calls start_attempt(). Throws GameError (e.g. already_played). */
  start: () => Promise<void>;
  /** Calls lock_attempt(). guess = null when the clock ran out. */
  lock: (guess: number | null) => Promise<Reveal>;
  /** Loads today's finished result (for coming back to the app later). */
  loadReveal: () => Promise<void>;
  reset: () => void;
};

const RoundContext = createContext<Round | null>(null);

export function RoundProvider({ children }: { children: ReactNode }) {
  const [attempt, setAttempt] = useState<StartedAttempt | null>(null);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);

  const start = useCallback(async () => {
    setReveal(null);
    const a = await api.startAttempt();
    setDeadline(
      localDeadline({
        startedAt: a.started_at,
        serverNow: a.server_now,
        receivedAt: Date.now(),
        windowSeconds: a.answer_window_seconds,
      }),
    );
    setAttempt(a);
  }, []);

  const lock = useCallback(
    async (guess: number | null) => {
      if (!attempt) throw new Error('No attempt in progress');
      const r = await api.lockAttempt(attempt.attempt_id, guess);
      setReveal(r);
      return r;
    },
    [attempt],
  );

  const loadReveal = useCallback(async () => {
    setReveal(await api.getReveal());
  }, []);

  const reset = useCallback(() => {
    setAttempt(null);
    setDeadline(null);
    setReveal(null);
  }, []);

  const value = useMemo(
    () => ({ attempt, deadline, reveal, start, lock, loadReveal, reset }),
    [attempt, deadline, reveal, start, lock, loadReveal, reset],
  );
  return <RoundContext.Provider value={value}>{children}</RoundContext.Provider>;
}

export function useRound(): Round {
  const round = useContext(RoundContext);
  if (!round) throw new Error('useRound must be used inside RoundProvider');
  return round;
}

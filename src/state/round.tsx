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
  /** Calls start_followup(). Throws GameError (e.g. main_not_finished). */
  startFollowup: (position: number) => Promise<void>;
  /** Loads today's finished result (for coming back to the app later): 0 = main question, 1-2 = follow-ups. */
  loadReveal: (position?: number) => Promise<void>;
  reset: () => void;
};

const RoundContext = createContext<Round | null>(null);

export function RoundProvider({ children }: { children: ReactNode }) {
  const [attempt, setAttempt] = useState<StartedAttempt | null>(null);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);

  const begin = useCallback(async (load: () => Promise<StartedAttempt>) => {
    const a = await load();
    setDeadline(
      localDeadline({
        startedAt: a.started_at,
        serverNow: a.server_now,
        receivedAt: Date.now(),
        windowSeconds: a.answer_window_seconds,
      }),
    );
    setAttempt(a);
    setReveal(null);
  }, []);
  const start = useCallback(() => begin(api.startAttempt), [begin]);
  const startFollowup = useCallback((position: number) => begin(() => api.startFollowup(position)), [begin]);

  const lock = useCallback(
    async (guess: number | null) => {
      if (!attempt) throw new Error('No attempt in progress');
      const r = await api.lockAttempt(attempt.attempt_id, guess);
      setReveal(r);
      return r;
    },
    [attempt],
  );

  const loadReveal = useCallback(async (position = 0) => {
    setReveal(await api.getReveal(position));
  }, []);

  const reset = useCallback(() => {
    setAttempt(null);
    setDeadline(null);
    setReveal(null);
  }, []);

  const value = useMemo(
    () => ({ attempt, deadline, reveal, start, startFollowup, lock, loadReveal, reset }),
    [attempt, deadline, reveal, start, startFollowup, lock, loadReveal, reset],
  );
  return <RoundContext.Provider value={value}>{children}</RoundContext.Provider>;
}

export function useRound(): Round {
  const round = useContext(RoundContext);
  if (!round) throw new Error('useRound must be used inside RoundProvider');
  return round;
}

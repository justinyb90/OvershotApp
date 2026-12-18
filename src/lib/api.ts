// Typed wrappers for the database functions in supabase/migrations. All game rules run on the server;
// the app only displays what these return.
import { supabase } from './supabase';

export type AttemptStatus = 'in_progress' | 'answered' | 'forfeited' | 'timed_out' | 'passed';

export type Today = {
  game_date: string;
  next_game_at: string;
  server_now: string;
  answer_window_seconds: number;
  profile: { display_name: string; current_streak: number; longest_streak: number } | null;
  /** null when no question is scheduled today. */
  question_number: number | null;
  attempt_status: AttemptStatus | null;
  score: number | null;
};

/** What "I'm ready" returns: the question, never the answer. */
export type StartedAttempt = {
  attempt_id: string;
  started_at: string;
  server_now: string;
  answer_window_seconds: number;
  question: { number: number; text: string; unit: string; min: number; max: number };
};

export type Reveal = {
  attempt_id: string;
  status: AttemptStatus;
  guess: number | null;
  seconds: number | null;
  score: number;
  accuracy: number | null;
  bonus: number | null;
  /** Share of today's answered players who scored lower (0-100). null unless answered. */
  percentile: number | null;
  rank: number | null;
  players: number;
  /** True once the game day is over, so the ranking won't change. */
  final: boolean;
  question: {
    number: number;
    text: string;
    unit: string;
    min: number;
    max: number;
    answer: number;
    source_name: string;
    source_url: string;
    data_year: string;
    /** Optional one-liner shown under the answer, like "In an Ipsos study, Americans guessed 22%." */
    hook: string | null;
  };
};

/** Error codes raised by the database functions. */
export type GameErrorCode =
  | 'not_signed_in'
  | 'no_profile'
  | 'must_be_13_plus'
  | 'bad_display_name'
  | 'no_question_today'
  | 'already_played'
  | 'attempt_not_found'
  | 'not_finished'
  | 'network';

export class GameError extends Error {
  constructor(
    public code: GameErrorCode,
    message: string,
  ) {
    super(message);
  }
}

const KNOWN: GameErrorCode[] = [
  'not_signed_in',
  'no_profile',
  'must_be_13_plus',
  'bad_display_name',
  'no_question_today',
  'already_played',
  'attempt_not_found',
  'not_finished',
];

/** Give up on a request after this long, so screens show an error instead of spinning forever. */
const TIMEOUT_MS = 12_000;

async function call<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new GameError('network', `${fn}: no answer from the server after ${TIMEOUT_MS / 1000}s`)),
      TIMEOUT_MS,
    );
  });
  let result;
  try {
    result = await Promise.race([supabase.rpc(fn, args), timeout]);
  } catch (e) {
    console.warn('[overshot]', fn, e);
    if (e instanceof GameError) throw e;
    throw new GameError('network', `${fn}: ${e instanceof Error ? e.message : String(e)}`);
  } finally {
    clearTimeout(timer);
  }
  const { data, error } = result;
  if (error) {
    console.warn('[overshot]', fn, error.message);
    const code = KNOWN.find((k) => error.message.includes(k)) ?? 'network';
    throw new GameError(code, error.message);
  }
  return data as T;
}

/** Numbers come back from Postgres `numeric` as numbers in JSON; keep the types honest anyway. */
const num = (n: unknown) => (n === null || n === undefined ? null : Number(n));

export const api = {
  getToday: () => call<Today>('get_today'),
  saveProfile: (displayName: string) =>
    call<{ display_name: string }>('save_profile', { p_display_name: displayName, p_confirm_13_plus: true }),
  startAttempt: async () => {
    const s = await call<StartedAttempt>('start_attempt');
    return { ...s, question: { ...s.question, min: Number(s.question.min), max: Number(s.question.max) } };
  },
  /** Pass null when the clock ran out on the phone; the server decides either way. */
  lockAttempt: async (attemptId: string, guess: number | null) =>
    normalizeReveal(await call<Reveal>('lock_attempt', { p_attempt_id: attemptId, p_guess: guess })),
  getReveal: async () => normalizeReveal(await call<Reveal>('get_reveal')),
};

function normalizeReveal(r: Reveal): Reveal {
  return {
    ...r,
    guess: num(r.guess),
    seconds: num(r.seconds),
    accuracy: num(r.accuracy),
    percentile: num(r.percentile),
    question: { ...r.question, min: Number(r.question.min), max: Number(r.question.max), answer: Number(r.question.answer) },
  };
}

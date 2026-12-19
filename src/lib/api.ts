// Typed wrappers for the database functions in supabase/migrations. All game rules run on the server;
// the app only displays what these return.
import { supabase } from './supabase';

export type AttemptStatus = 'in_progress' | 'answered' | 'forfeited' | 'timed_out' | 'passed';

/** The day so far: follow-up progress and the day total. Never has question text or answers. */
export type Day = {
  main_finished: boolean;
  /** Main question score (0 after a miss). */
  main_score: number;
  /** Multiplier the next follow-up will use, from the main question's accuracy. */
  multiplier: number;
  followup_count: number;
  followups: { position: number; status: AttemptStatus | null; points: number | null; multiplier: number | null }[];
  followup_points: number;
  day_total: number;
};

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
  day: Day;
};

/** What "I'm ready" returns: the question, never the answer. */
export type StartedAttempt = {
  attempt_id: string;
  started_at: string;
  server_now: string;
  answer_window_seconds: number;
  /** 0 = the main question, 1 and 2 = follow-ups. */
  position: number;
  /** Follow-ups only. */
  followup_count?: number;
  multiplier?: number;
  question: { number: number; text: string; unit: string; min: number; max: number };
};

export type Reveal = {
  attempt_id: string;
  status: AttemptStatus;
  /** 0 = the main question, 1 and 2 = follow-ups. */
  position: number;
  /** Follow-ups only: the multiplier and the points it earned (score x multiplier). */
  multiplier: number | null;
  points: number | null;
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
  day: Day;
};

/** What the share card shows (get_share_card). Never the question text, the real number or the guess. */
export type ShareCard = {
  question_number: number;
  game_date: string;
  status: AttemptStatus;
  /** How far off the main guess was, in the question's unit. null after a miss. */
  off_by: number | null;
  unit: string;
  seconds: number | null;
  score: number;
  percentile: number | null;
  rank: number | null;
  players: number;
  final: boolean;
  /** Consecutive answered days ending today. */
  streak: number;
  /** The last 7 game days, oldest first. off_pct = how far off, in percent of the slider range. */
  week: { date: string; status: AttemptStatus | null; off_pct: number | null }[];
  /** Today's finished throws: the main question (position 0) and any follow-ups played. */
  throws: { position: number; status: AttemptStatus; off_pct: number | null }[];
  day: Day;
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
  | 'main_not_finished'
  | 'previous_not_finished'
  | 'no_followup'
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
  'main_not_finished',
  'previous_not_finished',
  'no_followup',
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
  getToday: async () => {
    const t = await call<Today>('get_today');
    return { ...t, day: normalizeDay(t.day) };
  },
  saveProfile: (displayName: string) =>
    call<{ display_name: string }>('save_profile', { p_display_name: displayName, p_confirm_13_plus: true }),
  startAttempt: async () => normalizeStarted(await call<StartedAttempt>('start_attempt')),
  /** Starts follow-up 1 or 2 once the main question is finished. Returns its text, never its answer. */
  startFollowup: async (position: number) =>
    normalizeStarted(await call<StartedAttempt>('start_followup', { p_position: position })),
  /** Pass null when the clock ran out on the phone; the server decides either way. */
  lockAttempt: async (attemptId: string, guess: number | null) =>
    normalizeReveal(await call<Reveal>('lock_attempt', { p_attempt_id: attemptId, p_guess: guess })),
  /** Today's finished result: the main question (0) or a follow-up (1, 2). */
  getReveal: async (position = 0) => normalizeReveal(await call<Reveal>('get_reveal', { p_position: position })),
  /** Today's share card. Throws not_finished until the main question is done. */
  getShareCard: async (): Promise<ShareCard> => {
    const c = await call<ShareCard>('get_share_card');
    return {
      ...c,
      off_by: num(c.off_by),
      seconds: num(c.seconds),
      percentile: num(c.percentile),
      week: c.week.map((d) => ({ ...d, off_pct: num(d.off_pct) })),
      throws: (c.throws ?? []).map((t) => ({ ...t, position: Number(t.position), off_pct: num(t.off_pct) })),
      day: normalizeDay(c.day),
    };
  },
};

function normalizeStarted(s: StartedAttempt): StartedAttempt {
  return {
    ...s,
    position: Number(s.position ?? 0),
    multiplier: s.multiplier === undefined ? undefined : Number(s.multiplier),
    question: { ...s.question, min: Number(s.question.min), max: Number(s.question.max) },
  };
}

function normalizeDay(d: Day): Day {
  return {
    ...d,
    multiplier: Number(d.multiplier),
    followups: d.followups.map((f) => ({ ...f, multiplier: num(f.multiplier) })),
  };
}

function normalizeReveal(r: Reveal): Reveal {
  return {
    ...r,
    guess: num(r.guess),
    seconds: num(r.seconds),
    accuracy: num(r.accuracy),
    percentile: num(r.percentile),
    position: Number(r.position ?? 0),
    multiplier: num(r.multiplier),
    day: normalizeDay(r.day),
    question: { ...r.question, min: Number(r.question.min), max: Number(r.question.max), answer: Number(r.question.answer) },
  };
}

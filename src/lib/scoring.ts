// Scoring (CLAUDE.md section 5). Pure functions, mirrored later by the Postgres function in stage 2.

/** Seconds a player has to lock in an answer. */
export const ANSWER_WINDOW_SECONDS = 15;
/** Max speed bonus, awarded for an instant, perfect answer. */
export const MAX_SPEED_BONUS = 20;
/** Off by this many points (percent of the slider range) or more scores 0 (Justin, Dec 18: big misses get almost nothing). */
export const ZERO_POINT_ERROR = 30;

export type ScoreInput = {
  guess: number;
  actual: number;
  /** Seconds from "I'm ready" to "Lock it in". */
  seconds: number;
  min?: number;
  max?: number;
};

export type ScoreResult = {
  /** Absolute distance from the real number, in the question's unit (points for percentages). */
  offBy: number;
  direction: 'over' | 'under' | 'exact';
  /** 0..100. Drops fast: off by 5 keeps 69, off by 10 keeps 44, off by 20 keeps 11, off by 30+ scores 0. */
  accuracy: number;
  /** 0..1. 1 is instant, 0 at the buzzer. */
  speed: number;
  /** 0..20, scaled by accuracy, so a wrong guess (accuracy 0) gets no bonus. */
  bonus: number;
  /** accuracy + bonus, rounded. Max 120. */
  score: number;
  /** accuracy + unrounded speed bonus. Used only to rank players, so fewer of them tie. */
  exact: number;
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function scoreAttempt({ guess, actual, seconds, min = 0, max = 100 }: ScoreInput): ScoreResult {
  if (!(max > min)) throw new Error('max must be greater than min');
  const diff = guess - actual;
  const offBy = Math.abs(diff);
  // [GUESS] error as a percent of the slider range; identical to offBy for 0-100 questions.
  const errorPct = (offBy * 100) / (max - min);
  // Curve that drops fast near the answer and flattens toward 0: 100 * (1 - error/30)^2.
  const accuracy = 100 * (1 - Math.min(errorPct, ZERO_POINT_ERROR) / ZERO_POINT_ERROR) ** 2;
  const speed = clamp(1 - seconds / ANSWER_WINDOW_SECONDS, 0, 1);
  const bonus = Math.round((MAX_SPEED_BONUS * speed * accuracy) / 100);
  return {
    offBy,
    direction: diff > 0 ? 'over' : diff < 0 ? 'under' : 'exact',
    accuracy,
    speed,
    bonus,
    // [GUESS] accuracy can be fractional when the real number has decimals (e.g. 15.4%); the stored score is an int.
    score: Math.round(accuracy + bonus),
    exact: accuracy * (1 + (MAX_SPEED_BONUS / 100) * speed),
  };
}

/** "9.6", "11", "0.5": one decimal at most, no trailing ".0". */
export function formatPoints(n: number): string {
  return String(Math.round(n * 10) / 10);
}

/** "6.2s" */
export function formatSeconds(seconds: number): string {
  return `${(Math.round(seconds * 10) / 10).toFixed(1)}s`;
}

// Follow-ups (CLAUDE.md sections 4a and 5). Mirrored by followup_multiplier() / followup_points() in Postgres;
// both are checked against followup-cases.json.

/**
 * Multiplier for the day's follow-ups, from the main question's accuracy (speed doesn't count):
 * 1 + accuracy / 100, rounded to one decimal, so 1.0x to 2.0x. A missed main question gives 1.0x.
 */
export function followupMultiplier(mainAccuracy: number | null): number {
  const a = clamp(mainAccuracy ?? 0, 0, 100);
  return 1 + Math.round((a / 100) * 10) / 10;
}

/** A follow-up's points: its unrounded score (accuracy + speed bonus, max 120) times the multiplier. Max 240. */
export function followupPoints(scoreExact: number, multiplier: number): number {
  return Math.round(scoreExact * multiplier);
}

/** "1.7x", "2x" */
export function formatMultiplier(m: number): string {
  return `${formatPoints(m)}x`;
}

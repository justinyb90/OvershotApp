// What the end-of-day share card says (CLAUDE.md section 4 item 5). Pure functions (tested).
// The card never shows the question, the real number or the guess, so it can't spoil the day for anyone.
import type { ShareCard } from './api';
import { formatPoints, formatSeconds } from './scoring';
import { MIN_PLAYERS_FOR_PERCENTILE } from './standing';

/** The big line: where the player ranks among everyone who played the main question today. */
export function rankHeadline(c: Pick<ShareCard, 'status' | 'percentile' | 'rank' | 'players' | 'final'>): {
  big: string;
  line: string;
} {
  const when = c.final ? 'today' : 'so far today';
  if (c.status !== 'answered' || c.percentile === null || c.rank === null) {
    return {
      big: '❌ Missed',
      line: c.status === 'forfeited' ? 'Left the app mid-question' : 'The clock ran out',
    };
  }
  if (c.players < MIN_PLAYERS_FOR_PERCENTILE) {
    return { big: `#${c.rank} of ${c.players}`, line: `players ${when}` };
  }
  const top = Math.max(1, Math.round(100 - c.percentile));
  const better = Math.round(c.percentile);
  return { big: `Top ${top}%`, line: better > 0 ? `Better than ${better}% of players ${when}` : `of players ${when}` };
}

/** "Off by 9.7 points", "Off by 2 points", "Bullseye". Percentage questions are measured in points. */
export function offByLabel(c: Pick<ShareCard, 'off_by' | 'unit'>): string | null {
  if (c.off_by === null) return null;
  if (c.off_by === 0) return 'Bullseye';
  const n = formatPoints(c.off_by);
  if (c.unit === '%') return `Off by ${n} ${n === '1' ? 'point' : 'points'}`;
  return `Off by ${n}${c.unit}`;
}

export type Tile = 'played' | 'missed' | 'none';

/** One mini target per day of the 7-day strip. A missed main question shows ×, even if follow-ups scored. */
export function tileFor(d: Pick<ShareCard['week'][number], 'status'>): Tile {
  if (d.status === 'answered') return 'played';
  if (d.status === 'forfeited' || d.status === 'timed_out' || d.status === 'passed') return 'missed';
  return 'none';
}

/** "3-day streak", "1-day streak", "Streak starts tomorrow" */
export function streakLabel(streak: number): string {
  return streak > 0 ? `${streak}-day streak` : 'Streak starts tomorrow';
}

/** Weekday initial for a "YYYY-MM-DD" game date (M T W T F S S), independent of the phone's time zone. */
export function weekdayInitial(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return 'SMTWTFS'[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

/** The small stats under the headline. Follow-ups add to the day total only. */
export function cardStats(c: Pick<ShareCard, 'status' | 'seconds' | 'score' | 'day'>): { label: string; value: string }[] {
  const answered = c.status === 'answered';
  const stats = [
    { label: 'Score', value: answered ? String(c.score) : '0' },
    { label: 'Speed', value: answered && c.seconds !== null ? formatSeconds(c.seconds) : '–' },
  ];
  if (c.day.followup_count > 0) stats.push({ label: 'Day total', value: String(c.day.day_total) });
  return stats;
}

// The target (the app icon's dartboard). One dot for the day's total score: a perfect day lands dead center,
// 0 points lands on the outer ring. Only the distance means anything; the dot always sits on the logo's angle.

/** Ring radii, as a share of the outer ring: the same proportions as the app icon. */
export const RINGS = [0.24, 0.56, 1] as const;

/** Angle of the dot (degrees, 0 = right, counterclockwise): up and to the right, like the line in the logo. */
export const DOT_ANGLE = 40;

/**
 * Pulls the dot toward the center, since nobody scores near the 600 max: half the max lands inside the middle
 * ring, a quarter just outside it.
 */
export const RADIUS_CURVE = 1.6;

/** Where the day's dot lands, as a share of the outer ring's radius: 0 = perfect day, 1 = no points. */
export function totalRadius(total: number, max: number): number {
  if (max <= 0) return 1;
  const share = Math.min(1, Math.max(0, total / max));
  return Math.pow(1 - share, RADIUS_CURVE);
}

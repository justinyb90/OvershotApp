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

export type Tile = 'close' | 'played' | 'missed' | 'none';

/** Within this many percent of the range counts as a close day on the 7-day strip (score 69+ before speed). */
export const CLOSE_PCT = 5;

/** One tile per day of the 7-day strip. */
export function tileFor(d: ShareCard['week'][number]): Tile {
  if (d.status === 'answered') return d.off_pct !== null && d.off_pct <= CLOSE_PCT ? 'close' : 'played';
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

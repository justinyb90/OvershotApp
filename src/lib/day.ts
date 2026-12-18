// The day's follow-up progress (CLAUDE.md section 4a). Pure functions (tested).
import type { Day } from './api';

/** The next follow-up to play (1 or 2), or null when there's none left or the main question isn't finished. */
export function nextFollowup(day: Pick<Day, 'main_finished' | 'followups'>): number | null {
  if (!day.main_finished) return null;
  const next = [...day.followups].sort((a, b) => a.position - b.position).find((f) => f.status === null);
  return next ? next.position : null;
}

/** How many follow-ups are still unplayed today. */
export function followupsLeft(day: Pick<Day, 'main_finished' | 'followups'>): number {
  return day.followups.filter((f) => f.status === null).length;
}

/** "2 more on this topic", "1 more on this topic" */
export function moreLabel(left: number): string {
  return `${left} more on this topic`;
}

// How today's result compares with everyone else, and small time helpers. Pure functions (tested).

/** Below this many players, show "Rank 3 of 12" instead of a percentile. [GUESS, CLAUDE.md section 5] */
export const MIN_PLAYERS_FOR_PERCENTILE = 20;

export type Standing = { value: string; label: string };

/**
 * `percentile` = share of today's answered players who scored lower (0-100).
 * Until the day is over the numbers can still move, so they're labelled "so far".
 */
export function standingFor(r: {
  percentile: number | null;
  rank: number | null;
  players: number;
  final: boolean;
}): Standing | null {
  if (r.percentile === null || r.rank === null || r.players < 1) return null;
  const suffix = r.final ? 'today' : 'so far';
  if (r.players < MIN_PLAYERS_FOR_PERCENTILE) {
    return { value: `#${r.rank}`, label: `of ${r.players} ${suffix}` };
  }
  const top = Math.max(1, Math.round(100 - r.percentile));
  return { value: `Top ${top}%`, label: `of players ${suffix}` };
}

/**
 * When the answer window ends, in this phone's clock. Uses the server's start time and clock,
 * so a phone with the wrong time still counts down correctly.
 */
export function localDeadline(opts: {
  startedAt: string;
  serverNow: string;
  receivedAt: number;
  windowSeconds: number;
}): number {
  const elapsedOnServer = Date.parse(opts.serverNow) - Date.parse(opts.startedAt);
  return opts.receivedAt + opts.windowSeconds * 1000 - Math.max(0, elapsedOnServer);
}

/** "4h 12m", "12m", "<1m" */
export function formatCountdown(ms: number): string {
  if (ms < 60_000) return '<1m';
  const totalMin = Math.floor(ms / 60_000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

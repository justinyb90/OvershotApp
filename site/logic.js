// Pure game logic: scoring, where an arrow lands, and the words on the scorecard.
// Scoring is the app's formula (src/lib/scoring.ts), checked against the same scoring-cases.json.

export const SHOT_SECONDS = 10;
export const MAX_SPEED_BONUS = 20;
/** Off by this many points or more scores 0, and the arrow misses the board. */
export const BOARD_EDGE = 30;
/** Shown on the scorecard, so anyone who sees one can find the game. */
export const SITE = 'overshotapp.com';
export const MAX_SHOT = 100 + MAX_SPEED_BONUS;

/** Rings from the center out: `within` = off by at most this many points, `r` = share of the board's radius. */
export const RINGS = [
  { within: 3, r: 0.2, label: 'Bullseye' },
  { within: 10, r: 0.48, label: 'Inner ring' },
  { within: 20, r: 0.75, label: 'Middle ring' },
  { within: BOARD_EDGE, r: 1, label: 'Outer ring' },
];

const EDGE_GAP = 0.05;

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function scoreGuess({ guess, actual, seconds, min = 0, max = 100, windowSeconds = SHOT_SECONDS }) {
  const offBy = Math.abs(guess - actual);
  const errorPct = (offBy * 100) / (max - min);
  const accuracy = 100 * (1 - Math.min(errorPct, BOARD_EDGE) / BOARD_EDGE) ** 2;
  const speed = clamp(1 - seconds / windowSeconds, 0, 1);
  const bonus = Math.round((MAX_SPEED_BONUS * speed * accuracy) / 100);
  return { offBy, accuracy, bonus, score: Math.round(accuracy + bonus) };
}

/** The ring for a guess this far off, or null if it missed the board. Exactly 30 off scores 0, so it misses too. */
export function ringFor(offBy) {
  return offBy >= BOARD_EDGE ? null : RINGS.find((ring) => offBy <= ring.within);
}

/** Distance from the center as a share of the board's radius, always inside the right ring. null = missed the board. */
export function landingRadius(offBy) {
  if (offBy >= BOARD_EDGE) return null;
  const i = RINGS.findIndex((ring) => offBy <= ring.within);
  const ring = RINGS[i];
  // Keep the tip a little inside both edges of the ring, so it never looks like it's on the line.
  const inner = i === 0 ? { within: 0, r: 0 } : { within: RINGS[i - 1].within, r: RINGS[i - 1].r + EDGE_GAP };
  return inner.r + ((ring.r - EDGE_GAP - inner.r) * (offBy - inner.within)) / (ring.within - inner.within);
}

/** A finished shot plus its question: `shot` is { status: 'hit' | 'late' | 'left', guess, seconds }. */
export function resultFor(shot, question) {
  if (shot.status !== 'hit') return { ...shot, offBy: null, score: 0, bonus: 0, ring: null };
  const s = scoreGuess({ guess: shot.guess, actual: question.answer, seconds: shot.seconds });
  return { ...shot, offBy: s.offBy, score: s.score, bonus: s.bonus, ring: ringFor(s.offBy) };
}

export const totalScore = (results) => results.reduce((sum, r) => sum + r.score, 0);

export function offByText(result) {
  if (result.offBy === null) return 'No shot';
  if (result.offBy === 0) return 'Spot on';
  return `Off by ${result.offBy}`;
}

/** Encouraging at every level (CLAUDE.md section 10). */
export function titleFor(total, max) {
  const share = total / max;
  if (share >= 0.85) return 'Dead center';
  if (share >= 0.6) return 'Sharp eye';
  if (share >= 0.35) return 'On the board';
  if (share >= 0.12) return 'Finding the range';
  return 'Full of surprises';
}

/** Plain-text result to paste in a message. No topic, no answers. */
export function resultText(results, label, tagline) {
  return [
    `Overshot, ${label.toLowerCase()}`,
    ...results.map((r, i) => `Arrow ${i + 1}: ${offByText(r).toLowerCase()}`),
    `${totalScore(results)} of ${results.length * MAX_SHOT} points`,
    tagline,
    `https://${SITE}`,
  ].join('\n');
}

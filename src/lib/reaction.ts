// The short reaction shown on the reveal, based on how close the answer was.
// Kept encouraging on purpose: no "wrong", no shaming (CLAUDE.md section 1).

export type Reaction = { label: string; tone: 'close' | 'neutral' };

/** `errorPct` is the distance from the real number as a percent of the slider range (0-100). */
export function reactionFor(errorPct: number | null): Reaction {
  if (errorPct === null) return { label: "Time's up", tone: 'neutral' };
  if (errorPct === 0) return { label: 'Bullseye', tone: 'close' };
  if (errorPct <= 2) return { label: 'So close', tone: 'close' };
  if (errorPct <= 5) return { label: 'Nice one', tone: 'close' };
  if (errorPct <= 10) return { label: 'Not bad', tone: 'neutral' };
  if (errorPct <= 25) return { label: 'Getting there', tone: 'neutral' };
  return { label: 'Surprised?', tone: 'neutral' };
}

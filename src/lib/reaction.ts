// The friendly reaction shown on the reveal, based on how close the answer was.
// Kept encouraging on purpose: no "wrong", no shaming (CLAUDE.md section 1).

export type Reaction = { emoji: string; label: string };

/** `errorPct` is the distance from the real number as a percent of the slider range (0-100). */
export function reactionFor(errorPct: number | null): Reaction {
  if (errorPct === null) return { emoji: '⏰', label: "Time's up!" };
  if (errorPct === 0) return { emoji: '🎯', label: 'Bullseye!' };
  if (errorPct <= 2) return { emoji: '🔥', label: 'So close!' };
  if (errorPct <= 5) return { emoji: '🙌', label: 'Nice one!' };
  if (errorPct <= 10) return { emoji: '👍', label: 'Not bad!' };
  if (errorPct <= 25) return { emoji: '🤔', label: 'Getting there' };
  return { emoji: '😮', label: 'Surprised?' };
}

import { reactionFor } from './reaction';

describe('reactionFor', () => {
  it.each([
    [null, "Time's up", 'neutral'],
    [0, 'Bullseye', 'close'],
    [1.5, 'So close', 'close'],
    [2, 'So close', 'close'],
    [4, 'Nice one', 'close'],
    [9.6, 'Not bad', 'neutral'],
    [20, 'Getting there', 'neutral'],
    [60, 'Surprised?', 'neutral'],
  ])('errorPct %p -> %p', (pct, label, tone) => {
    expect(reactionFor(pct)).toEqual({ label, tone });
  });
});

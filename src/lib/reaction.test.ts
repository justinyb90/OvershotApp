import { reactionFor } from './reaction';

describe('reactionFor', () => {
  it.each([
    [null, "Time's up!"],
    [0, 'Bullseye!'],
    [1.5, 'So close!'],
    [2, 'So close!'],
    [4, 'Nice one!'],
    [9.6, 'Not bad!'],
    [20, 'Getting there'],
    [60, 'Surprised?'],
  ])('errorPct %p -> %p', (pct, label) => {
    expect(reactionFor(pct).label).toBe(label);
  });
});

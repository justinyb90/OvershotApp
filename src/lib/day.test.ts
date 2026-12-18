import { followupsLeft, moreLabel, nextFollowup } from './day';

const f = (position: number, status: 'answered' | 'timed_out' | 'in_progress' | null) => ({
  position,
  status,
  points: null,
  multiplier: null,
});

describe('nextFollowup', () => {
  it('waits for the main question', () => {
    expect(
      nextFollowup({
        main_finished: false,
        followups: [f(1, null), f(2, null)],
      }),
    ).toBeNull();
  });
  it('goes in order', () => {
    expect(
      nextFollowup({
        main_finished: true,
        followups: [f(2, null), f(1, null)],
      }),
    ).toBe(1);
    expect(
      nextFollowup({
        main_finished: true,
        followups: [f(1, 'answered'), f(2, null)],
      }),
    ).toBe(2);
  });
  it('is null when both are played or none exist', () => {
    expect(
      nextFollowup({
        main_finished: true,
        followups: [f(1, 'answered'), f(2, 'timed_out')],
      }),
    ).toBeNull();
    expect(nextFollowup({ main_finished: true, followups: [] })).toBeNull();
  });
});

describe('followupsLeft', () => {
  it('counts unplayed follow-ups', () => {
    expect(
      followupsLeft({
        main_finished: true,
        followups: [f(1, 'answered'), f(2, null)],
      }),
    ).toBe(1);
    expect(moreLabel(2)).toBe('2 more on this topic');
  });
});

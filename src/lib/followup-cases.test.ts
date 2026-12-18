// Shared cases: the same file is checked against followup_multiplier() / followup_points() in
// supabase/tests/followups.test.sql, so the app and the server can't drift apart.
import cases from './followup-cases.json';
import { followupMultiplier, followupPoints, formatMultiplier, scoreAttempt } from './scoring';

describe('follow-up multiplier', () => {
  it.each(cases.multipliers)('main off by $main_off_by -> $multiplier x', (c) => {
    expect(scoreAttempt({ guess: 50 + c.main_off_by, actual: 50, seconds: 0 }).accuracy).toBeCloseTo(
      c.main_accuracy,
      4,
    );
    expect(followupMultiplier(c.main_accuracy)).toBe(c.multiplier);
  });

  it('gives 1.0x when the main question was missed', () => {
    expect(followupMultiplier(null)).toBe(1);
  });
});

describe('follow-up points', () => {
  it.each(cases.points)('$score_exact x $multiplier = $points', (c) => {
    expect(followupPoints(c.score_exact, c.multiplier)).toBe(c.points);
  });

  it('matches the spec example: main off by 5, follow-up off by 3 in 4 s -> 158', () => {
    const m = followupMultiplier(scoreAttempt({ guess: 25, actual: 20, seconds: 3 }).accuracy);
    const f = scoreAttempt({ guess: 23, actual: 20, seconds: 4 });
    expect(m).toBe(1.7);
    expect(followupPoints(f.exact, m)).toBe(158);
  });

  it('formats the multiplier', () => {
    expect(formatMultiplier(1.7)).toBe('1.7x');
    expect(formatMultiplier(2)).toBe('2x');
  });
});

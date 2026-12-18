import { formatPoints, formatSeconds, scoreAttempt } from './scoring';

describe('scoreAttempt', () => {
  it('matches the spec example: off by 5 at 3s', () => {
    const r = scoreAttempt({ guess: 25, actual: 20, seconds: 3 });
    expect(r.accuracy).toBe(90);
    expect(r.bonus).toBe(14); // round(20 * 0.8 * 0.9) = round(14.4)
    expect(r.score).toBe(104);
    expect(r.direction).toBe('over');
  });

  it('matches the spec example: off by 30 at 3s', () => {
    const r = scoreAttempt({ guess: 20, actual: 50, seconds: 3 });
    expect(r.accuracy).toBe(40);
    expect(r.bonus).toBe(6); // round(6.4)
    expect(r.score).toBe(46);
    expect(r.direction).toBe('under');
  });

  it('gives a wrong guess (off by 50+) no points and no speed bonus, even when instant', () => {
    for (const guess of [65, 80, 100]) {
      const r = scoreAttempt({ guess, actual: 15, seconds: 0 });
      expect(r.accuracy).toBe(0);
      expect(r.bonus).toBe(0);
      expect(r.score).toBe(0);
    }
  });

  it('scores 120 for an exact, instant answer', () => {
    const r = scoreAttempt({ guess: 42, actual: 42, seconds: 0 });
    expect(r).toMatchObject({ accuracy: 100, bonus: 20, score: 120, direction: 'exact', offBy: 0 });
  });

  it('gives no speed bonus at the buzzer, and never a negative one after it', () => {
    expect(scoreAttempt({ guess: 42, actual: 42, seconds: 15 }).bonus).toBe(0);
    expect(scoreAttempt({ guess: 42, actual: 42, seconds: 16.5 }).bonus).toBe(0);
    expect(scoreAttempt({ guess: 42, actual: 42, seconds: 16.5 }).score).toBe(100);
  });

  it('handles decimal answers like 15.4%', () => {
    const r = scoreAttempt({ guess: 25, actual: 15.4, seconds: 6.2 });
    expect(r.offBy).toBeCloseTo(9.6);
    expect(r.accuracy).toBeCloseTo(80.8);
    // speed = 1 - 6.2/15 = 0.5867; bonus = round(20 * 0.5867 * 0.808) = round(9.48) = 9
    expect(r.bonus).toBe(9);
    expect(r.score).toBe(90);
  });

  it('measures error as a share of the slider range for non-percentage questions', () => {
    // Range 0-1000; off by 50 = 5% of range -> accuracy 90, same as off by 5 on a 0-100 slider.
    const r = scoreAttempt({ guess: 550, actual: 500, seconds: 3, min: 0, max: 1000 });
    expect(r.offBy).toBe(50);
    expect(r.accuracy).toBe(90);
    expect(r.bonus).toBe(14);
  });

  it('rejects an empty range', () => {
    expect(() => scoreAttempt({ guess: 1, actual: 1, seconds: 1, min: 5, max: 5 })).toThrow();
  });
});

describe('formatting', () => {
  it('formats points with at most one decimal', () => {
    expect(formatPoints(9.6)).toBe('9.6');
    expect(formatPoints(11)).toBe('11');
    expect(formatPoints(9.6000000001)).toBe('9.6');
  });

  it('formats seconds with one decimal', () => {
    expect(formatSeconds(6.23)).toBe('6.2s');
    expect(formatSeconds(3)).toBe('3.0s');
  });
});

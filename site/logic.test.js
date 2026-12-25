/* global describe, it, expect */
import cases from '../src/lib/scoring-cases.json';
import { MAX_SHOT, RINGS, landingRadius, resultFor, resultText, ringFor, scoreGuess, titleFor, totalScore } from './logic';
import { round } from './round';

describe('scoring matches the app', () => {
  it.each(cases)('guess $guess vs $actual at $seconds s', (c) => {
    const r = scoreGuess({ ...c, windowSeconds: 15 });
    expect(r.accuracy).toBeCloseTo(c.accuracy, 4);
    expect(r.bonus).toBe(c.bonus);
    expect(r.score).toBe(c.score);
  });
});

describe('where arrows land', () => {
  it('puts each distance in its ring', () => {
    expect([0, 3, 4, 10, 11, 20, 21, 29].map((d) => ringFor(d).within)).toEqual([3, 3, 10, 10, 20, 20, 30, 30]);
    expect(ringFor(30)).toBeNull();
  });
  it('is 0 at the center, moves outward, and stays inside the ring', () => {
    expect(landingRadius(0)).toBe(0);
    for (let d = 1; d < 30; d++) {
      expect(landingRadius(d)).toBeGreaterThan(landingRadius(d - 1));
      expect(landingRadius(d)).toBeLessThan(ringFor(d).r);
    }
    expect(landingRadius(30)).toBeNull();
  });
  it('misses the board exactly when accuracy is 0', () => {
    for (let d = 0; d <= 100; d++) {
      expect(landingRadius(d) === null).toBe(scoreGuess({ guess: d, actual: 0, seconds: 10 }).accuracy === 0);
    }
  });
  it('has rings that grow outward to the edge', () => {
    expect(RINGS.at(-1).r).toBe(1);
  });
});

describe('results', () => {
  const [a, b, c] = round.guesses;
  const results = [
    resultFor({ status: 'hit', guess: 91, seconds: 0 }, a),
    resultFor({ status: 'hit', guess: 20, seconds: 2 }, b),
    resultFor({ status: 'left' }, c),
  ];
  it('scores hits and gives 0 for a big miss or a lost arrow', () => {
    expect(results.map((r) => r.score)).toEqual([MAX_SHOT, 0, 0]);
    expect(totalScore(results)).toBe(120);
  });
  it('keeps the topic and the answers out of the shared text', () => {
    const text = resultText(results, round.label, 'Think you know? Prove it.');
    expect(text).toBe('Overshot, test round 1\nArrow 1: spot on\nArrow 2: off by 30\nArrow 3: no shot\n120 of 360 points\nThink you know? Prove it.\nhttps://overshotapp.com');
    expect(text).not.toMatch(/immigra|democrat|republican|%/i);
  });
  it('names every score level', () => {
    expect([360, 230, 130, 50, 0].map((t) => titleFor(t, 360))).toEqual([
      'Dead center', 'Sharp eye', 'On the board', 'Finding the range', 'Full of surprises',
    ]);
  });
});

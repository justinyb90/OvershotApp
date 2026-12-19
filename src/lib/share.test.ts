import type { Day } from './api';
import { cardStats, dartAngle, dartRadius, offByLabel, rankHeadline, streakLabel, tileFor, weekdayInitial } from './share';

const day = (over: Partial<Day> = {}): Day => ({
  main_finished: true,
  main_score: 80,
  multiplier: 1.7,
  followup_count: 2,
  followups: [],
  followup_points: 232,
  day_total: 312,
  ...over,
});

describe('rankHeadline', () => {
  it('shows "Top X%" and who you beat with 20+ players', () => {
    expect(rankHeadline({ status: 'answered', percentile: 78, rank: 50, players: 230, final: false })).toEqual({
      big: 'Top 22%',
      line: 'Better than 78% of players so far today',
    });
    expect(rankHeadline({ status: 'answered', percentile: 99.9, rank: 1, players: 2000, final: true }).big).toBe('Top 1%');
  });

  it('does not say "better than 0%"', () => {
    expect(rankHeadline({ status: 'answered', percentile: 0, rank: 40, players: 40, final: true })).toEqual({
      big: 'Top 100%',
      line: 'of players today',
    });
  });

  it('shows a plain rank with fewer than 20 players', () => {
    expect(rankHeadline({ status: 'answered', percentile: 50, rank: 3, players: 12, final: false })).toEqual({
      big: '#3 of 12',
      line: 'players so far today',
    });
  });

  it('shows a miss without shaming copy', () => {
    expect(rankHeadline({ status: 'timed_out', percentile: null, rank: null, players: 5, final: false })).toEqual({
      big: '❌ Missed',
      line: 'The clock ran out',
    });
    expect(rankHeadline({ status: 'forfeited', percentile: null, rank: null, players: 5, final: false }).line).toBe(
      'Left the app mid-question',
    );
  });
});

describe('offByLabel', () => {
  it('measures percentage questions in points', () => {
    expect(offByLabel({ off_by: 9.7, unit: '%' })).toBe('Off by 9.7 points');
    expect(offByLabel({ off_by: 1, unit: '%' })).toBe('Off by 1 point');
    expect(offByLabel({ off_by: 0, unit: '%' })).toBe('Bullseye');
    expect(offByLabel({ off_by: 3, unit: ' hrs' })).toBe('Off by 3 hrs');
    expect(offByLabel({ off_by: null, unit: '%' })).toBeNull();
  });
});

describe('tileFor', () => {
  it('marks played days, misses and empty days', () => {
    expect(tileFor({ date: '2026-12-18', status: 'answered', off_pct: 5 })).toBe('played');
    expect(tileFor({ date: '2026-12-18', status: 'timed_out', off_pct: null })).toBe('missed');
    expect(tileFor({ date: '2026-12-18', status: 'forfeited', off_pct: null })).toBe('missed');
    expect(tileFor({ date: '2026-12-18', status: null, off_pct: null })).toBe('none');
  });
});

describe('streakLabel and weekdayInitial', () => {
  it('formats the streak', () => {
    expect(streakLabel(13)).toBe('13-day streak');
    expect(streakLabel(0)).toBe('Streak starts tomorrow');
  });
  it('reads the weekday from the game date, not the phone clock', () => {
    expect(weekdayInitial('2026-12-18')).toBe('F');
    expect(weekdayInitial('2026-12-20')).toBe('S');
    expect(weekdayInitial('2026-12-21')).toBe('M');
  });
});

describe('cardStats', () => {
  it('adds the day total only when there are follow-ups', () => {
    expect(cardStats({ status: 'answered', seconds: 6.24, score: 80, day: day() })).toEqual([
      { label: 'Score', value: '80' },
      { label: 'Speed', value: '6.2s' },
      { label: 'Day total', value: '312' },
    ]);
    expect(cardStats({ status: 'timed_out', seconds: null, score: 0, day: day({ followup_count: 0 }) })).toEqual([
      { label: 'Score', value: '0' },
      { label: 'Speed', value: '–' },
    ]);
  });
});

describe('dartRadius', () => {
  it('puts a bullseye in the center and each ring edge on its ring', () => {
    expect(dartRadius(0)).toBe(0);
    expect(dartRadius(5)).toBeCloseTo(0.24);
    expect(dartRadius(15)).toBeCloseTo(0.56);
    expect(dartRadius(30)).toBeCloseTo(1);
    expect(dartRadius(10)).toBeCloseTo(0.4);
  });
  it('lands just outside the target on a miss by 30+', () => {
    expect(dartRadius(31)).toBe(1.14);
    expect(dartRadius(90)).toBe(1.14);
  });
  it('gives each throw its own angle', () => {
    expect(new Set([0, 1, 2].map(dartAngle)).size).toBe(3);
  });
});

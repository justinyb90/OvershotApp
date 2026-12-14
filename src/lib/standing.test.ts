import { formatCountdown, localDeadline, standingFor } from './standing';

describe('standingFor', () => {
  it('shows a rank when few people have played', () => {
    expect(standingFor({ percentile: 50, rank: 1, players: 2, final: false })).toEqual({ value: '#1', label: 'of 2 so far' });
    expect(standingFor({ percentile: 0, rank: 12, players: 12, final: true })).toEqual({ value: '#12', label: 'of 12 today' });
  });

  it('shows "Top X%" with 20+ players, never below 1%', () => {
    expect(standingFor({ percentile: 88, rank: 5, players: 40, final: false })).toEqual({ value: 'Top 12%', label: 'of players so far' });
    expect(standingFor({ percentile: 99.9, rank: 1, players: 1000, final: true })?.value).toBe('Top 1%');
  });

  it('shows nothing for a miss', () => {
    expect(standingFor({ percentile: null, rank: null, players: 3, final: false })).toBeNull();
  });
});

describe('localDeadline', () => {
  it('uses server time, not the phone clock', () => {
    // Server says 0.4 s already passed since start; phone received the reply at t=1000.
    const d = localDeadline({
      startedAt: '2026-12-14T20:00:00.000Z',
      serverNow: '2026-12-14T20:00:00.400Z',
      receivedAt: 1000,
      windowSeconds: 15,
    });
    expect(d).toBe(1000 + 15000 - 400);
  });
});

describe('formatCountdown', () => {
  it.each([
    [30_000, '<1m'],
    [12 * 60_000, '12m'],
    [(4 * 60 + 12) * 60_000 + 5000, '4h 12m'],
  ])('%p -> %p', (ms, out) => expect(formatCountdown(ms)).toBe(out));
});

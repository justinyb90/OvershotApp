/* global describe, it, expect */
import worker, { parseAnswer } from './index';
import { playerDay, roundFor, rounds, startedRounds } from './rounds';

const play = '3f0c1b52-8a7e-4d11-9c55-0123456789ab';
const day2 = new Date('2026-12-26T08:00:00Z');
const parse = (a) => parseAnswer(JSON.stringify({ play, round: 'test-1', ...a }), day2);

describe('parseAnswer', () => {
  it('accepts what the game sends', () => {
    expect(parse({ arrow: 0, status: 'hit', guess: 1 })).toMatchObject({ arrow: 0, guess: 1, seconds: null, replay: 0 });
    expect(parse({ arrow: 5, status: 'hit', guess: 47, seconds: 3.14159, replay: true })).toMatchObject({ guess: 47, seconds: 3.1, replay: 1 });
    expect(parse({ arrow: 2, status: 'late' })).toMatchObject({ status: 'late', guess: null });
  });
  it('drops anything extra', () => {
    expect(parse({ arrow: 1, status: 'left', guess: 9, name: 'x' })).toEqual({
      play, round: 'test-1', arrow: 1, status: 'left', guess: null, seconds: null, replay: 0,
    });
  });
  it.each([
    { arrow: 6, status: 'late' },
    { arrow: 1.5, status: 'late' },
    { arrow: 0, status: 'hit', guess: 0.5 },
    { arrow: 0, status: 'late' },
    { arrow: 1, status: 'hit', guess: 101, seconds: 1 },
    { arrow: 1, status: 'hit', guess: '50', seconds: 1 },
    { arrow: 1, status: 'hit', guess: 50, seconds: 11 },
    { arrow: 1, status: 'hit', guess: 50 },
    { arrow: 1, status: 'other' },
    { arrow: 1, status: 'late', round: 'other' },
    { arrow: 1, status: 'late', play: 'me@example.com' },
  ])('refuses %j', (a) => expect(parse(a)).toBeNull());
  it('takes rounds that have started, never later ones', () => {
    expect(parse({ arrow: 1, status: 'late', round: rounds[1].id })).not.toBeNull();
    expect(parse({ arrow: 1, status: 'late', round: rounds[2].id })).toBeNull();
  });
  it('refuses text that is not an answer', () => {
    expect([parseAnswer('nope'), parseAnswer('null'), parseAnswer('[]')]).toEqual([null, null, null]);
  });
});

describe('the daily round', () => {
  const now = new Date('2026-12-26T06:00:00Z'); // 1 am in New York, 10 pm the day before in Los Angeles
  it("follows the player's own date", () => {
    expect(roundFor(playerDay('2026-12-26', now))).toMatchObject({ id: rounds[1].id, label: 'Round 2', more: true });
    expect(roundFor(playerDay('2026-12-25', now)).id).toBe(rounds[0].id);
  });
  it('holds the date to ones that exist somewhere right now', () => {
    expect(playerDay('2027-06-01', now)).toBe('2026-12-26');
    expect(playerDay('2020-01-01', now)).toBe('2026-12-25');
    expect([null, '', 'tomorrow'].map((d) => playerDay(d, now))).toEqual(Array(3).fill('2026-12-25'));
  });
  it('accepts answers from the first places to reach a new day', () => {
    const early = new Date('2026-12-25T10:30:00Z'); // 12:30 am on Dec 26 at UTC+14
    expect(startedRounds(early).at(-1).id).toBe(rounds[1].id);
  });
  it('keeps the last round up when the batch runs out', () => {
    expect(roundFor('2028-01-01')).toMatchObject({ id: rounds.at(-1).id, more: false });
  });
  it('sends one round and nothing about the others', async () => {
    const response = await worker.fetch(new Request('https://overshotapp.com/api/round?day=2020-01-01'), {});
    const body = await response.text();
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const { id } = JSON.parse(body);
    rounds.filter((r) => r.id !== id).forEach((r) => expect(body).not.toContain(r.opinion));
  });
});

describe('the bank', () => {
  it('runs one round a day, in order, with ids that are never reused', () => {
    rounds.slice(1).forEach((r, i) => expect(new Date(r.date) - new Date(rounds[i].date)).toBe(86_400_000));
    expect(new Set(rounds.map((r) => r.id)).size).toBe(rounds.length);
  });
  it.each(rounds)('$id is complete', (r) => {
    expect(r.guesses.map((q) => q.group)).toEqual(['Democrats', 'Republicans', undefined, undefined, undefined]);
    expect(r.opinion).toMatch(/\?$/);
    for (const q of r.guesses) {
      expect(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 100).toBe(true);
      expect(q.text).toMatch(/\?$/);
      expect(q.source.url).toMatch(/^https:/);
      expect(q.source.name && q.short && q.note).toBeTruthy();
    }
  });
  it('avoids the words Overshot never uses', () => {
    // Links are left out: a source's own web address may use one.
    expect(JSON.stringify(rounds, (key, value) => (key === 'url' ? undefined : value))).not.toMatch(/\b(facts?|truth|gut|wrong|misinformation|unauthorized|illegal immigra\w*)\b/i);
  });
});

/* global describe, it, expect */
import { parseAnswer } from './index';

const play = '3f0c1b52-8a7e-4d11-9c55-0123456789ab';
const parse = (a) => parseAnswer(JSON.stringify({ play, round: 'test-1', ...a }));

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
  it('refuses text that is not an answer', () => {
    expect([parseAnswer('nope'), parseAnswer('null'), parseAnswer('[]')]).toEqual([null, null, null]);
  });
});

// The web game's server code: hands out the day's round and saves answers anonymously. Everything else is a static file from site/.
// The player's IP address is used only to limit request rates and is never saved.
import { SHOT_SECONDS } from '../site/logic.js';
import { playerDay, roundFor, startedRounds } from './rounds.js';

const MAX_BODY = 500;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const between = (n, lo, hi) => typeof n === 'number' && n >= lo && n <= hi;

/** Turns a request body into a row, or null if any part of it isn't something the game sends. */
export function parseAnswer(text, now = new Date()) {
  let a;
  try {
    a = JSON.parse(text);
  } catch {
    return null;
  }
  if (!a || !UUID.test(a.play)) return null;
  // Earlier rounds still count: someone may have started just before midnight.
  const round = startedRounds(now).find((r) => r.id === a.round);
  if (!round) return null;
  if (!Number.isInteger(a.arrow) || !between(a.arrow, 0, round.guesses.length)) return null;
  const row = { play: a.play, round: a.round, arrow: a.arrow, replay: a.replay === true ? 1 : 0, status: a.status, guess: null, seconds: null };
  if (a.arrow === 0) return a.status === 'hit' && (a.guess === 0 || a.guess === 1) ? { ...row, guess: a.guess } : null;
  if (a.status === 'late' || a.status === 'left') return row;
  if (a.status !== 'hit' || !Number.isInteger(a.guess) || !between(a.guess, 0, 100) || !between(a.seconds, 0, SHOT_SECONDS)) return null;
  return { ...row, guess: a.guess, seconds: Math.round(a.seconds * 10) / 10 };
}

async function saveAnswer(request, env) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  if (request.headers.get('Origin') !== new URL(request.url).origin) return new Response(null, { status: 403 });
  const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'unknown' });
  if (!success) return new Response(null, { status: 429 });
  if (Number(request.headers.get('Content-Length') ?? Infinity) > MAX_BODY) return new Response(null, { status: 413 });
  const row = parseAnswer(await request.text());
  if (!row) return new Response(null, { status: 400 });
  // Only the first answer to each question counts.
  await env.DB.prepare('insert or ignore into answers (play, round, arrow, status, guess, seconds, replay) values (?, ?, ?, ?, ?, ?, ?)')
    .bind(row.play, row.round, row.arrow, row.status, row.guess, row.seconds, row.replay)
    .run();
  return new Response(null, { status: 204 });
}

const worker = {
  async fetch(request, env) {
    const { pathname, searchParams } = new URL(request.url);
    if (pathname === '/api/round') {
      const day = playerDay(searchParams.get('day'), new Date());
      return Response.json(roundFor(day), { headers: { 'Cache-Control': 'no-store' } });
    }
    if (pathname === '/api/answer') return saveAnswer(request, env);
    return new Response('Not found', { status: 404 });
  },
};
export default worker;

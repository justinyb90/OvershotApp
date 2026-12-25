// Sends each answer to the server (worker/index.js), tied to a random id for this play-through and nothing else.
// If sending fails, the round carries on without it.
import { round } from './today.js';

const KEY = `overshot:${round.id}:play`;
let play = null;

function current() {
  if (play) return play;
  try {
    play = JSON.parse(localStorage.getItem(KEY));
  } catch {
    // Unreadable or private mode: start a new one.
  }
  return play?.id ? play : start(false);
}

function start(replay) {
  play = { id: crypto.randomUUID(), replay };
  try {
    localStorage.setItem(KEY, JSON.stringify(play));
  } catch {
    // Private mode: the id lasts until the page closes.
  }
  return play;
}

/** "Play again": a new id, marked as a replay because the player has seen the numbers. */
export const startReplay = () => start(true);

/** `arrow` is 0 for the yes/no question, then 1 and up. */
export function record(arrow, answer) {
  try {
    const { id, replay } = current();
    const body = JSON.stringify({ play: id, round: round.id, replay, arrow, ...answer });
    // keepalive: still sent if the player is leaving the page.
    fetch('/api/answer', { method: 'POST', body, keepalive: true }).catch(() => {});
  } catch {
    // Never let this get in the way of the game.
  }
}

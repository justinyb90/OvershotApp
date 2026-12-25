import { drawCard } from './card.js';
import { BOARD_EDGE, MAX_SHOT, SHOT_SECONDS, offByText, resultFor, resultText, totalScore } from './logic.js';
import { record, startReplay } from './record.js';
import { createScene, pixelLogo } from './scene.js';
import { refresh, round } from './today.js';

const COUNT = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
const arrows = round.guesses.length;
const hardNumbers = arrows - round.guesses.filter((q) => q.group).length;
const TAGLINE = 'Think you know? Prove it.';
const PRIVACY = '<a href="privacy.html">Privacy</a>';
const KEY = `overshot:${round.id}`;
const $ = (id) => document.getElementById(id);
const panel = $('panel');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scene = createScene($('scene'), $('stage'), { calm });

/** Finished shots. The yes/no answer isn't kept on the device: it lives in `opinion` until the page closes. */
let shots = load();
let opinion = null;
/** On the home screen or the scorecard, where swapping in a new day's round interrupts nothing. */
let resting = false;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved.slice(0, round.guesses.length) : [];
  } catch {
    return [];
  }
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(shots));
  } catch {
    // Private mode: the round still works, it just isn't remembered.
  }
}

const results = () => shots.map((s, i) => resultFor(s, round.guesses[i]));

/** Swaps the panel, points the camera, and moves focus to the heading for screen readers. */
function show(html, { progress = '', board = false, end = false, rest = false } = {}) {
  resting = rest;
  panel.innerHTML = html;
  $('progress').textContent = progress;
  $('app').className = end ? 'end' : '';
  scene.show(board || end ? 'board' : 'range', results().map((r) => r.offBy));
  const heading = panel.querySelector('h1, h2');
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  scrollTo(0, 0);
}

function home() {
  show(`
    <h1>${TAGLINE}</h1>
    <p>One topic. ${COUNT[arrows]} arrows. Guess the real numbers: the closer you are, the nearer you land to the bullseye.</p>
    <button class="go" id="start">I’m ready</button>
    <p class="soft small">Takes about two minutes. Stay on this page while you play. ${PRIVACY}</p>`, { progress: round.label, rest: true });
  $('start').onclick = ask;
}

function ask() {
  show(`
    <p class="soft">First, what do you think?</p>
    <h2>${round.opinion}</h2>
    <div class="pair"><button id="yes">Yes</button><button id="no">No</button></div>
    <p class="soft small">This one isn’t scored.</p>`, { progress: round.label });
  $('yes').onclick = () => brief('yes');
  $('no').onclick = () => brief('no');
}

function brief(answer) {
  opinion = answer;
  record(0, { status: 'hit', guess: answer === 'yes' ? 1 : 0 });
  show(`
    <h2>Now guess how everyone else answered</h2>
    <p>Two arrows are for Democrats and Republicans. One may be your side. We don’t ask which. The other ${COUNT[hardNumbers].toLowerCase()} are hard numbers.</p>
    <p class="soft">${SHOT_SECONDS} seconds each. When time runs out, your arrow flies wherever you’re aiming.</p>
    <button class="go" id="shoot">Take aim</button>`, { progress: `${arrows} arrows` });
  $('shoot').onclick = () => shoot(0);
}

function shoot(n) {
  const q = round.guesses[n];
  let value = null;
  let done = false;
  const started = Date.now();
  // Counts as a lost arrow until it's shot, so reloading the page can't buy a second look.
  shots[n] = { status: 'left' };
  save();

  show(`
    <div class="timer"><div><i id="fuse"></i></div><output id="secs">${SHOT_SECONDS}</output></div>
    <h2>${q.text}</h2>
    <div class="aim"><button id="less" aria-label="One less">−</button><output id="value" class="idle">Slide to aim</output><button id="more" aria-label="One more">+</button></div>
    <div><div class="slider idle" id="slider" style="--v:50"><b></b><i></i><input type="range" id="range" min="0" max="100" value="50" aria-label="Your guess, percent"></div>
    <div class="ends"><span>0%</span><span>100%</span></div></div>
    <button class="go" id="lock" disabled>Lock it in</button>`, { progress: `Arrow ${n + 1} of ${round.guesses.length}` });

  const slider = $('slider');
  const range = $('range');
  const set = (v) => {
    if (done) return;
    value = Math.min(100, Math.max(0, Math.round(v)));
    range.value = value;
    slider.style.setProperty('--v', value);
    slider.classList.remove('idle');
    $('value').className = '';
    $('value').textContent = `${value}%`;
    $('lock').disabled = false;
  };
  const point = (e) => {
    const box = slider.getBoundingClientRect();
    set(((e.clientX - box.left) / box.width) * 100);
  };
  slider.onpointerdown = (e) => {
    slider.setPointerCapture(e.pointerId);
    point(e);
  };
  slider.onpointermove = (e) => slider.hasPointerCapture(e.pointerId) && point(e);
  range.oninput = () => set(Number(range.value));
  $('less').onclick = () => set((value ?? 50) - 1);
  $('more').onclick = () => set((value ?? 50) + 1);

  const elapsed = () => (Date.now() - started) / 1000;
  const finish = (shot) => {
    if (done) return;
    done = true;
    clearInterval(tick);
    document.removeEventListener('visibilitychange', onHide);
    shots[n] = shot;
    save();
    record(n + 1, shot);
    if (shot.status !== 'hit') return reveal(n);
    // The panel gets out of the way for the flight.
    $('app').className = 'flying';
    scene.fly(n, results()[n].offBy).then(() => reveal(n));
  };
  const release = () =>
    finish(value === null ? { status: 'late' } : { status: 'hit', guess: value, seconds: Math.min(SHOT_SECONDS, elapsed()) });
  const onHide = () => document.hidden && finish({ status: 'left' });
  document.addEventListener('visibilitychange', onHide);
  $('lock').onclick = release;
  const tick = setInterval(() => {
    const left = SHOT_SECONDS - elapsed();
    if (left <= 0) return release();
    $('secs').textContent = Math.ceil(left);
    $('fuse').style.transform = `scaleX(${left / SHOT_SECONDS})`;
  }, 100);
}

const bar = (answer, guess) =>
  `<div class="bar"><i style="width:${answer}%"></i>${guess === undefined ? '' : `<u style="left:${guess}%"></u>`}</div>`;
const sourceLink = (s) => `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`;

/** How the player's own yes/no compares with the group, in the same words for every group. */
function company(q) {
  if (!opinion || !q.group) return '';
  return opinion === 'yes' ? `You said yes. So did ${q.answer}% of ${q.group}.` : `You said no. ${q.answer}% of ${q.group} said yes.`;
}

function reveal(n) {
  const q = round.guesses[n];
  const r = results()[n];
  const last = n === round.guesses.length - 1;
  const headline = { hit: offByText(r) + (r.offBy ? (r.offBy === 1 ? ' point' : ' points') : ''), late: 'Time’s up', left: 'You left the range' }[r.status];
  const where = r.status !== 'hit' ? 'No shot' : r.ring ? r.ring.label : 'Missed the board';
  const verdict = r.offBy ? `You ${r.guess > q.answer ? 'overshot' : 'undershot'}.` : '';
  show(`
    <div class="late-in score"><h2>${headline}</h2><span class="pill">${where} · ${r.score} points</span></div>
    <div class="card late-in">
      <p class="small soft">${q.text}</p>
      <div class="nums"><div>Your guess<strong>${r.guess === undefined ? 'None' : `${r.guess}%`}</strong></div>
      <div class="real">The real number<strong id="real" aria-label="${q.answer}%">${q.answer}%</strong></div></div>
      ${bar(q.answer, r.guess)}
      <p>${[verdict, company(q)].filter(Boolean).join(' ')} <span class="soft">${q.note}</span></p>
      <p class="small soft">Source: ${sourceLink(q.source)}</p>
    </div>
    <button class="go late-in" id="next">${last ? 'See your scorecard' : 'Next arrow'}</button>`,
  { progress: `Arrow ${n + 1} of ${round.guesses.length}`, board: true });
  $('next').onclick = () => (last ? finale() : shoot(n + 1));
  if (!calm && r.status === 'hit') countUp($('real'), r.guess, q.answer);
}

/** Rolls the real number from the player's guess to the answer. */
function countUp(el, from, to) {
  const start = performance.now() + 450;
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / 700));
    el.textContent = `${Math.round(from + (to - from) * (1 - (1 - t) ** 3))}%`;
    if (t < 1 && el.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** The gap the player pictured between the two parties, against the real one. */
function gapLine(rs) {
  const [a, b] = round.guesses;
  if (rs[0].guess === undefined || rs[1].guess === undefined) return '';
  const guessed = Math.abs(rs[0].guess - rs[1].guess);
  const real = Math.abs(a.answer - b.answer);
  const end = guessed > real ? 'They’re closer than you pictured.' : guessed < real ? 'They’re further apart than you pictured.' : 'Exactly as you pictured.';
  return `<p>You put ${a.group} and ${b.group} ${guessed} points apart. The real gap is ${real}. <strong>${end}</strong></p>`;
}

async function finale() {
  const rs = results();
  const total = totalScore(rs);
  const max = rs.length * MAX_SHOT;
  show(`
    <h2>Your scorecard</h2>
    <div class="mine">
    <img id="card" alt="Scorecard: ${rs.map((r, i) => `arrow ${i + 1}, ${offByText(r).toLowerCase()}`).join('; ')}. ${total} of ${max} points.">
    <div class="pair"><button class="go" id="share">Share card</button><button id="copy">Copy as text</button></div>
    <p class="small soft" id="msg" role="status"></p>
    <p class="small soft">The card doesn’t show the topic or the answers, so friends can still play.</p>
    ${round.more ? '<p><strong>New topic at midnight Eastern.</strong></p>' : ''}
    </div>
    <div class="card">
      <h3>What the numbers say</h3>
      ${gapLine(rs)}
      ${round.guesses.map((q, i) => `<div class="row"><div><span>${q.short}</span><span>${q.answer}%</span></div>${bar(q.answer, rs[i].guess)}</div>`).join('')}
      <p class="small soft">White bar: the real number. Red mark: your guess.</p>
      <p class="small soft">${round.footnote}</p>
      <p class="small soft">Sources: ${[...new Set(round.guesses.map((q) => sourceLink(q.source)))].join('; ')}</p>
      <p class="small soft">An arrow misses the board at ${BOARD_EDGE} or more points off. Faster close shots earn up to 20 extra points.</p>
    </div>
    <button class="quiet" id="reset">Play again (test version only)</button>
    <p class="small foot">${PRIVACY}</p>`, { progress: round.label, end: true, rest: true });

  $('reset').onclick = () => {
    shots = [];
    opinion = null;
    startReplay();
    try {
      localStorage.removeItem(KEY);
    } catch {
      // Nothing was saved.
    }
    home();
  };
  const say = (text) => ($('msg').textContent = text);
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(resultText(rs, round.label, TAGLINE));
      say('Copied. Paste it anywhere.');
    } catch {
      say('Copying isn’t allowed here. Press and hold the card to save it instead.');
    }
  };
  $('share').disabled = true;
  const card = await drawCard(rs, round.label);
  if (!$('card')) return;
  $('card').src = card.url;
  $('share').disabled = false;
  $('share').onclick = async () => say(await shareCard(card.blob));
}

/** Share sheet where the browser has one, then a download, then press-and-hold. Returns what to tell the player. */
async function shareCard(blob) {
  const file = new File([blob], 'overshot.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return '';
    } catch (e) {
      if (e.name === 'AbortError') return '';
    }
  }
  // On claude.ai the page runs in a frame that only downloads through this helper.
  if (downloads) {
    try {
      await downloads.save({ filename: file.name, data: blob });
      return 'Saved. Post it anywhere.';
    } catch {
      return 'Not saved. You can also press and hold the card.';
    }
  }
  if (self === top) {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    return 'Saved to your downloads.';
  }
  return 'Press and hold the card (or right-click it) to save it.';
}
let downloads = null;
self.claude?.use?.('downloads').then((d) => (downloads = d), () => {});

document.addEventListener('visibilitychange', () => !document.hidden && resting && refresh());
$('logo').prepend(pixelLogo());
if (shots.length === round.guesses.length) finale();
else if (shots.length) reveal(shots.length - 1);
else home();

// The scorecard as a 1080 x 1350 PNG. Shows how close each arrow was, never the topic, the answers or the guesses.
import { MAX_SHOT, offByText, titleFor, totalScore } from './logic.js';
import { logoSvg, targetSvg } from './target.js';

const W = 1080;
const H = 1350;
const FONT = '"Plus Jakarta Sans", sans-serif';

const loadSvg = (svg) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });

/** Draws the card and resolves to { url, blob }. */
export async function drawCard(results, label) {
  await Promise.all([800, 700, 600].map((w) => document.fonts.load(`${w} 40px "Plus Jakarta Sans"`))).catch(() => {});
  // Let the scene (hills, ground) run past the target's own box to fill the card's width.
  const scene = targetSvg(results.map((r) => r.offBy))
    .replace('viewBox="0 0 400 400" width="400" height="400"', `viewBox="-10 -45 420 525" width="${W}" height="${H}"`);
  const [sceneImg, logoImg] = await Promise.all([loadSvg(scene), loadSvg(logoSvg.replace('width="30" height="30"', 'width="90" height="90"'))]);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  const text = (s, x, y, size, weight, color, align = 'left') => {
    g.font = `${weight} ${size}px ${FONT}`;
    g.fillStyle = color;
    g.textAlign = align;
    g.fillText(s, x, y);
  };

  g.fillStyle = '#0B1730';
  g.fillRect(0, 0, W, H);
  g.drawImage(sceneImg, 0, 0, W, H);

  g.drawImage(logoImg, 56, 44, 64, 64);
  text('overshot', 134, 92, 46, 800, '#F4F2EC');
  text(label, W - 60, 90, 32, 600, '#A9B4CC', 'right');

  const total = totalScore(results);
  const max = results.length * MAX_SHOT;
  // Lower panel in flag red, so the card stands out in a feed.
  g.fillStyle = '#C8102E';
  g.fillRect(0, 935, W, H - 935);
  text(titleFor(total, max), 60, 1035, 84, 800, '#FFFFFF');
  text(`${total} of ${max} points`, 60, 1088, 36, 600, '#FFFFFF');
  results.forEach((r, i) => {
    const x = 60 + i * 325;
    g.fillStyle = '#9E0B23';
    g.beginPath();
    g.roundRect(x, 1122, 310, 104, 22);
    g.fill();
    g.fillStyle = '#FFFFFF';
    g.beginPath();
    g.arc(x + 48, 1174, 25, 0, Math.PI * 2);
    g.fill();
    text(String(i + 1), x + 48, 1184, 28, 800, '#0B1730', 'center');
    text(offByText(r), x + 90, 1187, 38, 800, '#FFFFFF');
  });
  text('Think you know? Prove it.', 60, 1300, 44, 800, '#FFFFFF');

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return { blob, url: canvas.toDataURL('image/png') };
}

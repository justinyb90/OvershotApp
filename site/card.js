// The scorecard as a 1080 x 1350 PNG. Shows how close each arrow was, never the topic, the answers or the guesses.
import { MAX_SHOT, SITE, offByText, titleFor, totalScore } from './logic.js';
import { boardStill, pixelLogo } from './scene.js';

const W = 1080;
const H = 1350;
const FONT = '"Plus Jakarta Sans", sans-serif';
const DISPLAY = '"Jersey 20", "Plus Jakarta Sans", sans-serif';
const SCENE_H = 936;
const PIXEL = 4;


/** Draws the card and resolves to { url, blob }. */
export async function drawCard(results, label) {
  await Promise.all([
    document.fonts.load('400 40px "Jersey 20"'),
    ...[800, 600].map((w) => document.fonts.load(`${w} 40px "Plus Jakarta Sans"`)),
  ]).catch(() => {});

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  const text = (s, x, y, size, weight, color, align = 'left', font = FONT) => {
    g.font = `${weight} ${size}px ${font}`;
    g.fillStyle = color;
    g.textAlign = align;
    g.fillText(s, x, y);
  };

  g.imageSmoothingEnabled = false;
  g.drawImage(boardStill(results.map((r) => r.offBy), W / PIXEL, SCENE_H / PIXEL), 0, 0, W, SCENE_H);
  const logo = pixelLogo();
  g.drawImage(logo, 56, 36, logo.width * PIXEL, logo.height * PIXEL);
  text('overshot', 144, 94, 72, 400, '#F4F2EC', 'left', DISPLAY);
  text(label, W - 60, 90, 32, 600, '#F4F2EC', 'right');

  const total = totalScore(results);
  const max = results.length * MAX_SHOT;
  // Lower panel in flag red, so the card stands out in a feed.
  g.fillStyle = '#C8102E';
  g.fillRect(0, SCENE_H, W, H - SCENE_H);
  text(titleFor(total, max), 60, 1038, 124, 400, '#FFFFFF', 'left', DISPLAY);
  text(`${total} of ${max} points`, 60, 1088, 36, 600, '#FFFFFF');
  const gap = 14;
  const box = (W - 120 - gap * (results.length - 1)) / results.length;
  results.forEach((r, i) => {
    const x = 60 + i * (box + gap);
    g.fillStyle = '#9E0B23';
    g.fillRect(x + 8, 1122, box - 16, 104);
    g.fillRect(x, 1130, box, 88);
    text(offByText(r), x + box / 2, 1186, Math.min(42, box / 5.4), 800, '#FFFFFF', 'center');
  });
  text('Think you know? Prove it.', 60, 1302, 66, 400, '#FFFFFF', 'left', DISPLAY);
  text(SITE, W - 60, 1298, 34, 600, '#FFFFFF', 'right');

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return { blob, url: canvas.toDataURL('image/png') };
}

// The archery target and its arrows as SVG text, used on the page and drawn into the scorecard image.
import { RINGS, landingRadius } from './logic.js';

// src/theme.ts colors, plus darker shades for the scene. Red marks the player's own arrows and the bullseye, never a side.
const C = { cream: '#F4F2EC', navy: '#1F3566', ink: '#0B1730', red: '#C8102E', bright: '#FF5C6C', wood: '#3B4A6B', woodDark: '#2A3858' };

const CX = 200;
const CY = 175;
const R = 140;
const GROUND = 352;

/** Fixed direction per arrow, so where it lands shows how far off it was but not over or under. */
const ANGLES = [150, 335, 250];
const FALLEN_X = [70, 330, 205];

function impact(slot, offBy) {
  const r = landingRadius(offBy);
  if (r === null) return { x: FALLEN_X[slot], y: GROUND + 18 };
  const a = (ANGLES[slot] * Math.PI) / 180;
  return { x: CX + R * r * Math.cos(a), y: CY - R * r * Math.sin(a) };
}

function arrow(slot, offBy, fresh) {
  const { x, y } = impact(slot, offBy);
  // The shaft leans up and to the right, like the line in the logo.
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="arrow${fresh ? ' fresh' : ''}">
    <path d="M2 3 L46 -25" stroke="${C.ink}" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>
    <path d="M0 0 L46 -36" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>
    <path d="M0 0 L46 -36" stroke="${C.bright}" stroke-width="5" stroke-linecap="round"/>
    <path d="M27 -21 L31 -37 L49 -51 L46 -36 L62 -33 L44 -19 Z" fill="${C.bright}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="50" cy="-39" r="12" fill="#fff" stroke="${C.ink}" stroke-width="2.5"/>
    <text x="50" y="-34" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="14" fill="${C.ink}">${slot + 1}</text>
    <circle r="4" fill="${C.ink}"/>
  </g></g>`;
}

/** `offBys[i]` = how far off arrow i was, or null if it was never shot. `fresh` = the arrow to animate. */
export function targetSvg(offBys = [], { fresh = -1 } = {}) {
  const fills = [C.red, C.cream, C.navy, C.cream];
  const rings = RINGS.map((ring, i) => ({ r: ring.r * R, fill: fills[i] })).reverse();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" aria-hidden="true">
    <defs>
      <radialGradient id="glow"><stop offset="0" stop-color="#3A5BA8" stop-opacity=".55"/><stop offset="1" stop-color="#3A5BA8" stop-opacity="0"/></radialGradient>
      <clipPath id="face"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath>
    </defs>
    <circle cx="${CX}" cy="${CY}" r="300" fill="url(#glow)"/>
    <path d="M-1600 330 Q-900 250 -420 318 T120 312 T560 306 T1100 318 T2000 300 V460 H-1600 Z" fill="#12233F"/>
    <rect x="-1600" y="${GROUND - 12}" width="3600" height="2400" fill="#0E1C38"/>
    <ellipse cx="${CX}" cy="${GROUND + 14}" rx="150" ry="13" fill="#081126"/>
    <path d="M${CX} 60 L${CX + 6} 372" stroke="${C.woodDark}" stroke-width="13" stroke-linecap="round"/>
    <path d="M150 200 L98 368" stroke="${C.wood}" stroke-width="15" stroke-linecap="round"/>
    <path d="M250 200 L302 368" stroke="${C.wood}" stroke-width="15" stroke-linecap="round"/>
    <g class="board">
      <circle cx="${CX + 7}" cy="${CY + 6}" r="${R + 4}" fill="#8C96AD"/>
      ${rings.map((g) => `<circle cx="${CX}" cy="${CY}" r="${g.r}" fill="${g.fill}"/>`).join('')}
      <path clip-path="url(#face)" d="M${CX + 60} 20 Q${CX + 120} 190 ${CX - 40} 330 H400 V20 Z" fill="${C.ink}" opacity=".09"/>
      ${offBys.map((d, i) => (d === null || landingRadius(d) === null ? '' : arrow(i, d, i === fresh))).join('')}
    </g>
    ${offBys.map((d, i) => (d === null || landingRadius(d) !== null ? '' : arrow(i, d, i === fresh))).join('')}
  </svg>`;
}

export const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
  <circle cx="13" cy="15" r="11" stroke="${C.cream}" stroke-width="2.2"/><circle cx="13" cy="15" r="5" stroke="${C.cream}" stroke-width="2.2"/>
  <path d="M13 15 L28 4" stroke="${C.bright}" stroke-width="3" stroke-linecap="round"/></svg>`;

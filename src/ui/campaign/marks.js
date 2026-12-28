// Drawings made in code: an emblem for each faction, a trace for each pilot, and the name of the game.
import { BOX, OUTLINES } from '../../art/title/name.js';
import { createRng, random } from '../../core/rng.js';

const svg = (box, paths) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  node.setAttribute('viewBox', box);
  node.setAttribute('class', 'mark');
  node.setAttribute('aria-hidden', 'true');
  node.innerHTML = paths;
  return node;
};
const line = (points) => `<polyline points="${points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}"/>`;

const EMBLEMS = {
  // Tally marks behind a furnace arch.
  caldian: () => `<path d="M60 118V52a40 40 0 0 1 80 0v66M48 118h104"/>${[78, 92, 106, 120].map((x) => `<path d="M${x} 60l-2 44"/>`).join('')}<path d="M68 98l64-32"/>`,
  // Knocks spreading through stone from one point below.
  hive: () => [14, 28, 44, 62, 82].map((r, i) => `<path d="M${100 - r} 112a${r} ${r * 0.95} 0 0 1 ${r * 2} 0" stroke-dasharray="${[60, 22, 40, 14, 52][i]} ${[0, 7, 5, 9, 12][i]}"/>`).join('') + '<circle cx="100" cy="112" r="3"/>',
  // Isobars closing on a slim mast.
  imperion: () => [[84, 34], [62, 26], [40, 17]].map(([a, b], i) => `<ellipse cx="${100 + i * 5}" cy="${52 + i * 3}" rx="${a}" ry="${b}" transform="rotate(-9 100 52)"/>`).join('') + '<path d="M112 56L100 122L104 56z"/>',
};
export const emblem = (faction) => svg('0 0 200 126', EMBLEMS[faction]());

/** The name in its own letters, for when the storm that draws it in iron is not there. */
export function nameplate() {
  const node = svg(`0 0 ${BOX.join(' ')}`, `<path fill-rule="evenodd" d="${OUTLINES.map((shape) => `M${shape.map((point) => point.join(' ')).join('L')}Z`).join('')}"/>`);
  node.setAttribute('class', 'nameplate');
  return node;
}

/** A short trace that is always the same for the same name: a punched line, a beat or a weather front. */
export function trace(name, faction) {
  const rng = createRng([...name].reduce((seed, letter) => Math.imul(seed, 31) + letter.charCodeAt(0), 7));
  const points = [];
  if (faction === 'caldian') for (let x = 0, up = 1; x <= 220; x += 6 + random(rng) * 16, up = 1 - up) points.push([x, up ? 6 : 22], [Math.min(220, x + 6), up ? 6 : 22]);
  if (faction === 'hive') for (let x = 0; x <= 220; x += 12 + random(rng) * 26) points.push([x, 16], [x + 3, 2 + random(rng) * 6], [x + 6, 26 - random(rng) * 4], [x + 9, 16]);
  if (faction === 'imperion') { const [a, b, c] = [random(rng), random(rng), random(rng)]; for (let x = 0; x <= 220; x += 4) points.push([x, 14 + 7 * Math.sin(x / (14 + a * 20) + b * 6) + 4 * Math.sin(x / (5 + c * 6))]); }
  return svg('0 0 220 28', line(points));
}

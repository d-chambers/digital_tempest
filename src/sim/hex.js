// Pointy-top hexes in axial coordinates. Directions run clockwise from east: E, SE, SW, W, NW, NE.

export const DIRECTIONS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];

export const key = (q, r) => `${q},${r}`;

export function neighbour(hex, direction) {
  const [dq, dr] = DIRECTIONS[(direction % 6 + 6) % 6];
  return { q: hex.q + dq, r: hex.r + dr };
}

export function distance(a, b) {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

/** Position on a plane where neighbouring centres are 1 apart. */
export function toPlane(hex) {
  return { x: hex.q + hex.r / 2, y: hex.r * Math.sqrt(3) / 2 };
}

const UNIT = DIRECTIONS.map(([q, r]) => toPlane({ q, r }));

/** The direction from `from` that points most nearly at `to`. On an exact tie, prefers the one nearest `prefer`. */
export function directionTo(from, to, prefer = 0) {
  const a = toPlane(from);
  const b = toPlane(to);
  let best = 0;
  let bestDot = -Infinity;
  for (let step = 0; step < 6; step++) {
    const i = (prefer + [0, 1, 5, 2, 4, 3][step]) % 6;
    const dot = UNIT[i].x * (b.x - a.x) + UNIT[i].y * (b.y - a.y);
    if (dot > bestDot + 1e-9) {
      best = i;
      bestDot = dot;
    }
  }
  return best;
}

/** The hexes strictly between two hexes. The same line whichever end comes first. */
export function between(a, b) {
  const swap = a.q > b.q || (a.q === b.q && a.r > b.r);
  const [from, to] = swap ? [b, a] : [a, b];
  const n = distance(a, b);
  const line = [];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    line.push(roundHex(from.q + (to.q - from.q) * t + 1e-6, from.r + (to.r - from.r) * t + 2e-6));
  }
  return swap ? line.reverse() : line;
}

export function roundHex(q, r) {
  const s = -q - r;
  let rq = Math.round(q);
  let rr = Math.round(r);
  const rs = Math.round(s);
  const dq = Math.abs(rq - q);
  const dr = Math.abs(rr - r);
  const ds = Math.abs(rs - s);
  if (dq > dr && dq > ds) rq = -rr - rs;
  else if (dr > ds) rr = -rq - rs;
  return { q: rq + 0, r: rr + 0 };
}

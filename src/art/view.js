// The one camera and sun every picture shares, so separately rendered parts fit together.
// World: x right, y up, z toward the viewer. A hex is HEX units from side to side, pointy end up.

const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const HEX = 11;
export const ROW = HEX * Math.sqrt(3) / 2;
const PITCH = 46 * Math.PI / 180;

/** An orthographic camera looking along `f`. */
function basis(f) {
  const r = norm(cross(f, [0, 1, 0]));
  return { r, u: cross(r, f), f };
}
export const CAMERA = basis([0, -Math.sin(PITCH), -Math.cos(PITCH)]);
export const SUN = norm([-0.62, 0.72, 0.42]);
export const SUN_VIEW = basis(SUN.map((x) => -x));

/** Turn a world direction into the frame of something turned by `yaw` (0 faces +z, a quarter turn faces +x). */
export function toLocal([x, y, z], yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [c * x - s * z, y, s * x + c * z];
}
export function toWorld([x, y, z], yaw) {
  return toLocal([x, y, z], -yaw);
}

export const hexCentre = (col, row) => [(col + (row & 1) * 0.5) * HEX, row * ROW];

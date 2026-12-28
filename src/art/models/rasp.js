// The Rasp: small, all jaws and legs. The mouth is most of it.
import { beast, pairs, ring } from '../kits/beast.js';

export const rasp = beast({
  id: 'rasp', speed: 6.4, turnRate: 46, cycles: 5, walk: 12, step: 0.5,
  slabs: [
    { at: [0.05, 2.05, -0.35], n: [0.05, 0.98, 0.15], size: 0.72, thick: 0.18, off: 0.06 }, { at: [-0.1, 1.95, -1.35], n: [-0.1, 0.9, -0.4], size: 0.68, thick: 0.22, off: 0.1 },
    ...ring({ y: 1.55, r: [1.05, 1.75], up: 0.55, count: 8, size: 0.62, thick: 0.15, gap: 0.75, z: -0.4 }),
  ],
  flesh: 'float flesh(vec3 q){ return smin(egg(q-vec3(0,1.25,-.5),vec3(1.05,.85,1.75)),egg(q-vec3(0,1.45,1.0),vec3(1.0,1.15,.95)),.5); }',
  legs: pairs({ count: 3, hipX: 0.85, hipY: 1.05, span: 2.2, reach: 2.75, knee: 1.25, wave: 0.33, r: 0.17, z: -0.2 }),
  mouths: [{ at: [0, 1.55, 1.35], tilt: 0.5, size: 0.92, tall: 1.3, shut: 0.34, bite: 0.36, teeth: 9 }],
  sleep: { drop: 0.55, rubble: 1.9 },
  bound: [[0, 1.5, 0], [3.2, 2.0, 3.2]], centre: 1.4, half: 3.5,
  mounts: { guns: [{ at: [0, 1.6, 2.4] }] },
  body: { centre: 1.4, radius: [2.9, 2.5, 2.9] },
});

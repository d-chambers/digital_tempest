// The Tick: a flat disc on long thin legs. It watches.
import { beast, pairs, ring } from '../kits/beast.js';

export const tick = beast({
  id: 'tick', speed: 6.6, turnRate: 60, cycles: 5, step: 0.7,
  slabs: [{ at: [0, 3.25, -0.1], n: [0, 1, 0.05], size: 0.85, thick: 0.16, off: 0.03 }, ...ring({ y: 3.05, r: [1.35, 1.35], up: 1.9, count: 7, size: 0.66, thick: 0.13, rough: 0.7 })],
  flesh: 'float flesh(vec3 q){ return egg(q-vec3(0,2.9,0),vec3(1.95,.42,1.95)); }',
  legs: pairs({ count: 3, hipX: 1.35, hipY: 2.85, span: 3.0, reach: 3.7, knee: 1.55, wave: 0.33, r: 0.12 }),
  extra: 'for(int i=0;i<5;i++){ float a=(float(i)-2.)*.42; U(length(q-vec3(sin(a)*1.85,2.92,cos(a)*1.85))-.17,6.,q-vec3(a,0,0)); } U(caps(q,vec3(0,2.6,1.2),vec3(0,2.0,2.1),.09),3.,q);',
  sleep: { drop: 2.45, rubble: 2.0 },
  bound: [[0, 2.3, 0], [4.2, 2.5, 4.0]], centre: 2.1, half: 4.3,
  mounts: { guns: [{ at: [0, 2.0, 2.1] }] }, body: { centre: 2.6, radius: [3.0, 2.6, 3.0] },
});

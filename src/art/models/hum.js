// The Hum: a swollen sac carried on many small legs. The others gather round it, and mend.
import { beast, pairs, ring } from '../kits/beast.js';

export const hum = beast({
  id: 'hum', speed: 4.2, turnRate: 28, cycles: 6, step: 0.35, skin: 6,
  slabs: [...ring({ y: 1.25, r: [2.95, 3.1], up: 0.45, count: 12, size: 0.78, thick: 0.18 }), { at: [-0.4, 5.75, -0.8], n: [-0.1, 0.95, -0.25], size: 0.72, thick: 0.18, off: 0.03 }, { at: [0.7, 5.55, -1.3], n: [0.25, 0.85, -0.4], size: 0.62, thick: 0.16, off: 0.02 }],
  flesh: 'float flesh(vec3 q){ float d=egg(q-vec3(0,3.25,-.2),vec3(3.05+.15*uSwell,2.6+.25*uSwell,3.15)); d=smin(d,length(q-vec3(1.5,4.7,.9))-1.25,.6); d=smin(d,length(q-vec3(-1.7,4.2,1.2))-1.15,.5); return smin(d,length(q-vec3(-.6,4.9,-1.7))-1.2,.6); }',
  legs: pairs({ count: 8, hipX: 2.2, hipY: 0.85, span: 5.0, reach: 3.5, knee: 0.55, bow: 0.05, wave: 0.14, r: 0.15 }),
  extra: 'for(int i=0;i<4;i++){ float a=float(i)*.9-1.35; vec3 o=vec3(sin(a)*2.9,2.0,cos(a)*2.95); U(caps(q,o,o*vec3(1.16,.35,1.16),.13),2.,q); U(length(q-o*vec3(1.16,.35,1.16))-.2,4.,q); }',
  sleep: { drop: 0.7, flat: 0.25, rubble: 3.2 },
  bound: [[0, 3.1, 0], [4.4, 3.4, 4.2]], centre: 2.9, half: 5.0,
  mounts: { guns: [{ at: [0, 2.0, 3.3] }], lamps: [{ at: [0.4, 4.6, 1.6], colour: [0.75, 0.24, 0.09], reach: 5, halo: 1.8 }] }, body: { centre: 3.0, radius: [4.0, 3.8, 4.0] },
});

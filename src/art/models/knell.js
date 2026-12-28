// The Knell: the brood mother. A tall cracked bell of plates, open at the crown, with young hanging under it.
import { beast, ring } from '../kits/beast.js';

const LEGS = 9;
export const knell = beast({
  id: 'knell', speed: 3.4, turnRate: 20, cycles: 3, step: 0.8,
  slabs: [
    ...ring({ y: 4.35, r: [3.75, 3.55], up: 0.18, count: 11, size: 1.12, thick: 0.24, gap: 0.42 }), ...ring({ y: 5.35, r: [3.15, 3.0], up: 0.32, count: 9, size: 1.28, thick: 0.28, from: 0.3, gap: 0.36 }),
    ...ring({ y: 6.9, r: [2.35, 2.2], up: 0.55, count: 7, size: 1.12, thick: 0.28, from: 0.1 }), ...ring({ y: 8.05, r: [1.45, 1.35], up: 0.7, count: 5, size: 0.82, thick: 0.26, from: 0.5 }),
  ],
  // A bell with a hollow under it and a hole at the top.
  flesh: `float flesh(vec3 q){ float y=clamp((q.y-3.5)/5.0,0.,1.), r=mix(3.75,1.15,y*y*.55+y*.45)+.06*uSwell; float w=length(q.xz)-r; float d=max(w*.86,max(q.y-8.5,3.5-q.y)); d=max(d,-max(length(q.xz)-r+.85,q.y-5.2)); return max(d,-max(length(q.xz)-.72,6.8-q.y)); }`,
  legs: Array.from({ length: LEGS }, (_, i) => { const a = ((i + 0.5) / LEGS) * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a); return { hip: [s * 2.9, 3.3, c * 2.8], foot: [s * 4.75, 0.1, c * 4.5], knee: 0.9, phase: (i * 4 / LEGS) % 1, r: 0.36 }; }),
  mouths: [{ at: [0.1, 4.9, 2.95], tilt: 0.42, size: 1.15, tall: 1.5 }],
  // The young: sacs on cords, each with something folded up in it.
  extra: `for(int i=0;i<6;i++){ float a=float(i)*1.0472+.4, l=.3+.8*h11(float(i)+2.); vec3 c=vec3(sin(a)*2.75,2.95-l,cos(a)*2.65); if(length(p-c)-2.6>gD) continue; U(egg(p-c,vec3(.74,1.05,.74)),6.,p-c); U(caps(p,c+vec3(0,.8,0),vec3(c.x*.8,4.4,c.z*.8),.12),2.,p); }`,
  always: 'swallowed(q,vec3(2.0,6.3,-1.0),vec3(3.9,8.3,-1.9),.30); swallowed(q,vec3(-2.6,4.8,-1.6),vec3(-4.5,5.5,-2.7),.22);',
  sleep: { drop: 1.75, flat: 0.32, rubble: 4.3 },
  bound: [[0, 4.4, 0], [5.4, 5.0, 5.2]], centre: 4.2, half: 6.7,
  mounts: { guns: [{ at: [0, 8.6, 0] }], kinetic: [{ at: [0.1, 5, 4] }] },
  body: { centre: 4.5, radius: [5.2, 5.2, 5.2] },
});

// The Hiss: an upright fluted stalk on a tripod of legs. Air goes in at the bottom and quills come out at the top.
import { beast, ring } from '../kits/beast.js';

export const hiss = beast({
  id: 'hiss', speed: 4.6, turnRate: 34, cycles: 4, step: 0.6,
  slabs: [...ring({ y: 2.0, r: [1.35, 1.35], up: 0.5, count: 6, size: 0.8, thick: 0.18 }), ...ring({ y: 3.5, r: [0.98, 0.98], up: 0.15, count: 5, size: 0.62, thick: 0.15, from: 0.5 }), ...ring({ y: 5.0, r: [0.9, 0.9], up: 0.05, count: 4, size: 0.55, thick: 0.15, from: 0.2 })],
  flesh: 'float flesh(vec3 q){ float y=clamp((q.y-1.)/6.6,0.,1.), a=atan(q.x,q.z-.5*y*y); float r=mix(1.35,.62,smoothstep(0.,.55,y))+.75*smoothstep(.72,1.,y)+.09*sin(a*9.)*(1.-.4*y); float d=(length(q.xz-vec2(0,.5*y*y))-r)*.75; d=max(d,max(q.y-7.7-.35*cos(a*4.5),1.-q.y)*.8); return max(d,-(length(q-vec3(0,8.0,.6))-1.05)); }',
  legs: [0, 1, 2].map((i) => { const a = (i * 2 * Math.PI) / 3, s = Math.sin(a), c = Math.cos(a); return { hip: [s * 0.9, 1.9, c * 0.9], foot: [s * 3.2, 0.1, c * 3.2], knee: 1.6, phase: i / 3, r: 0.33 }; }),
  extra: 'for(int i=0;i<9;i++){ float a=float(i)*.698; vec3 o=vec3(sin(a)*.55,0,cos(a)*.55); U(caps(q,vec3(0,7.0,.45)+o*.6,vec3(0,8.5+.5*h11(float(i)),.75)+o*1.7,.07),3.,q); } U(length(q-vec3(0,7.15,.5))-.5,4.,q);',
  sleep: { drop: 0.95, flat: 0.45, rubble: 2.0 },
  bound: [[0, 4.6, 0], [3.9, 5.0, 3.9]], centre: 4.3, half: 5.3,
  mounts: { guns: [{ at: [0, 8.4, 1.0] }] }, body: { centre: 4.3, radius: [2.9, 4.8, 2.9] },
});

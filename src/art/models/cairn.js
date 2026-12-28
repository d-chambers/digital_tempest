// The Ore cairn: the Hiveswarm's building. A heap that breathes, with quills in its crown.
import { beast, ring } from '../kits/beast.js';
import { building } from '../kits/building.js';

export const cairn = building(beast({
  id: 'cairn',
  slabs: [...ring({ y: 0.9, r: [4.6, 4.4], up: 0.5, count: 14, size: 1.25, thick: 0.35 }), ...ring({ y: 2.8, r: [3.5, 3.4], up: 0.6, count: 10, size: 1.3, thick: 0.4, from: 0.3 }), ...ring({ y: 4.7, r: [2.3, 2.3], up: 0.7, count: 7, size: 1.15, thick: 0.38 }), ...ring({ y: 6.4, r: [1.25, 1.25], up: 0.5, count: 5, size: 0.85, thick: 0.34, from: 0.4 })],
  flesh: 'float flesh(vec3 q){ float y=clamp(q.y/7.4,0.,1.); return max((length(q.xz)-mix(4.6,.9,pow(y,.8)))*.8,q.y-7.4); }',
  legs: [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => ({ hip: [x * 2.6, 1.2, z * 2.6], foot: [x * 3.9, 0, z * 3.4], knee: 0.2, phase: 0, r: 0.5 })),
  mouths: [{ at: [0, 2.6, 3.5], tilt: 0.45, size: 1.35, tall: 1.4 }],
  extra: 'for(int i=0;i<7;i++){ float a=float(i)*.898; vec3 o=vec3(sin(a),0,cos(a)); U(caps(q,vec3(0,7.0,0)+o*.3,vec3(0,8.8+.7*h11(float(i)),0)+o*1.3,.11),3.,q); } for(int i=0;i<5;i++){ float a=float(i)*1.3+.6; U(egg(q-vec3(sin(a)*4.5,.75,cos(a)*4.3),vec3(.75,.95,.75)),6.,q-vec3(a)); }',
  always: 'swallowed(q,vec3(-1.6,5.0,-1.2),vec3(-3.2,7.6,-2.0),.3); swallowed(q,vec3(2.4,3.2,-1.4),vec3(4.6,5.2,-2.2),.26); U(max(cyx(q-vec3(2.6,4.3,1.0),.9,.25),.5-length((q-vec3(2.6,4.3,1.0)).yz)),5.,q);',
  bound: [[0, 4.4, 0], [5.6, 5.4, 5.6]], centre: 4.0, half: 6.9,
  mounts: { guns: [{ at: [0, 8.8, 0] }], energy: [{ at: [0, 2.9, 4.6] }], lamps: [{ at: [0, 2.7, 4.5], colour: [0.9, 0.45, 0.06], reach: 5, halo: 1 }] }, body: { centre: 3.8, radius: [5.6, 5.0, 5.6] },
}), 'beast');

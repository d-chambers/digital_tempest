// The Dirge: a moving outcrop with several mouths, and dead machines grown into its back.
import { beast, pairs, ring } from '../kits/beast.js';

export const dirge = beast({
  id: 'dirge', speed: 2.8, turnRate: 13, cycles: 3, step: 0.6,
  slabs: [
    ...ring({ y: 1.9, r: [4.35, 4.35], up: 0.4, count: 13, size: 1.25, thick: 0.28 }), ...ring({ y: 3.9, r: [3.75, 3.6], up: 0.75, count: 10, size: 1.3, thick: 0.34, from: 0.2 }),
    ...ring({ y: 5.6, r: [2.45, 2.35], up: 1.5, count: 7, size: 1.3, thick: 0.4, from: 0.5, z: -0.5, x: -0.3 }), ...ring({ y: 5.0, r: [3.2, 3.1], up: 1.5, count: 9, size: 1.2, thick: 0.36, from: 0.15 }), { at: [-0.4, 6.75, -0.8], n: [-0.1, 0.98, 0.1], size: 1.3, thick: 0.6, off: 0.2 },
  ],
  flesh: 'float flesh(vec3 q){ float d=egg(q-vec3(0,2.5,0),vec3(4.4,3.4,4.4)); return smin(d,egg(q-vec3(-.4,4.6,-.7),vec3(2.7,2.2,2.6)),1.); }',
  legs: pairs({ count: 6, hipX: 3.7, hipY: 1.3, span: 7.0, reach: 5.05, knee: 0.9, bow: 0.05, wave: 0.18, r: 0.36 }),
  mouths: [{ at: [0.6, 2.5, 3.85], tilt: 0.5, size: 1.5, tall: 1.35 }, { at: [-2.7, 3.2, 2.7], tilt: 0.55, yaw: -0.8, roll: 0.35, size: 1.0, tall: 1.3, teeth: 5 }, { at: [2.0, 5.2, 1.5], tilt: 0.75, yaw: 0.7, roll: -0.4, size: 0.85, tall: 1.2, teeth: 5 }],
  // A Caldian cab with its windows out, a leg in the air, barrels, and a pale vane.
  always: `{ vec3 w=q-vec3(-2.3,6.1,-1.7); w.xy=mat2(.88,-.47,.47,.88)*w.xy; w=rx(w,-.35); U(cb(w,vec3(1.15,.8,1.3),.2),5.,w); U(cb(w-vec3(0,.2,1.28),vec3(.75,.2,.1),.04),4.,w); }
  U(caps(q,vec3(1.8,5.4,-2.2),vec3(3.0,8.2,-2.6),.36),5.,q); U(caps(q,vec3(3.0,8.2,-2.6),vec3(4.6,7.0,-2.2),.30),5.,q); U(cb(q-vec3(4.7,6.7,-2.1),vec3(.55,.24,.8),.1),5.,q);
  swallowed(q,vec3(-.2,6.2,-1.6),vec3(.3,9.6,-3.0),.30); swallowed(q,vec3(-3.4,3.8,-2.0),vec3(-5.4,5.2,-2.9),.26);
  { vec3 v=q-vec3(.9,7.3,-.2); v.xy=mat2(.94,.34,-.34,.94)*v.xy; U(max(max(abs(v.x)-.09,abs(v.z)-.55*(1.-.3*v.y)),abs(v.y)-1.6)*.8,3.,v); }`,
  sleep: { drop: 0.9, flat: 0.12, rubble: 5.0 },
  bound: [[0, 4.8, 0], [5.9, 5.2, 5.9]], centre: 4.0, half: 7.0,
  mounts: { guns: [{ at: [0.6, 2.7, 5.2] }, { at: [2.6, 5.6, 2.6] }], penetrating: [{ at: [2.6, 5.6, 2.6] }], energy: [{ at: [0.6, 2.7, 5.2] }], kinetic: [{ at: [-3.5, 3.3, 3.5] }] }, body: { centre: 4.2, radius: [5.9, 5.4, 5.9] },
});

// A plain marker shown for a machine that has no model yet: a crate with a nose, so it still has a facing.
import { TURNS } from '../sprites.js';

export const standin = {
  id: 'standin',
  speed: 4.4,
  turnRate: 26,
  aims: false,
  poses: { stand: {} },
  uniforms() {},
  *prepare() { for (let t = 0; t < TURNS; t += 2) yield ['crate', t, 'stand']; },
  assemble: ({ turn }) => [{ part: 'crate', turn: (Math.round(turn / 2) * 2) % TURNS, pose: 'stand', offset: [0, 0, 0] }],
  mounts: { guns: [{ at: [0, 3, 3] }] },
  body: { centre: 2.6, radius: [3.4, 3.4, 3.4] },
  parts: { crate: { centre: 2.6, half: 4.6, glsl: `
void part(vec3 p){ U(cb(p-vec3(0,2.6,-.3),vec3(1.9,2.2,1.9),.3),1.,p); U(cb(p-vec3(0,2.6,2.2),vec3(.6,.6,1.),.2),2.,p); U(cb(p-vec3(0,4.85,-.3),vec3(1.2,.12,1.2),.05),2.,p); }` } },
  surface: `void surface(float m,vec3 p,vec3 q,vec3 n,float convex,float broad,float ao,inout vec3 c,inout float gloss,inout float glow){ c=vec3(.13)*(.8+.4*fbm3(q)); if(m==2.){ c=vec3(.6); gTeam=1.; } }`,
};

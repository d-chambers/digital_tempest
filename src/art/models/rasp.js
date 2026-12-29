// The Rasp: a centipede as long as a truck. It rears up to bite, with the first of its legs hooked round its jaws.
import { beast } from '../kits/beast.js';

const lift = (z) => { const u = Math.min(1, Math.max(0, z / 2.7)); return 0.95 + 2.35 * u * u * (3 - 2 * u); };
const sway = (z, phase) => { const u = Math.min(1, Math.max(0, (2.7 - z) / 2.2)); return 0.5 * u * u * (3 - 2 * u) * Math.sin(z * 1.45 + 2 * Math.PI * phase + 0.5); };
const legs = [1, -1].flatMap((s) => Array.from({ length: 10 }, (_, i) => {
  const z = -4.0 + i * 0.66, up = lift(z), raised = i > 7;
  return { hip: [s * 0.82, up - 0.12, z], foot: raised ? [s * (1.9 - 0.35 * (i - 8)), up - 0.5 + 0.2 * (i - 8), z + 1.7] : [s * (2.75 + 0.18 * (i % 3)), 0.08, z * 1.12 + (i > 5 ? 0.55 : -0.25)], knee: raised ? 0.75 : 0.72, phase: i * 0.13 + (s > 0 ? 0.5 : 0), r: 0.17, spike: 0.2, raised };
}));
export const rasp = beast({
  id: 'rasp', speed: 6.4, turnRate: 46, cycles: 5, step: 0.5, sway, legs, tint: ['.020,.009,.007', '.115,.034,.012', '.32,.13,.035'],
  helpers: `float lift(float z){ return .95+2.35*smoothstep(0.,2.7,z); } float sway(float z){ return .5*smoothstep(2.7,.5,z)*sin(z*1.45+6.2832*uPhase+.5); }`,
  shape: `
  vec3 b=vec3(q.x-sway(q.z),q.y-lift(q.z),q.z); float s=(q.z+3.9)/.66, end=smoothstep(-4.9,-2.4,q.z)+.08, w=(.68+.11*abs(sin(s*3.1416)))*end, h=(.44+.22*smoothstep(.2,1.3,q.z)*smoothstep(2.8,1.8,q.z))*end;
  float d=max((length(b.xy/vec2(w,h))-1.)*min(w,h),max(q.z-2.6,-4.0-q.z))*.72; rings(d,s,.66,b.y+.06,.12,3.,q);
  vec3 m=vec3(abs(q.x),q.yz); float t;
  if(q.z<-3.) U((bend(vec3(abs(q.x-sway(-3.7)),q.yz),vec3(.18,.95,-3.75),vec3(.55,1.75,-4.3),vec3(1.15,.75,-5.1),.16,.05,t)-.035*(1.-t)*(1.-fract(t*5.)))*.8,16.,q);
  /* the head: a flat shield, and under it the jaws */
  U(egg(rx(q-vec3(0,2.95,2.80),.25),vec3(.88,.40,.82)),8.,q); vec3 f=rx(q-vec3(0,2.52,3.42),.15); U(max(egg(q-vec3(0,2.58,2.95),vec3(.62,.46,.62)),-pit(f,.34)),2.,q); maw(f,.34,8.);
  vec3 j=m-vec3(.62,2.55,2.75); j.xz=rot(.30+.85*uGape)*j.xz; j.xy=rot(-.45)*j.xy; sickle(j,.98,2.0,.25,.03,3.,.36);
  eye(m,vec3(.60,3.10,3.12),.19); eye(m,vec3(.76,2.98,2.80),.15); eye(m,vec3(.38,3.24,3.10),.13); eye(m,vec3(.40,3.06,3.40),.12); eye(m,vec3(.58,3.26,2.82),.10);
  float wag=.4*sin(6.2832*uPhase); U(bend(m,vec3(.26,3.16,3.40),vec3(.7,4.7+wag,3.9),vec3(2.3,4.3-wag,4.9),.085,.035,t)-.020*sin(t*60.),16.,q);
  slime(q-vec3(.28,2.45,3.35),1.3,.05); slime(q-vec3(-.12,2.40,3.30),.8,.04); slime(q-vec3(-.4,2.45,3.2),1.6,.035);`,
  slabs: [{ at: [0.15, 1.35, -1.9], n: [0.1, 0.98, -0.1], size: 0.5, thick: 0.17, off: 0.03 }, { at: [-0.1, 1.45, -0.55], n: [-0.15, 0.97, -0.15], size: 0.44, thick: 0.15, off: 0.03 }],
  sleep: { r: 2.1, h: 1.6 },
  bound: [[0, 2.5, -0.1], [3.1, 2.7, 5.4]], centre: 2.7, half: 7.1,
  mounts: { guns: [{ at: [0, 2.75, 4.2] }] }, body: { centre: 1.6, radius: [2.9, 2.4, 3.6] },
});

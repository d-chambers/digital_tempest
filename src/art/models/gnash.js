// The Gnash: a pit hunter, all jaw. A flat head on a fat bristling body, with two sickles as long as a tank that
// shut sideways.
import { beast, pairs } from '../kits/beast.js';

export const gnash = beast({
  id: 'gnash', speed: 5, turnRate: 28, cycles: 4, step: 0.6, tint: ['.034,.024,.017', '.125,.080,.045', '.32,.23,.13'],
  shape: `
  vec3 s=vec3(abs(q.x),q.yz), b=q-vec3(0,2.15,-2.35); float t;
  vec3 r=vec3(2.35,1.75,2.55)*(1.+.03*uSwell); float d=egg(b,r)-.12*sin(atan(b.x,b.y)*3.)*sin(b.z*2.); rings(d,(b.z/2.55*.5+.5)*6.,.85,b.y+.25,.17,3.,q); bristles(b,r*1.03,.85,18.,8.);
  U(egg(q-vec3(0,1.95,.25),vec3(1.45,.95,1.1)),8.,q);
  /* the head */
  vec3 h=q-vec3(0,1.70,1.85), m=q-vec3(0,1.50,3.0); d=egg(h,vec3(1.95,.72,1.30))+.10*smoothstep(.25,.0,abs(q.x))*smoothstep(-.2,.4,h.y); U(max(d,-pit(m,.52)),abs(s.x-.75)<.20&&h.y>.1?12.:8.,q); maw(m,.52,9.);
  /* the jaws */
  vec3 j=s-vec3(1.12,1.55,2.55); j.xz=rot(.22+.62*uGape)*j.xz; j.xy=rot(-.30)*j.xy; sickle(j,2.45,1.95,.46,.04,5.,1.0); U(length(j)-.58,2.,q);
  eye(s,vec3(1.52,2.20,2.42),.25); eye(s,vec3(1.72,2.05,2.10),.20); eye(s,vec3(1.28,2.36,2.20),.18); eye(s,vec3(1.50,2.32,1.92),.16); eye(s,vec3(1.78,1.86,2.40),.15); eye(s,vec3(1.24,2.24,2.62),.13); eye(s,vec3(1.28,2.40,1.88),.10);
  U(bend(s,vec3(.45,2.2,2.85),vec3(.9,3.5,3.4),vec3(1.7,3.1,4.5),.08,.03,t)-.020*sin(t*50.),16.,q);
  slime(q-vec3(.2,1.15,3.3),.9,.06); slime(q-vec3(-.3,1.2,3.25),1.05,.05); slime(j-vec3(-.55,-.25,2.0),1.0,.05); slime(j-vec3(-1.5,-.2,2.4),.8,.04);
  swallowed(q,vec3(1.1,3.0,-2.6),vec3(2.4,5.0,-3.6),.22);`,
  slabs: [{ at: [0.1, 3.95, -2.0], n: [0, 0.97, 0.15], size: 0.95, thick: 0.3, off: 0.06 }, { at: [-1.0, 3.6, -3.0], n: [-0.35, 0.85, -0.3], size: 0.85, thick: 0.32, off: 0.08 }, { at: [1.25, 3.45, -1.5], n: [0.45, 0.85, 0.15], size: 0.8, thick: 0.26, off: 0.04 }, { at: [-1.45, 3.35, -1.4], n: [-0.5, 0.82, 0.15], size: 0.7, thick: 0.24, off: 0.03 }, { at: [0, 2.85, 0.25], n: [0, 0.95, 0.25], size: 0.75, thick: 0.22, off: 0.0 }],
  legs: pairs({ count: 3, hipX: 1.35, hipY: 1.75, hips: 2.0, span: 6.4, reach: 4.6, knee: 1.9, wave: 0.33, r: 0.3, z: -0.7, spike: 0.34 }),
  sleep: { r: 3.4, h: 2.4 },
  bound: [[0, 2.5, 0.4], [5.1, 2.8, 5.6]], centre: 1.9, half: 6.4,
  mounts: { guns: [{ at: [0, 1.6, 4.0] }] }, body: { centre: 2.0, radius: [4.6, 3.2, 4.8] },
});

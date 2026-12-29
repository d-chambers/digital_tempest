// The Knell: the brood mother. A spider that carries her eggs grown into her skin; the young leave through the
// crater at the top.
import { beast, pairs } from '../kits/beast.js';

const C = [0, 5.7, -1.55], R = [2.55, 2.9, 2.45];
// Eggs in clusters over the skin: angle round, height, size.
const eggs = [[0.35, -0.35, 0.62], [0.85, -0.05, 0.7], [0.55, 0.35, 0.55], [1.25, 0.35, 0.6], [1.3, -0.45, 0.66], [-0.45, -0.1, 0.72], [-0.95, 0.3, 0.6], [-0.95, -0.45, 0.66], [-1.5, 0.0, 0.56], [-0.3, 0.45, 0.5], [2.1, 0.1, 0.72], [2.7, -0.3, 0.7], [-2.3, -0.2, 0.74], [-2.8, 0.25, 0.62], [-0.05, 0.05, 0.42], [2.45, 0.5, 0.5]]
  .map(([a, h, r]) => { const w = Math.sqrt(1 - h * h); return [C[0] + Math.sin(a) * w * R[0], C[1] + h * R[1], C[2] + Math.cos(a) * w * R[2], r]; });
export const knell = beast({
  id: 'knell', speed: 3.4, turnRate: 20, cycles: 3, step: 0.8, tint: ['.016,.009,.014', '.058,.024,.034', '.20,.115,.085'],
  helpers: `const vec4 EGGS[${eggs.length}]=vec4[](${eggs.map((e) => `vec4(${e.map((x) => x.toFixed(3)).join(',')})`).join(',')});`,
  shape: `
  vec3 s=vec3(abs(q.x),q.yz), b=q-vec3(0,5.7,-1.55); float t;
  /* the brood sac, with its eggs */
  float d=egg(b,vec3(${R.join(',')})*(1.+.03*uSwell))+.05*sin(b.y*5.), near=1e4; int which=0; for(int i=0;i<${eggs.length};i++){ float e=length(q-EGGS[i].xyz)-EGGS[i].w; if(e<near){ near=e; which=i; } }
  vec3 m=vec3(q.x-.05,-(q.z+1.45),q.y-8.35); d=smin(d,length(q-vec3(.05,7.9,-1.45))-1.15,.7); d=smin(d,near+.10,.40); d=max(d,-pit(m,.85)); U(d,11.,q); U(near,6.,(q-EGGS[which].xyz)/EGGS[which].w+10.*float(which+1)); maw(m,.85,11.); gClear=-(length(m.xy)-1.15);
  /* a strip of shell down her back */
  float k=(b.y+2.9)*.95; rings(max(egg(b,vec3(2.62,2.97,2.55)),.35-near),k,1.05,-b.z-1.35,.14,2.,q);
  bristles(vec3(b.x,-b.z,b.y),vec3(2.55,2.45,2.9),.75,14.,9.);
  /* two that have hatched */
  U(bend(q,vec3(1.7,7.3,-.1),vec3(2.4,7.4,1.1),vec3(1.25,5.9,1.5),.16,.09,t)-.05*sin(t*34.),16.,q); U(bend(q,vec3(-.7,8.1,-.2),vec3(-1.9,8.0,.5),vec3(-2.1,6.6,.6),.15,.08,t)-.05*sin(t*34.),16.,q);
  /* the front of her */
  vec3 h=q-vec3(0,3.65,1.75); U(egg(h,vec3(1.45,1.0,1.75)),abs(s.x-.55)<.18&&h.y>0.&&h.z<.6?12.:8.,q); bristles(h,vec3(1.45,1.0,1.75),.55,16.,8.);
  eye(s,vec3(.36,4.05,3.22),.33); eye(s,vec3(.88,4.10,2.85),.24); eye(s,vec3(.30,4.52,2.72),.19); eye(s,vec3(.72,4.50,2.50),.15); eye(s,vec3(.74,3.78,3.22),.13);
  U(egg(rx(s-vec3(.46,3.05,3.25),-.2),vec3(.44,.78,.48)),8.,q); U(bend(s,vec3(.50,2.45,3.45),vec3(.70+.55*uGape,1.7,4.35),vec3(.22+.55*uGape,1.05,3.55),.24,.03,t),13.,vec3(t,0,0)); U(length(q-vec3(0,2.75,3.15))-.42,4.,q);
  U(bend(s,vec3(.95,3.2,2.9),vec3(1.6,4.7,4.2),vec3(1.25,2.3,5.0),.20,.12,t)-.03*sin(t*22.),16.,q);
  slime(s-vec3(.24+.52*uGape,1.08,3.55),.85,.05); slime(q-vec3(.1,2.4,3.4),1.6,.06); slime(q-vec3(-.15,2.4,3.35),1.0,.045);
  swallowed(q,vec3(1.6,6.4,-2.6),vec3(3.3,8.4,-3.7),.28); swallowed(q,vec3(-1.9,5.0,-2.6),vec3(-3.7,5.6,-3.9),.22);`,
  slabs: [{ at: [-1.0, 7.7, -2.6], n: [-0.3, 0.75, -0.55], size: 0.75, thick: 0.28, off: 0.05 }, { at: [1.0, 7.85, -2.4], n: [0.35, 0.8, -0.45], size: 0.7, thick: 0.28, off: 0.04 }, { at: [0.1, 6.6, -3.85], n: [0, 0.35, -0.93], size: 0.8, thick: 0.26, off: 0.05 }, { at: [2.3, 6.8, -1.5], n: [0.85, 0.5, 0], size: 0.6, thick: 0.24, off: 0.04 }, { at: [-2.35, 6.7, -1.3], n: [-0.85, 0.5, 0.05], size: 0.62, thick: 0.24, off: 0.04 }, { at: [0, 4.6, 1.3], n: [0, 0.97, 0.1], size: 0.6, thick: 0.22, off: 0.02 }],
  legs: pairs({ count: 4, hipX: 1.15, hipY: 3.55, hips: 2.4, span: 8.2, reach: 4.9, knee: 3.3, wave: 0.27, r: 0.29, z: 0.7, spike: 0.36, bow: 0.12 }),
  sleep: { r: 4.1, h: 4.2 },
  bound: [[0, 4.9, 0], [5.4, 5.1, 5.4]], centre: 2.9, half: 7.9,
  mounts: { guns: [{ at: [0, 8.8, -1.45] }], kinetic: [{ at: [0, 2.6, 4.2] }] },
  body: { centre: 4.5, radius: [5.0, 5.0, 5.0] },
});

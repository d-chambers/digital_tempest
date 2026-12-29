// The Hiss: an assassin bug on stilts. A long neck with a bag of acid in it, quills down the back of it, and a
// beak at the top to spit through.
import { beast } from '../kits/beast.js';

const legs = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z], i) => ({ hip: [x * 0.75, 3.5, z * 0.45], foot: [x * (3.6 + 0.2 * (i % 2)), 0.08, z > 0 ? 2.5 : -3.2], knee: 2.6, phase: [0, 0.5, 0.5, 0][i] + (z > 0 ? 0 : 0.12), r: 0.21, spike: 0.3 }));
export const hiss = beast({
  id: 'hiss', speed: 4.6, turnRate: 34, cycles: 4, step: 0.6, legs, tint: ['.014,.016,.010', '.052,.055,.026', '.20,.18,.07'],
  shape: `
  vec3 s=vec3(abs(q.x),q.yz), b=rx(q-vec3(0,3.25,-1.95),-.30); float t;
  rings(egg(b,vec3(1.25,1.15,2.05)*(1.+.04*uSwell)),(b.z/2.05*.5+.5)*6.,.68,b.y+.15,.12,2.,b);
  U(egg(q-vec3(0,3.65,.05),vec3(.95,.90,1.15)),8.,q);
  /* the neck: shells behind, and in front the skin bulging with acid */
  vec3 A=vec3(0,3.8,.4), B=vec3(0,5.6,-1.0), C=vec3(0,7.6,1.1); float d=bend(q,A,B,C,.60,.36,t); vec3 at=mix(mix(A,B,t),mix(B,C,t),t); rings(d,t*8.,.55,at.z+.10-q.z,.11,4.,q);
  U(smin(egg(q-vec3(0,4.95,.62),vec3(.80,1.10,.86)*(1.+.13*uSwell)),egg(q-vec3(0,6.2,.62),vec3(.55,.80,.55)*(1.-.10*uSwell)),.5),15.,q);
  U(egg(q-vec3(0,7.85,1.45),vec3(.52,.44,1.05)),8.,q); eye(s,vec3(.46,8.00,1.72),.36); eye(s,vec3(.38,8.24,1.18),.17); eye(s,vec3(.24,8.24,1.52),.14); eye(s,vec3(.30,7.72,2.15),.13);
  vec3 tip=vec3(0,7.05+.35*uGape,4.45); d=bend(q,vec3(0,7.85,2.2),vec3(0,8.15,3.6),tip,.27,.15,t)-.045*(1.-fract(t*8.)); U(max(d,-(length(q-tip-vec3(0,-.05,.12))-.17))*.85,8.,q); U(length(q-tip+vec3(0,-.05,.12))-.12,4.,q);
  U(bend(s,vec3(.22,7.6,2.1),vec3(.45+.3*uGape,7.3,3.0),vec3(.12+.3*uGape,6.6,3.6),.10,.02,t),13.,vec3(t,0,0));
  for(int i=0;i<6;i++){ float u=.18+.15*float(i); vec3 a=mix(mix(A,B,u),mix(B,C,u),u), o=vec3(.18+.32*h11(float(i)+3.),.55+.13*float(i),-1.7-.6*h11(float(i))); U(bend(s,a+vec3(.10,.1,-.2),a+o*vec3(1.,.2,.7),a+o,.075,.014,t),13.,vec3(t*1.2,.3,0)); }
  /* arms folded under the head, to hold what it drinks from */
  U(cone(s,vec3(.6,4.0,.8),vec3(1.45,3.5,2.3),.24,.20),8.,q); d=cone(s,vec3(1.45,3.5,2.3),vec3(1.15,5.2,2.75),.34,.20); U(d,8.,q); U(bend(s,vec3(1.15,5.25,2.75),vec3(1.05,5.4,3.9),vec3(.85,3.7,3.75),.19,.02,t),13.,vec3(t,0,0));
  float k=clamp(floor((q.y-3.7)/.30),0.,4.); vec3 e=vec3(s.x-1.40+.053*k,q.y-3.85-.30*k,q.z-2.65-.08*k); U(cone(e,vec3(0),vec3(-.05,.08,.48-.05*k),.08,.012),13.,vec3(e.z*2.,0,0));
  slime(q-tip+vec3(0,.1,0),1.7,.05); slime(s-vec3(.12,6.65,3.55),.8,.03);`,
  slabs: [{ at: [0.35, 4.45, -1.5], n: [0.25, 0.95, 0.1], size: 0.55, thick: 0.2, off: 0.03 }, { at: [-0.55, 4.2, -2.5], n: [-0.4, 0.88, -0.25], size: 0.6, thick: 0.22, off: 0.03 }, { at: [0.6, 3.75, -3.2], n: [0.4, 0.75, -0.5], size: 0.42, thick: 0.18, off: 0.02 }],
  sleep: { r: 2.3, h: 2.2 },
  bound: [[0, 4.8, -0.1], [3.8, 5.0, 4.9]], centre: 3.8, half: 7.2,
  mounts: { guns: [{ at: [0, 7.1, 4.8] }] }, body: { centre: 4.3, radius: [2.9, 4.8, 2.9] },
});

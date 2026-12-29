// The Tick: a bag of skin so full of the ore it has drunk that it drags on the ground, pulled along by short
// hooked legs at the front. It feels the air with one pair, and watches.
import { beast, pairs } from '../kits/beast.js';

const feelers = [1, -1].map((s) => ({ hip: [s * 0.8, 1.8, 1.7], foot: [s * 2.1 + 0.2, 4.0 + 0.35 * s, 4.3], knee: 1.1, phase: s > 0 ? 0 : 0.4, r: 0.17, spike: 0.22, raised: true }));
export const tick = beast({
  id: 'tick', speed: 6.6, turnRate: 60, cycles: 5, step: 0.7, tint: ['.030,.026,.024', '.105,.088,.072', '.27,.23,.17'],
  shape: `
  vec3 b=q-vec3(0,2.35,-1.15);
  float d=egg(b,vec3(2.45,1.95,2.75)*(1.+.05*uSwell)); d-=.10*cos(atan(b.x,-b.z)*13.)*smoothstep(1.0,2.2,length(b.xz))*smoothstep(1.1,.0,abs(b.y+.25));
  U(d-.17*n3(q*1.5+3.),14.,q);
  float plate=max(max(d-.13,(length((q.xz-vec2(0,.55))/vec2(1.55,1.25))-1.)*1.2+.12*sin(q.x*4.)*sin(q.z*5.)),2.45-q.y); q+=vec3(0,.55,-.12); vec3 s=vec3(abs(q.x),q.yz); U(plate*.8,abs(s.x-.62)<.24?12.:8.,q);
  U(egg(q-vec3(0,2.45,1.75),vec3(.62,.42,.62)),8.,q);
  /* a barbed tongue between two feelers, to hold on with while it drinks */
  float t, k=bend(q,vec3(0,2.4,2.1),vec3(0,2.3,3.0),vec3(0,1.6,3.55+.25*uGape),.20,.07,t); U((k-.07*(1.-fract(t*7.)))*.8,13.,vec3(t,1.-fract(t*7.),0.));
  U(bend(s,vec3(.3,2.45,2.1),vec3(.62+.3*uGape,2.75,2.8),vec3(.42+.5*uGape,2.05,3.4),.17,.09,t),16.,q);
  eye(s,vec3(.50,2.78,1.98),.19); eye(s,vec3(.74,2.62,1.72),.14); eye(s,vec3(.27,2.86,1.80),.12); eye(s,vec3(.62,2.90,1.62),.10);
  slime(q-vec3(0,1.62,3.5),1.0,.05); slime(q-vec3(.5,2.05,3.2),.6,.035);`,
  slabs: [{ at: [0.95, 4.05, -1.9], n: [0.35, 0.9, -0.25], size: 0.66, thick: 0.26, off: 0.03 }, { at: [-0.7, 4.2, -1.2], n: [-0.25, 0.96, -0.05], size: 0.58, thick: 0.22, off: 0.02 }, { at: [-1.4, 3.6, -2.4], n: [-0.52, 0.74, -0.42], size: 0.52, thick: 0.22, off: 0.02 }, { at: [0.1, 3.55, -3.2], n: [0.05, 0.74, -0.66], size: 0.52, thick: 0.22, off: 0 }],
  legs: [...pairs({ count: 3, hipX: 1.25, hipY: 1.45, hips: 1.5, span: 3.7, reach: 3.9, knee: 0.95, wave: 0.33, r: 0.29, z: 1.1, spike: 0.22 }), ...feelers],
  sleep: { r: 2.3, h: 1.7 },
  bound: [[0, 2.7, 0.2], [4.4, 3.1, 4.7]], centre: 2.5, half: 6.0,
  mounts: { guns: [{ at: [0, 1.15, 3.7] }] }, body: { centre: 2.6, radius: [3.2, 2.6, 3.2] },
});

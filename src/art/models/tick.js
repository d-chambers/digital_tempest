// The Tick: a bag of skin stretched tight over the ore it has drunk, on eight hooked legs. It feels the air
// with the front pair, and watches.
import { beast, pairs } from '../kits/beast.js';

const feelers = [1, -1].map((s) => ({ hip: [s * 1.05, 2.5, 1.15], foot: [s * 2.1, 5.3, 3.9], knee: 1.15, phase: s > 0 ? 0 : 0.4, r: 0.13, spike: 0.28, raised: true }));
export const tick = beast({
  id: 'tick', speed: 6.6, turnRate: 60, cycles: 5, step: 0.7, tint: ['.030,.026,.024', '.105,.088,.072', '.27,.23,.17'],
  shape: `
  vec3 s=vec3(abs(q.x),q.yz), b=q-vec3(0,2.65,-.85);
  float d=egg(b,vec3(2.0,1.2,2.4)*(1.+.05*uSwell)); d-=.08*cos(atan(b.x,-b.z)*13.)*smoothstep(.8,1.9,length(b.xz))*smoothstep(.7,.0,abs(b.y+.15));
  U(d-.17*n3(q*1.5+3.),14.,q);
  float plate=max(max(d-.12,(length((q.xz-vec2(0,.65))/vec2(1.45,1.25))-1.)*1.2+.12*sin(q.x*4.)*sin(q.z*5.)),2.75-q.y); U(plate*.8,abs(s.x-.62)<.24?12.:8.,q);
  U(egg(q-vec3(0,2.45,1.75),vec3(.62,.42,.62)),8.,q);
  /* a barbed tongue between two feelers, to hold on with while it drinks */
  float t, k=bend(q,vec3(0,2.4,2.1),vec3(0,2.3,3.0),vec3(0,1.6,3.55+.25*uGape),.20,.07,t); U((k-.07*(1.-fract(t*7.)))*.8,13.,vec3(t,1.-fract(t*7.),0.));
  U(bend(s,vec3(.3,2.45,2.1),vec3(.62+.3*uGape,2.75,2.8),vec3(.42+.5*uGape,2.05,3.4),.17,.09,t),16.,q);
  eye(s,vec3(.50,2.78,1.98),.19); eye(s,vec3(.74,2.62,1.72),.14); eye(s,vec3(.27,2.86,1.80),.12); eye(s,vec3(.62,2.90,1.62),.10);
  slime(q-vec3(0,1.62,3.5),1.0,.05); slime(q-vec3(.5,2.05,3.2),.6,.035);`,
  slabs: [{ at: [0.95, 3.45, -1.7], n: [0.4, 0.86, -0.3], size: 0.62, thick: 0.24, off: 0.03 }, { at: [-0.7, 3.65, -1.1], n: [-0.25, 0.95, -0.1], size: 0.55, thick: 0.2, off: 0.02 }, { at: [-1.35, 3.05, -2.0], n: [-0.6, 0.7, -0.4], size: 0.5, thick: 0.2, off: 0.02 }, { at: [0.1, 3.2, -2.7], n: [0.05, 0.7, -0.7], size: 0.5, thick: 0.2, off: 0 }],
  legs: [...pairs({ count: 3, hipX: 1.35, hipY: 2.35, hips: 2.0, span: 6.0, reach: 4.0, knee: 2.0, wave: 0.33, r: 0.15, z: -0.6 }), ...feelers],
  sleep: { r: 2.3, h: 1.7 },
  bound: [[0, 2.9, 0.2], [4.6, 3.1, 4.6]], centre: 2.5, half: 5.2,
  mounts: { guns: [{ at: [0, 1.7, 3.6] }] }, body: { centre: 2.6, radius: [3.2, 2.6, 3.2] },
});

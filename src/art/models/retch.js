// The Retch: a beetle with a throat full of bile. Its wing cases have split over what has grown under them, and
// somebody's gun barrel sticks out of its back.
import { beast, pairs } from '../kits/beast.js';

export const retch = beast({
  id: 'retch', tint: ['.012,.014,.018', '.040,.044,.052', '.19,.13,.075'],
  shape: `
  vec3 s=vec3(abs(q.x),q.yz), e=q-vec3(0,2.35,-1.25); float t;
  float d=egg(e,vec3(2.6,2.05,2.95)); vec3 hole_=q-vec3(1.45,3.7,-2.7);
  float under=smin(egg(e+vec3(0,.10,0),vec3(2.42,1.88,2.80)),length(q-vec3(1.25,3.05,-2.45))-.85,.5); U(under-.05*sin(e.z*5.)*smoothstep(.2,-1.2,e.y)-.05*n3(q*2.5),11.,q);
  float ridge=.045*abs(sin(atan(s.x,e.y+1.2)*9.)); float wing=max(max(d-.14-ridge,(.07+.34*smoothstep(1.2,-2.8,e.z)+.05*sin(e.z*4.)-s.x)),max(-.55-e.y+.12*sin(e.z*3.),-(length(hole_)-1.05-.2*n3(q*3.))));
  bool spot=length(vec2(s.x-1.15,e.z-1.0))<.55||length(vec2(s.x-1.5,e.z+.85))<.50||length(vec2(s.x-2.1,e.z-.35))<.36; U(wing*.75,spot?12.:8.,q);
  young(q-vec3(1.05,3.72,-2.35),vec3(.40,.44,.40),1.); young(q-vec3(1.75,3.45,-2.65),vec3(.34,.38,.34),2.); young(q-vec3(1.30,3.35,-3.15),vec3(.36,.36,.36),3.);
  U(egg(q-vec3(0,2.65,1.45),vec3(1.95,1.15,.95))-.05*n3(q*3.),8.,q);
  /* head, and the bag of bile under it */
  vec3 m=rx(q-vec3(0,2.62,3.42),.12); U(max(egg(q-vec3(0,2.80,2.75),vec3(1.0,.62,.80)),-pit(m,.44)),8.,q); maw(m,.44,9.);
  U(smin(egg(q-vec3(0,1.42,2.65),vec3(1.50,1.05,1.30)*(1.+.12*uSwell)),length(q-vec3(.75,1.25,3.15))-.62,.3),15.,q);
  eye(s,vec3(.80,3.08,2.95),.29); eye(s,vec3(.55,3.32,2.80),.19); eye(s,vec3(.95,2.82,3.18),.17); eye(s,vec3(.52,3.16,3.18),.15); eye(s,vec3(.90,3.20,2.58),.13);
  vec3 j=s-vec3(.60,2.50,3.20); j.xz=rot(.25+.90*uGape)*j.xz; j.xy=rot(-.50)*j.xy; sickle(j,.98,1.9,.27,.03,3.,.40);
  U(bend(s,vec3(.35,3.25,3.25),vec3(1.0,4.7,3.9),vec3(1.9,3.9,4.7),.08,.07,t)-.10*smoothstep(.75,.95,t),16.,q);
  slime(q-vec3(.22,2.30,3.72),1.5,.06); slime(q-vec3(-.25,2.32,3.70),1.0,.05); slime(q-vec3(0.,2.25,3.75),.6,.04); slime(q-vec3(-.55,2.40,4.05),1.7,.035);
  swallowed(q,vec3(-1.2,3.2,-1.6),vec3(-2.3,5.6,-3.0),.25); U(max(cyx(q-vec3(-1.9,3.4,-.4),.62,.16),.36-length((q-vec3(-1.9,3.4,-.4)).yz)),5.,q);`,
  slabs: [{ at: [0.5, 4.45, -0.6], n: [0.15, 0.97, 0.12], size: 0.75, thick: 0.26, off: 0.03 }, { at: [-0.75, 4.35, -1.7], n: [-0.25, 0.95, -0.1], size: 0.8, thick: 0.3, off: 0.05 }, { at: [2.05, 3.5, -0.9], n: [0.7, 0.7, 0.05], size: 0.6, thick: 0.22, off: 0.02 }, { at: [-0.4, 3.75, -3.1], n: [-0.1, 0.75, -0.65], size: 0.6, thick: 0.24, off: 0.03 }, { at: [0.55, 3.75, 1.3], n: [0.25, 0.92, 0.3], size: 0.5, thick: 0.18, off: 0.0 }],
  legs: pairs({ count: 3, hipX: 1.9, hipY: 1.75, hips: 3.0, span: 7.0, reach: 4.6, knee: 2.3, wave: 0.33, r: 0.27, z: -0.5 }),
  sleep: { r: 3.4, h: 2.7 },
  bound: [[0, 2.9, 0], [5.2, 3.1, 5.3]], centre: 2.2, half: 6.0,
  mounts: { guns: [{ at: [0, 2.6, 4.0] }] }, body: { centre: 2.3, radius: [4.4, 3.4, 4.4] },
});

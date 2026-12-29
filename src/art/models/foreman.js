// The Foreman: a walking house of industry. Tall lit windows, a balcony of lamps, a shift bell on the
// roof, and a row of chimneys behind like the pipes of an organ.
import { walker } from '../kits/walker.js';

export const foreman = walker({
  id: 'foreman', speed: 2.8, turnRate: 13, kick: 0.8,
  legs: { thigh: 2.75, shin: 2.75, hip: 4.95, stride: 1.65, thick: 1.72, foot: 1.6, spread: 2.75, splay: 0.45, hipX: 1.9, pelvis: 1.6 },
  body: { centre: 7.0, radius: [6.2, 7.6, 6.2] },
  mounts: {
    guns: [{ at: [-3.6, 1.43, 5.1], slides: 0.8 }, { at: [3.6, 1.43, 5.1], slides: 0.8 }], energy: [{ at: [-1.32, -0.1, 3.6] }, { at: [1.32, -0.1, 3.6] }],
    lamps: [{ at: [0, 3.4, 3.6], colour: [2.2, 1.0, 0.27], reach: 8, halo: 1.6 }, { at: [0, 6.2, -2.8], colour: [1.5, 0.4, 0.07], reach: 6, flicker: true }],
    stacks: [{ at: [-1.8, 7.7, -2.7], size: 1.2 }, { at: [-0.6, 8.7, -2.7], size: 1.3 }, { at: [0.6, 8.7, -2.7], size: 1.3 }, { at: [1.8, 7.7, -2.7], size: 1.2 }],
  },
  turret: { centre: 3.5, half: 7.0, lift: 1.4, glsl: `
void part(vec3 p){
  vec3 a=vec3(abs(p.x),p.yz);
  /* the house: straight walls and a stepped iron roof */
  U(cb(p-vec3(0,2.6,-.4),vec3(2.45,2.6,2.55),.2),1.,p); float roof=max(max((a.x*.78+(p.y-6.9))*.788,abs(p.z+.4)-2.85),4.7-p.y); float st=.045*step(.5,fract(p.y*1.7)); U(roof+st,9.,p); U(cb(a-vec3(2.62,2.5,-.4),vec3(.2,2.2,1.9),.08),3.,p); for(int i=0;i<3;i++) U(cb(a-vec3(2.75,2.4,-2.0+1.6*float(i)),vec3(.24,2.5,.16),.05),2.,p);
  /* three tall windows in front, the middle one highest, with lead between the panes */
  for(int i=0;i<3;i++){ float k=float(i)-1., h=k==0.?1.55:1.15; vec3 w=p-vec3(k*1.35,3.1+(k==0.?.25:0.),2.2); float d=max(abs(w.x)-.44,abs(w.y)-h); d=max(d,(abs(w.x)+w.y-h-.12)*.7071); U(max(d-.13,abs(w.z)-.10),2.,w); U(max(d,abs(w.z)-.14),4.,w); U(max(max(min(abs(w.x)-.035,abs(fract(w.y/.62)-.5)*.62-.035),d),abs(w.z)-.19),2.,w); }
  /* the balcony, with a rail, and lamps left along it */
  U(cb(p-vec3(0,.95,2.95),vec3(3.0,.16,.95),.06),2.,p); U(caps(p,vec3(-2.9,1.75,3.8),vec3(2.9,1.75,3.8),.06),7.,p); vec3 r=p-vec3(0,1.35,3.8); r.x-=.58*clamp(round(r.x/.58),-5.,5.); U(caps(r,vec3(0,-.3,0),vec3(0,.4,0),.045),7.,p);
  votive(p-vec3(-2.3,1.55,3.2),.42); votive(p-vec3(-1.6,1.5,3.35),.34); votive(p-vec3(.9,1.5,3.35),.34); votive(p-vec3(2.1,1.6,3.2),.46); rags(p-vec3(0,.85,3.95),2.5,1.7);
  /* the shift bell in its frame */
  vec3 b=p-vec3(0,8.05,.9); U(caps(vec3(abs(b.x),b.yz),vec3(.95,-1.6,0),vec3(.62,.85,0),.12),2.,b); U(caps(b,vec3(-.8,.85,0),vec3(.8,.85,0),.13),2.,b); float br=mix(.72,.30,smoothstep(-.55,.55,b.y))+.12*smoothstep(-.35,-.6,b.y); U(max(length(b.xz)-br,abs(b.y)-.58)*.8,12.,b); U(length(b+vec3(0,.68,0))-.17,7.,b);
  /* chimneys */
  U(cb(p-vec3(0,3.2,-3.0),vec3(2.4,2.4,.6),.15),2.,p); U(cb(p-vec3(0,2.4,-3.6),vec3(1.5,.9,.1),.03),5.,p); for(int i=0;i<4;i++){ float x=-1.8+1.2*float(i); vec3 v=p-vec3(x,2.4,-3.62); U(cb(v,vec3(.12,1.0,.12),.03),2.,v); chimney(p-vec3(x,3.6,-2.7),.42,abs(x)<1.?5.0:4.0); }
  /* gun houses on both sides, projectors under the balcony */
  U(cyx(a-vec3(3.2,1.5,.4),.85,.7),2.,p); vec3 q=a-vec3(4.1,1.5,.4); U(cb(q,vec3(.85,.9,1.75),.22),1.,q); U(cb(q-vec3(0,.92,-.2),vec3(.5,.12,1.2),.05),3.,q); q.z+=uRecoil; gun(q-vec3(-.34,0,1.4),.24,3.7); gun(q-vec3(.34,0,1.4),.24,3.7);
  lens(a-vec3(1.5,-.1,2.6),.40,2.0); U(cb(p-vec3(0,.1,0),vec3(2.0,.45,2.6),.15),2.,p); U(cb(p-vec3(-2.75,.45,3.5),vec3(.26,.36,.05),.03),12.,p);
}` },
});

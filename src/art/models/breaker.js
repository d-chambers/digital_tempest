// The Breaker: wide shoulders behind a front plate like a vault door, and one huge ram.
import { walker } from '../kits/walker.js';

export const breaker = walker({
  id: 'breaker', speed: 4.4, turnRate: 24, kick: -2.2,
  legs: { thigh: 2.4, shin: 2.45, hip: 4.35, stride: 1.65, thick: 1.22, foot: 1.18, spread: 2.2, splay: 0.2, hipX: 1.6, pelvis: 1.15 },
  body: { centre: 5.0, radius: [5.4, 5.2, 5.4] },
  mounts: {
    guns: [{ at: [2.9, 2.6, 2.6] }], kinetic: [{ at: [2.9, 2.6, 2.6], slides: 0.3 }], ram: [{ at: [-3.7, 1.3, 5.0] }],
    lamps: [{ at: [0, 2.7, 3.5], colour: [0.9, 0.42, 0.11], reach: 4.5 }], stacks: [{ at: [0.9, 3.9, -2.2] }, { at: [-0.9, 3.9, -2.2] }],
  },
  turret: { centre: 1.4, half: 6.9, lift: 0.95, glsl: `
void part(vec3 p){
  U(cb(p-vec3(0,1.35,-.5),vec3(2.1,1.2,1.75),.3),1.,p); vec3 a=vec3(abs(p.x),p.yz);
  /* shoulders like a yoke */
  U(cb(p-vec3(0,2.35,-.35),vec3(3.5,.62,1.15),.28),9.,p); U(cyx(a-vec3(3.1,1.7,-.2),.95,.62),2.,p);
  /* the door: thick, ribbed, wheel in the middle, a slot to see through */
  vec3 q=p-vec3(.35,1.15,2.55); float o=max(cb(q,vec3(2.75,2.35,.34),.16),(abs(q.x)+abs(q.y)-4.25)*.7071); o=max(o,-cb(q-vec3(0,1.45,0),vec3(1.15,.16,.8),.04)); U(o,1.,q); U(cb(q-vec3(0,1.45,-.15),vec3(1.1,.15,.12),.03),4.,q);
  U(max(max(abs(abs(q.x)-1.95)-.24,abs(q.y)-2.0),abs(q.z)-.44),3.,q); U(max(max(abs(q.x)-2.55,abs(abs(q.y+.35)-1.25)-.14),abs(q.z)-.45),2.,q);
  U(max(abs(length(q.xy+vec2(0,.35))-.68)-.10,abs(q.z-.52)-.10),7.,q); for(int i=0;i<3;i++){ float b=float(i)*1.0472; vec2 e=vec2(sin(b),cos(b)); U(caps(q,vec3(-e*.68-vec2(0,.35),.5),vec3(e*.68-vec2(0,.35),.5),.07),7.,q); }
  /* the ram, thrown forward on the blow (uRecoil is negative) */
  vec3 r=p-vec3(-3.7,1.3,0); U(cb(r-vec3(0,0,-.2),vec3(.98,1.02,1.75),.25),1.,r); U(cb(r-vec3(0,1.0,-.2),vec3(.55,.14,1.5),.06),3.,r); r.z+=uRecoil; U(cyz(r-vec3(0,0,1.4),.55,2.2),7.,r); float k=cyz(r-vec3(0,0,4.0),1.02,.72); k=max(k,(length(r.xy)+r.z-5.25)*.7071); U(k,2.,r); U(max(abs(length(r.xy)-.98)-.12,abs(r.z-3.55)-.16),7.,r);
  /* small gun on the other shoulder, engine behind */
  U(cb(p-vec3(2.9,2.6,.5),vec3(.42,.38,.8),.1),1.,p); gun(p-vec3(2.9,2.6,1.1-uRecoil*.0),.15,1.5);
  U(cb(p-vec3(0,2.5,-1.9),vec3(1.5,.5,.6),.12),2.,p); vec3 v=p-vec3(0,3.02,-1.9); U(bx(v,vec3(1.1,.03,.42)),5.,v); v.x-=.32*clamp(round(v.x/.32),-3.,3.); U(bx(v-vec3(0,.05,0),vec3(.06,.09,.46)),2.,v); chimney(p-vec3(.9,2.3,-2.2),.24,1.6); chimney(p-vec3(-.9,2.3,-2.2),.24,1.6);
  votive(p-vec3(1.5,3.35,.1),.40); votive(p-vec3(.75,3.35,.25),.32); rags(p-vec3(.35,-1.1,2.8),1.6,1.2);
}` },
});

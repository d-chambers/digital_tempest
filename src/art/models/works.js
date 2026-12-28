// The Furnace works: Caldian's building. A furnace that must not go out, a gantry, and a gun on the roof.
import { building } from '../kits/building.js';
import { walker } from '../kits/walker.js';

export const works = building(walker({
  id: 'works', legs: { thigh: 1, shin: 1, hip: 1.9, stride: 1.1 },
  body: { centre: 4.0, radius: [5.8, 5.4, 5.8] },
  mounts: {
    guns: [{ at: [1.6, 6.6, 4.0] }],
    lamps: [{ at: [-0.6, 1.8, 4.4], colour: [3.2, 1.1, 0.2], reach: 9, halo: 2, flicker: true }, { at: [-1.6, 7, -1.6], colour: [1.4, 0.4, 0.07], reach: 6 }],
    stacks: [{ at: [-3.0, 9.6, -2.0], size: 1.5 }, { at: [-0.9, 10.8, -2.4], size: 1.6 }],
  },
  turret: { centre: 4.2, half: 7.4, glsl: `
void part(vec3 p){
  vec3 a=vec3(abs(p.x),p.yz);
  U(cb(p-vec3(0,.3,0),vec3(4.3,.32,3.7),.14),2.,p); U(cb(p-vec3(-.6,2.5,-.2),vec3(3.2,2.4,3.0),.25),1.,p); U(cb(p-vec3(-.6,5.05,-.2),vec3(3.35,.26,3.15),.08),9.,p);
  /* the furnace mouth */
  vec3 f=p-vec3(-.6,1.75,2.95); float d=max(abs(f.x)-1.15,max(-f.y-1.2,(abs(f.x)*.7+f.y-1.45)*.8)); U(max(d-.26,abs(f.z)-.28),2.,f); U(max(d,abs(f.z)-.31),5.,f); f.x-=.46*clamp(round(f.x/.46),-2.,2.); U(max(abs(f.x)-.06,max(abs(f.y)-1.3,abs(f.z-.32)-.06)),2.,f);
  for(int i=0;i<4;i++) U(cb(p-vec3(-3.6+2.*float(i),2.6,2.82),vec3(.16,2.3,.16),.05),2.,p); U(cb(p-vec3(-.6,4.2,2.86),vec3(3.1,.36,.1),.04),3.,p);
  /* hopper and conveyor on the right */
  vec3 h=p-vec3(3.6,3.4,-1.0); U(max(max(abs(h.x),abs(h.z))-1.0-.25*clamp(h.y,-1.,1.),abs(h.y)-1.0)*.85,9.,h); U(caps(p,vec3(3.6,2.5,-1.0),vec3(3.6,.5,-1.0),.30),7.,p); U(cb(rx(p-vec3(3.7,1.7,1.7),-.42),vec3(.45,.12,2.3),.04),2.,p);
  chimney(p-vec3(-3.0,4.4,-2.0),.62,5.2); chimney(p-vec3(-.9,4.4,-2.4),.75,6.4); U(cb(p-vec3(-1.9,7.2,-2.2),vec3(1.3,.10,.10),.03),2.,p);
  /* the roof gun */
  U(cyy(p-vec3(1.6,5.6,.6),.95,.35),2.,p); U(cb(p-vec3(1.6,6.5,.5),vec3(.75,.62,1.1),.16),3.,p); gun(p-vec3(1.6,6.6,1.4),.24,2.6);
  votive(p-vec3(-2.6,5.75,2.2),.5); votive(p-vec3(-1.8,5.7,2.45),.4); votive(p-vec3(-3.3,5.68,2.3),.36); votive(p-vec3(-2.3,.95,3.6),.42); votive(p-vec3(-2.9,.92,3.45),.36); rags(p-vec3(-.6,3.9,3.05),2.4,1.0); U(cb(p-vec3(1.6,2.4,2.9),vec3(.36,.46,.05),.03),12.,p);
}` },
}), 'turret');

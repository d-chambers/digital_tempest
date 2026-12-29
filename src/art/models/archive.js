// The Archive: Imperion's building. A black shaft in a white shrine, with a niche for everyone it lost.
import { building } from '../kits/building.js';
import { floater } from '../kits/floater.js';

export const archive = building(floater({
  id: 'archive',
  shape: { centre: 4.1, half: 6.4, glsl: `
void part(vec3 p){
  U(slab(p-vec3(0,.45,0),vec3(4.4,.28,4.0),.14),1.,p); U(slab(p-vec3(0,1.0,0),vec3(3.5,.28,3.1),.12),6.,p); U(max(slab(p-vec3(0,.76,0),vec3(4.1,.06,3.7),.02),-slab(p-vec3(0,.76,0),vec3(3.9,.2,3.5),.02)),5.,p);
  /* the shaft, and walls of niches standing off it */
  U(slab(p-vec3(0,5.4,-.3),vec3(1.05,4.4,1.05),.2),2.,p); vec3 a=vec3(abs(p.x),p.yz); vec3 w=a-vec3(2.15,3.7,-.3); U(slab(w,vec3(.62,2.6,1.45),.2),1.,p);
  vec3 n=vec3(w.x,w.y-1.15*clamp(round(w.y/1.15),-1.,1.),w.z-1.46); reliquary(n,vec3(.34,.42,.12)); vec3 s=vec3(w.z-.85*clamp(round(w.z/.85),-1.,1.),n.y,w.x-.62); reliquary(s,vec3(.28,.42,.10));
  U(slab(p-vec3(0,6.6,-.3),vec3(2.9,.24,1.25),.12),1.,p); U(slab(p-vec3(0,9.9,-.3),vec3(1.35,.22,1.35),.1),1.,p); U(slab(p-vec3(0,10.3,-.3),vec3(.8,.2,.8),.08),5.,p);
  U(caps(p,vec3(0,2.4,.80),vec3(0,9.2,.80),.10),4.,p); for(int i=0;i<5;i++) U(slab(p-vec3(0,2.6+1.55*float(i),-.3),vec3(1.12,.05,1.12),.02),3.,p);
  /* the gun, and slabs laid out before the door */
  U(slab(p-vec3(0,7.6,.9),vec3(.55,.42,.7),.12),1.,p); head(p-vec3(0,7.6,1.9),1.3); for(int i=0;i<2;i++) U(slab(a-vec3(1.0+1.3*float(i),1.36,2.2),vec3(.42,.12,.75),.05),3.,p);
}` },
  mounts: { guns: [{ at: [0, 7.35, 3.1] }], lamps: [{ at: [0, 5.5, 1.6], colour: [1.6, 3.1, 3.5], reach: 10, halo: 2.4 }] },
  body: { centre: 5.0, radius: [5.2, 6.4, 5.2] },
}), 'body');

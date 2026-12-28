// The Lampman: a pole-thin walker carrying one great lantern, so that the others can see who to shoot.
import { walker } from '../kits/walker.js';

export const lampman = walker({
  id: 'lampman', speed: 5.4, turnRate: 38, kick: 0.3,
  legs: { thigh: 2.55, shin: 2.65, hip: 4.7, stride: 1.1, thick: 0.42, foot: 0.58, spread: 0.85, splay: 0.2, hipX: 0.55, pelvis: 0.5 },
  body: { centre: 5.4, radius: [3.0, 5.6, 3.0] },
  mounts: { guns: [{ at: [-0.75, 1.0, 1.8], slides: 0.3 }], energy: [{ at: [0, 4.3, 2.9] }], lamps: [{ at: [0, 4.3, 2.0], colour: [2.6, 1.25, 0.34], reach: 9, halo: 2.6, flicker: true }] },
  turret: { centre: 3.1, half: 4.3, lift: 0.5, glsl: `
void part(vec3 p){
  U(cb(p-vec3(0,.75,-.1),vec3(.52,.72,.55),.14),1.,p); U(cb(p-vec3(0,.95,.45),vec3(.30,.13,.08),.04),4.,p); U(cb(p-vec3(0,1.0,-.75),vec3(.46,.55,.22),.08),3.,p);
  /* the pole and its crook */
  U(caps(p,vec3(0,1.2,-.25),vec3(0,6.3,-.55),.15),7.,p); U(caps(p,vec3(0,6.3,-.55),vec3(0,6.55,2.0),.13),7.,p); U(caps(p,vec3(0,4.6,-.45),vec3(0,6.4,1.1),.08),2.,p); for(int i=0;i<3;i++) U(cyy(p-vec3(0,2.4+1.2*float(i),-.32-.06*float(i)),.24,.10),2.,p);
  /* the lantern: glass as big as a man, caged, with a cap */
  vec3 q=p-vec3(0,4.3,2.0); U(caps(q,vec3(0,1.3,0),vec3(0,2.2,0),.05),2.,p); float a=atan(q.x,q.z); a=mod(a+.3927,.7854)-.3927; vec3 c=vec3(length(q.xz)*sin(a),q.y,length(q.xz)*cos(a)); U(max(c.z-.78,abs(q.y)-.95),10.,q*.6); U(bx(c-vec3(0,0,.84),vec3(.045,1.0,.05)),2.,q); U(cyy(q+vec3(0,1.08,0),.95,.14),2.,q); U(max(cyy(q-vec3(0,1.22,0),1.1,.26),(length(q.xz)+(q.y-1.0)*1.8-1.12)*.5),9.,q);
  gun(p-vec3(-.75,1.0,.1),.10,1.7); U(cb(p-vec3(-.75,1.0,0),vec3(.18,.2,.4),.05),1.,p); rags(p-vec3(0,.2,.5),.36,1.3); rags(p-vec3(0,6.25,.6),.18,1.2);
}` },
});

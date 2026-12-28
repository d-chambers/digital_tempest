// The Pileus: a small cap high on a very tall needle.
import { floater } from '../kits/floater.js';

export const pileus = floater({
  id: 'pileus', turnRate: 24,
  shape: { centre: 6.4, half: 6.4, glsl: `
void part(vec3 p){
  U(blade(p-vec3(0,10.9,0),.42,.52,10.1),1.,p); for(int i=0;i<3;i++) U(slab(p-vec3(0,9.6-2.3*float(i),0),vec3(.52,.10,.62)*(1.-.2*float(i)),.05),3.,p);
  /* the cap: eight-sided, shallow, with a black eye under its front edge */
  vec3 q=p-vec3(0,11.3,0); vec2 a=abs(q.xz); float o=max(max(a.x,a.y),(a.x+a.y)*.7071)-1.95; float s=max(o,max(q.y-.28-.18*(-o),-q.y-.22)); s=max(s,(o-q.y*.9-.02)*.74); U(s*.9,o>-.32?5.:1.,q);
  U(slab(q-vec3(0,.72,0),vec3(.42,.22,.42),.1),3.,q); U(slab(q-vec3(0,-.42,.75),vec3(.62,.26,.62),.08),2.,q);
  U(caps(p,vec3(0,7.2,.40),vec3(0,9.2,.50),.055),4.,p);
  head(vec3(abs(p.x)-.62,p.y-10.55,p.z-.95),1.05);
}` },
  vanes: [{ at: [-0.6, 8.6, -0.35], len: 2.9, wide: 0.28, turn: -1 }, { at: [0.6, 8.6, -0.35], len: 2.9, wide: 0.28, turn: 1 }], vaneView: { centre: 7.3, half: 3.2 },
  mounts: { guns: [{ at: [-0.62, 10.55, 2.0] }, { at: [0.62, 10.55, 2.0] }], lamps: [{ at: [0, 8.3, 0.8], colour: [0.9, 1.8, 2.0], reach: 6, halo: 1.8 }] },
  body: { centre: 6.2, radius: [2.9, 6.4, 2.9] },
});

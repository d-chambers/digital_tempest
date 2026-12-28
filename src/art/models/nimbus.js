// The Nimbus: a thick dark ring standing round a bright core.
import { floater } from '../kits/floater.js';

export const nimbus = floater({
  id: 'nimbus', speed: 5, turnRate: 26,
  shape: { centre: 4.3, half: 4.7, glsl: `
void part(vec3 p){
  vec3 q=rx(p-vec3(0,4.3,0),.72); float a=atan(q.x,q.y), r=length(q.xy);
  /* the ring is built of twelve blocks */
  float k=mod(a+.2618,.5236)-.2618; vec2 u=vec2(sin(k),cos(k))*r; float s=slab(vec3(u.x,u.y-2.85,q.z),vec3(.80,.72,1.0),.22); s=max(s,abs(u.x)-u.y*.2679+.035); U(s*.9,6.,q);
  U(max(abs(r-2.85)-.60,abs(q.z)-.85),3.,q); float id=floor((a+.2618)/.5236); if(mod(id+12.,3.)<.5) U(slab(vec3(u.x,u.y-3.45,q.z),vec3(.42,.16,.55),.05),5.,q);
  /* white claws reach in to hold the core without touching it */
  float b=mod(a+.7854,1.5708)-.7854; vec2 w=vec2(sin(b),cos(b))*r; U(slab(vec3(w.x,w.y-1.72,q.z),vec3(.10+.16*clamp(w.y-1.1,0.,1.),.62,.20),.04)*.8,1.,q);
  U(length(q)-.88,4.,q); U(max(abs(length(q)-1.02)-.05,.14-abs(abs(q.y)-.38)),2.,q);
  head(vec3(abs(q.x)-2.0,q.y+1.95,q.z-.9),.95);
}` },
  mounts: { guns: [{ at: [0, 4.4, 1.2] }], lamps: [{ at: [0, 4.4, 1.4], colour: [2.0, 3.6, 4.0], reach: 9, halo: 3.0 }] },
  body: { centre: 4.2, radius: [4.4, 4.3, 4.4] },
});

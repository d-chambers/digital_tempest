// The Scud: one small tilted blade.
import { floater } from '../kits/floater.js';

export const scud = floater({
  id: 'scud', speed: 6.6, turnRate: 44, mark: [0, -1.1, 0.55],
  shape: { centre: 3.0, half: 4.4, glsl: `
void part(vec3 p){
  vec3 q=rx(p-vec3(0,2.9,0),-.42); float u=clamp((q.z+3.1)/6.2,0.,1.), w=1.25*sin(3.1416*pow(u,.62))*.95+.05;
  float o=max(abs(q.x)-w,abs(q.z)-3.1)*.8; float t=.20*(1.-.6*u); float s=max(o,abs(q.y)-t); s=max(s,(o+abs(q.y)-t+.08)*.7071); U(s,abs(q.z+2.1)<.24?5.:1.,q);
  U(slab(q-vec3(0,-.25,-.3),vec3(.34,.22,1.2),.08),3.,q); U(slab(q-vec3(0,.2,.2),vec3(.26,.10,.95),.05),2.,q); U(caps(q,vec3(0,.31,-.5),vec3(0,.29,.95),.05),4.,q);
  U(slab(q-vec3(0,.55,-2.2),vec3(.05,.62,.55),.02),1.,q); head(q-vec3(0,-.45,1.0),.7);
}` },
  mounts: { guns: [{ at: [0, 1.7, 1.45] }], lamps: [{ at: [0, 3.3, 0.6], colour: [0.6, 1.2, 1.4], reach: 4.5, halo: 1.2 }] },
  body: { centre: 2.9, radius: [2.9, 2.6, 2.9] },
});

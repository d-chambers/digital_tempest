// The Cirrus: a thin pair of swept wings on a short mast.
import { floater } from '../kits/floater.js';

export const cirrus = floater({
  id: 'cirrus', speed: 5.8, turnRate: 34,
  shape: { centre: 5.6, half: 5.3, glsl: `
void part(vec3 p){
  /* the short mast */
  U(blade(p-vec3(0,4.3,.1),.40,.62,3.5),1.,p); U(slab(p-vec3(0,4.3,.05),vec3(.36,.42,1.15),.14),1.,p); U(slab(p-vec3(0,4.38,.9),vec3(.24,.22,.42),.05),2.,p); U(caps(p,vec3(0,3.0,.55),vec3(0,4.0,.95),.055),4.,p);
  /* wings: swept back, tips lifted, each cut to a point */
  vec3 q=vec3(abs(p.x),p.y-4.5-.16*abs(p.x),p.z); float x=q.x-.3, ch=mix(.95,.22,clamp(x/3.9,0.,1.)), zc=.55-x*.82; float o=max(max(-x,x-3.9),abs(q.z-zc)-ch)*.77; float s=max(o,abs(q.y)-.085); s=max(s,(o+abs(q.y)-.06)*.7071); U(s,x>2.95&&x<3.25?5.:1.,q);
  U(max(max(abs(x-1.6)-.9,abs(q.z-zc)-ch*.42),abs(q.y-.08)-.03)*.8,2.,q);
  head(vec3(q.x-1.25,q.y+.28,q.z-.45),.72);
}` },
  vanes: [{ at: [-0.75, 4.3, -1.0], len: 2.6, wide: 0.3, turn: -1 }, { at: [0.75, 4.3, -1.0], len: 2.6, wide: 0.3, turn: 1 }], vaneView: { centre: 2.8, half: 2.9 },
  mounts: { guns: [{ at: [-1.25, 4.22, 1.2] }, { at: [1.25, 4.22, 1.2] }], lamps: [{ at: [0, 3.8, 1.1], colour: [0.8, 1.6, 1.8], reach: 5.5, halo: 1.6 }] },
  body: { centre: 3.6, radius: [4.0, 3.4, 4.0] },
});

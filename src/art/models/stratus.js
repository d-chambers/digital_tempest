// The Stratus: a broad flat slab, barely clear of the ground, like the lid of something.
import { floater } from '../kits/floater.js';

export const stratus = floater({
  id: 'stratus', speed: 4, mark: [0, -1.9, 1.35],
  shape: { centre: 1.0, half: 5.2, glsl: `
void part(vec3 p){
  /* two lids laid one on the other, the upper one shorter */
  vec3 q=p-vec3(0,1.05,0); float ax=abs(q.x); float o=max(max(ax-4.3,abs(q.z)-3.1),(ax+abs(q.z)-6.35)*.7071); float s=max(o,abs(q.y)-.30); s=max(s,(o+abs(q.y)-.20)*.7071); U(s,1.,q);
  U(slab(q+vec3(0,.36,0),vec3(3.5,.12,2.3),.05),3.,q); U(max(max(o+.14,-(o+.34)),abs(q.y-.29)-.05),5.,q);
  vec3 r=p-vec3(0,1.62,-.35); float o2=max(max(abs(r.x)-3.0,abs(r.z)-2.25),(abs(r.x)+abs(r.z)-4.45)*.7071); float s2=max(o2,abs(r.y)-.26); s2=max(s2,(o2+abs(r.y)-.16)*.7071); U(s2,1.,r);
  /* rows of sealed niches along the lid */
  for(int i=0;i<2;i++){ float k=i==0?-1.:1.; vec3 n=r-vec3(k*1.95,.27,0); float c=clamp(round(n.z/.62),-2.,2.); n.z-=c*.62; U(slab(n,vec3(.62,.06,.22),.02),2.,n); }
  U(caps(r,vec3(0,.29,.35),vec3(0,.29,1.7),.075),4.,r);
  /* a low prow with the guns under it */
  U(slab(p-vec3(0,1.25,2.75),vec3(.75,.42,.75),.18),1.,p); reliquary(p-vec3(0,1.3,3.5),vec3(.42,.28,.14)); head(vec3(abs(p.x)-1.55,p.y-.85,p.z-2.9),1.0);
}` },
  mounts: { guns: [{ at: [-1.55, 0.85, 3.95] }, { at: [1.55, 0.85, 3.95] }], lamps: [{ at: [0, 2.2, 0.7], colour: [0.7, 1.4, 1.6], reach: 5, halo: 1.6 }, { at: [0, 0.4, 0], colour: [0.3, 0.7, 0.85], reach: 6 }] },
  body: { centre: 1.3, radius: [5.2, 1.9, 5.2] },
});

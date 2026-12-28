// The Virga: Imperion's main machine. A slim mast hanging under a flat broad canopy, with three trailing vanes.
import { floater } from '../kits/floater.js';

export const virga = floater({
  id: 'virga', mark: [0, -1.62, 0.95],
  shape: { centre: 4.9, half: 5.6, glsl: `
/* A thin slab: square behind, cut back at the front corners, notched over the mast. */
void canopy(vec3 p){
  float ax=abs(p.x); vec2 b=vec2(ax-3.9,abs(p.z+.35)-1.85); float o=max(b.x,b.y); o=max(o,(ax-2.55+(p.z-1.5)*1.25)*.62); o=max(o,(ax-3.0-(p.z+2.2)*1.6)*.53);
  o=max(o,(p.z-1.55+ax*.34)*.946); o=max(o,-max(ax-.62,.35-p.z));
  float th=.17-.05*smoothstep(1.6,3.9,ax); float s=max(o,abs(p.y)-th); s=max(s,(o+abs(p.y)-th+.06)*.7071); U(s,abs(ax-3.62)<.09?5.:1.,p);
  U(cb(p-vec3(0,.02,-.55),vec3(.62,.34,1.05),.12),1.,p); U(cb(p-vec3(0,.36,-.6),vec3(.34,.06,.72),.03),2.,p); U(cb(vec3(ax-2.1,p.y+.24,p.z+.4),vec3(1.5,.09,.14),.04),3.,p);
  float gl=max(max(abs(ax-2.35)-.95,abs(p.z+.75)-.72),abs(p.y-th+.02)-.035); gl=max(gl,.03-abs(abs(ax-2.35)-.32)); U(gl,2.,p);
}
void part(vec3 p){
  canopy(p-vec3(0,8.1,0));
  /* a tall blade that narrows to a point above the ground */
  float w=mix(.10,.62,smoothstep(1.0,4.6,p.y)), d=mix(.16,.86,smoothstep(1.0,4.2,p.y));
  vec3 q=vec3(abs(p.x),p.y-4.6,p.z); float m=max(max(q.x-w,abs(q.z)-d),abs(q.y)-3.45); m=max(m,(q.x+abs(q.z)*.72-w-d*.72+.20)*.8); m*=.8;
  m=max(m,max(.028-abs(p.y-6.35),.028-abs(p.y-3.1))*.8); U(m,1.,p); U(max(max(q.x-w*.82,abs(q.z)-d*.86),abs(q.y)-3.3)*.8,3.,p);
  /* black glass face with the one lit strip down it */
  U(max(max(q.x-w*.58,abs(p.z-d*.62)-.40),abs(p.y-5.1)-1.75)*.8,2.,p); U(cb(p-vec3(0,5.1,d*.62+.43),vec3(.085,1.55,.05),.02)*.8,4.,p);
  U(cb(p-vec3(0,4.55,.1),vec3(1.0,.13,.18),.05),3.,p); head(vec3(abs(p.x)-1.02,p.y-4.55,p.z-.35),.95);
}` },
  vanes: [{ at: [-2.75, 7.7, -1.75], len: 3.8, wide: 0.52, turn: -1 }, { at: [0, 7.7, -2.05], len: 4.9, wide: 0.52, turn: 0 }, { at: [2.75, 7.7, -1.75], len: 3.8, wide: 0.52, turn: 1 }],
  vaneView: { centre: 6.1, half: 4.6 },
  mounts: { guns: [{ at: [-1.02, 4.55, 1.35] }, { at: [1.02, 4.55, 1.35] }], lamps: [{ at: [0, 5.2, 1.3], colour: [1.1, 2.1, 2.4], reach: 8, halo: 2.2 }] },
  body: { centre: 5.0, radius: [5.2, 5.4, 5.2] },
});

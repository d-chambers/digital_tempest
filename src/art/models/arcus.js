// The Arcus: a great arch, open in the middle, hung with vanes.
import { floater } from '../kits/floater.js';

export const arcus = floater({
  id: 'arcus', speed: 3.2, turnRate: 12,
  shape: { centre: 5.8, half: 7.1, glsl: `
void part(vec3 p){
  /* two legs that never touch down, meeting overhead in cut blocks */
  float ax=abs(p.x); vec2 u=vec2(ax,p.y-6.6); bool up=u.y>0.; float a=up?atan(u.x,u.y):1.5708; float k=mod(a,.3142)-.1571; float r=up?length(u):ax; vec2 e=vec2(sin(k),cos(k))*r; float taper=up?1.:mix(.16,1.,clamp((p.y-.7)/5.2,0.,1.)); float o=max(abs(r-4.35)-.78*taper,abs(p.z)-1.05*taper); o=max(o,.7-p.y); o=max(o,(abs(r-4.35)+abs(p.z)-1.45*taper)*.7071); if(up) o=max(o,abs(e.x)-e.y*.1584+.03); else o=max(o,.03-abs(p.y-4.0)); U(o*.8,(up&&abs(a-.785)<.157)?5.:1.,p);
  U(max(abs(r-4.35)-.55*taper,max(abs(p.z)-.85*taper,1.0-p.y))*.8,3.,p);
  /* the keystone is a reliquary with a gun in it */
  vec3 q=p-vec3(0,11.0,.1); U(slab(q,vec3(.95,1.25,1.35),.25),1.,q); reliquary(q-vec3(0,.1,1.36),vec3(.55,.78,.16)); U(cyz(q-vec3(0,-1.35,.6),.40,1.3),3.,q); U(cyz(q-vec3(0,-1.35,1.95),.28,.06),4.,q);
  /* light runs down the inside of both legs */
  U(max(abs(ax-3.58)-.06,max(abs(p.z)-.10,abs(p.y-5.4)-1.6)),4.,p);
  head(vec3(ax-4.35,p.y-5.2,p.z-1.2),1.25); U(slab(vec3(ax-4.35,p.y-6.7,p.z-1.08),vec3(.5,.62,.12),.05),2.,p);
}` },
  vanes: [{ at: [-2.6, 9.6, 0], len: 4.0, wide: 0.55, turn: -1 }, { at: [-0.95, 9.9, 0], len: 5.6, wide: 0.55, turn: -0.5 }, { at: [0.95, 9.9, 0], len: 5.6, wide: 0.55, turn: 0.5 }, { at: [2.6, 9.6, 0], len: 4.0, wide: 0.55, turn: 1 }], vaneView: { centre: 7.4, half: 4.2 },
  mounts: { guns: [{ at: [0, 9.65, 2.3] }], energy: [{ at: [-4.35, 5.2, 3.15] }, { at: [4.35, 5.2, 3.15] }], penetrating: [{ at: [-4.35, 5.2, 3.15] }, { at: [4.35, 5.2, 3.15] }], lamps: [{ at: [-3.2, 5.4, 0.3], colour: [1.0, 2.0, 2.3], reach: 7, halo: 1.6 }, { at: [3.2, 5.4, 0.3], colour: [1.0, 2.0, 2.3], reach: 7, halo: 1.6 }] },
  body: { centre: 6.4, radius: [6.0, 7.2, 6.0] },
});

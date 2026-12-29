// The Anvilhead: a tall mast under a huge anvil slab, horn forward, heel behind.
import { floater } from '../kits/floater.js';

export const anvilhead = floater({
  id: 'anvilhead', speed: 3.4, turnRate: 14, mark: [0, -2.6, 1.5],
  shape: { centre: 8.8, half: 6.1, glsl: `
void part(vec3 p){
  /* the anvil */
  vec3 q=p-vec3(0,10.4,-.3); float ax=abs(q.x), top=.95; float w=mix(3.9,.35,smoothstep(.6,5.2,q.z)); float o=max(max(ax-w,-q.z-3.9),q.z-5.0)*.72; float und=-q.y-top*mix(1.15,.25,smoothstep(1.2,4.8,q.z))+.55*smoothstep(1.6,3.8,ax); float s=max(o,max(q.y-top,und*.85)); s=max(s,(o+q.y-top+.22)*.7071); s=max(s,(o+und+.3)*.62);
  U(s,(q.z<-2.95&&q.z>-3.4)?5.:1.,q); U(max(max(ax-2.9,abs(q.z+.7)-.92),abs(q.y-top)-.04),2.,q); U(max(max(abs(ax-1.45)-.05,abs(q.z+.7)-1.0),abs(q.y-top)-.07),1.,q);
  U(slab(q-vec3(0,-.95,-.4),vec3(1.9,.35,1.7),.2),3.,q);
  /* the mast, with the lit seam the whole way down */
  U(blade(p-vec3(0,9.6,-.2),.85,1.25,8.7),1.,p); U(blade(p-vec3(0,8.9,.35),.42,1.0,6.6),2.,p); U(caps(p,vec3(0,4.2,.95),vec3(0,8.5,1.28),.075),4.,p);
  /* shoulders with niches in them */
  U(slab(p-vec3(0,7.1,-.1),vec3(2.1,.28,.42),.1),3.,p); vec3 a=vec3(abs(p.x)-2.15,p.y-6.95,p.z-.1); U(slab(a,vec3(.55,.95,.72),.16),1.,p); reliquary(a-vec3(0,.05,.74),vec3(.34,.62,.12)); head(a-vec3(0,-1.15,.55),1.15);
  /* the mouth under the horn */
  U(cyz(q-vec3(0,-.55,2.6),.42,1.1),3.,q); U(cyz(q-vec3(0,-.55,3.72),.30,.06),4.,q);
}` },
  vanes: [{ at: [-3.1, 9.6, -2.6], len: 5.6, wide: 0.72, turn: -1 }, { at: [-1.1, 9.5, -3.2], len: 6.8, wide: 0.72, turn: -0.35 }, { at: [1.1, 9.5, -3.2], len: 6.8, wide: 0.72, turn: 0.35 }, { at: [3.1, 9.6, -2.6], len: 5.6, wide: 0.72, turn: 1 }], vaneView: { centre: 5.7, half: 7.3 },
  mounts: { guns: [{ at: [0, 9.85, 3.6] }], energy: [{ at: [-2.15, 5.45, 1.85] }, { at: [2.15, 5.45, 1.85] }], penetrating: [{ at: [-2.15, 5.45, 1.85] }, { at: [2.15, 5.45, 1.85] }], lamps: [{ at: [0, 6.6, 1.8], colour: [1.5, 2.9, 3.3], reach: 10, halo: 2.8 }] },
  body: { centre: 6.4, radius: [6.0, 7.0, 6.0] },
});

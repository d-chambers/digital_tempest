// The Gnash: a low wedge behind one enormous jaw that shuts sideways.
import { beast, pairs, ring } from '../kits/beast.js';

export const gnash = beast({
  id: 'gnash', speed: 5, turnRate: 28, cycles: 4, step: 0.6,
  slabs: [
    { at: [0.1, 2.75, -1.5], n: [0, 0.95, 0.3], size: 1.15, thick: 0.26, off: 0.08 }, { at: [-0.95, 2.3, -0.2], n: [-0.3, 0.9, 0.32], size: 1.0, thick: 0.22, off: 0.05 }, { at: [0.95, 2.25, -0.1], n: [0.32, 0.9, 0.32], size: 1.0, thick: 0.2, off: 0.04 },
    { at: [0, 2.0, 0.95], n: [0, 0.92, 0.4], size: 1.1, thick: 0.2, off: 0.03 }, { at: [-1.5, 1.85, 0.9], n: [-0.55, 0.75, 0.35], size: 0.85, thick: 0.2, off: 0.03 }, { at: [1.5, 1.85, 0.8], n: [0.55, 0.75, 0.35], size: 0.85, thick: 0.18, off: 0.03 }, { at: [0, 2.85, -0.5], n: [0, 0.97, 0.2], size: 1.05, thick: 0.22, off: 0.05 }, { at: [-0.7, 3.0, -2.7], n: [-0.2, 0.9, -0.35], size: 1.05, thick: 0.32, off: 0.2 }, { at: [0.8, 2.9, -2.8], n: [0.25, 0.85, -0.42], size: 0.95, thick: 0.25, off: 0.1 },
    ...ring({ y: 1.35, r: [2.35, 2.9], up: 0.4, count: 11, size: 0.86, thick: 0.18, gap: 0.6, z: -1.1 }),
  ],
  flesh: 'float flesh(vec3 q){ float d=egg(q-vec3(0,1.35,-1.4),vec3(2.35,1.55,2.8)); return smin(d,egg(q-vec3(0,1.35,.9),vec3(1.75,.95,1.3)),.6); }',
  legs: pairs({ count: 4, hipX: 1.9, hipY: 1.0, span: 3.6, reach: 3.75, knee: 1.05, wave: 0.25, r: 0.27, z: -1.3 }),
  // Two curved halves, hinged at the cheeks, with teeth on the inside.
  extra: `U(length((q-vec3(0,1.3,1.75))/vec3(1.2,.75,.8))*.7-.7,4.,q);
    for(int i=0;i<2;i++){ float s=i==0?1.:-1.; vec3 m=vec3((q.x-s*1.65)*s,q.y-1.35,q.z-1.1); float an=-.05-.50*uGape; m.xz=mat2(cos(an),sin(an),-sin(an),cos(an))*m.xz; float u=clamp(m.z/4.0,0.,1.); float cx=.62*sin(u*3.1416)-1.25*u*u; float hh=mix(.80,.26,u), ww=mix(.52,.16,u); vec3 e=vec3(m.x-cx,m.y,m.z-2.0); U((max(cb(e,vec3(ww,hh,2.0),.14),(abs(e.x)+abs(e.y)-(ww+hh)*.80)*.72)-.05*n3(q*2.6))*.7,1.,q);
      float c=clamp(round((m.z-.5)/.52),0.,6.), zz=.5+c*.52, uu=zz/4.; float cc=.62*sin(uu*3.1416)-1.25*uu*uu-mix(.52,.16,uu); vec3 t=m-vec3(cc,0,zz); float tl=mix(.85,.4,uu); U(caps(t,vec3(.1,0,0),vec3(-tl,0,.12),.19*(1.-.8*clamp(-t.x/tl,0.,1.)))*.7,3.,q); U(length(m-vec3(0,0,.05))-.72,2.,q); }`,
  always: 'swallowed(q,vec3(1.2,2.6,-2.2),vec3(2.5,4.4,-3.2),.22);',
  sleep: { drop: 0.6, rubble: 3.3 },
  bound: [[0, 2.0, 0.4], [4.9, 2.7, 5.5]], centre: 1.7, half: 6.0,
  mounts: { guns: [{ at: [0, 1.4, 3.4] }] }, body: { centre: 1.8, radius: [4.8, 3.2, 4.8] },
});

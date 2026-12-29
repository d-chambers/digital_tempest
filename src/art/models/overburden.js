// The Overburden: a four-square bastion that rests on a layer of skulls, with a siege gun on each shoulder.
import { walker } from '../kits/walker.js';

export const overburden = walker({
  id: 'overburden', speed: 3.2, turnRate: 18, kick: 0.7,
  legs: { thigh: 2.75, shin: 2.75, hip: 4.95, stride: 1.65, thick: 1.42, foot: 1.36, spread: 2.55, splay: 0.35, hipX: 1.75, pelvis: 1.4, half: 5.8 },
  body: { centre: 6.3, radius: [6, 6.9, 6] },
  mounts: {
    guns: [{ at: [-3.62, 6.05, 3.95], slides: 0.7 }, { at: [3.62, 6.05, 3.95], slides: 0.7 }], energy: [{ at: [3.75, 1.1, 4.0] }], kinetic: [{ at: [-3.75, 1.28, 5.3], slides: 0.7 }], mortar: [{ at: [-3.62, 6.05, 3.95], slides: 0.7 }, { at: [3.62, 6.05, 3.95], slides: 0.7 }],
    lamps: [{ at: [0, 2.2, 3.8], colour: [1.1, 0.5, 0.13], reach: 5 }, { at: [0, 4.6, -2.2], colour: [1.6, 0.42, 0.07], reach: 6, flicker: true }],
    stacks: [{ at: [-1.12, 6.6, -3.0], size: 1.2 }, { at: [1.12, 6.6, -3.0], size: 1.2 }],
  },
  turret: { centre: 3.1, half: 7.0, lift: 1.25, glsl: `
void part(vec3 p){
  /* a slab with a cut-back chin and a heavy brow */
  float d=cb(p-vec3(0,1.75,-.2),vec3(2.65,1.75,2.75),.34); d=max(d,dot(p-vec3(0,.9,2.3),vec3(0,-.7,.71))); U(d,1.,p);
  U(cb(p-vec3(0,3.0,2.35),vec3(2.3,.42,.55),.14),9.,p); U(cb(p-vec3(0,2.05,2.6),vec3(1.5,.26,.12),.05),4.,p);
  for(int i=0;i<4;i++) U(cb(p-vec3(-1.05+.7*float(i),2.05,2.72),vec3(.08,.34,.10),.03),2.,p);
  U(cb(p-vec3(0,.05,0),vec3(1.8,.35,1.9),.12),2.,p);
  /* side slabs in the owner's colour */
  vec3 a=vec3(abs(p.x),p.yz); U(cb(a-vec3(2.85,1.9,-.4),vec3(.24,1.25,1.9),.12),3.,p); U(cb(a-vec3(3.02,1.9,-.4),vec3(.16,.22,2.0),.05),9.,p);
  /* two siege guns on the shoulders, tipped up */
  U(cb(a-vec3(3.1,3.75,-.7),vec3(1.05,.55,1.35),.2),1.,a);
  vec3 m=a-vec3(3.3,4.0,-.6); m=rx(m,.40); m.z+=uRecoil; U(cyz(m-vec3(0,0,.4),.98,1.7),9.,m); U(cyz(m-vec3(0,0,2.8),.74,1.1),2.,m); U(max(cyz(m-vec3(0,0,3.9),.96,.35),.62-length(m.xy)),7.,m); U(cyz(m-vec3(0,0,3.75),.64,.1),5.,m); U(max(abs(length(m.xy)-.86)-.2,abs(abs(m.z-.4)-1.0)-.12),7.,m);
  /* arms: autocannon on one side, laser on the other */
  U(cyx(a-vec3(3.1,1.1,.6),.7,.6),2.,p); vec3 q=p-vec3(-3.75,1.1,.5); U(cb(q,vec3(.55,.62,1.35),.15),1.,q); gun(q+vec3(0,0,uRecoil-1.2),.27,3.6);
  q=p-vec3(3.75,1.1,.5); U(cb(q,vec3(.55,.62,1.35),.15),1.,q); lens(q-vec3(0,0,1.2),.46,2.2);
  /* engine house with chimneys and a grate */
  U(cb(p-vec3(0,3.75,-1.6),vec3(1.75,.55,1.35),.18),9.,p); vec3 v=p-vec3(0,4.32,-1.45); float fz=v.z-.3*clamp(round(v.z/.3),-3.,3.); U(bx(v,vec3(1.2,.03,1.0)),5.,v); U(bx(vec3(v.x,v.y-.06,fz),vec3(1.25,.10,.05)),2.,v);
  for(int i=0;i<2;i++){ float s=i==0?1.:-1.; chimney(p-vec3(s*1.1,3.4,-2.9),.38,2.6); }
  /* the crew's additions */
  votive(p-vec3(1.9,3.75,2.0),.5); votive(p-vec3(1.15,3.72,2.25),.38); votive(p-vec3(-2.0,3.72,1.95),.42);
  rags(p-vec3(0,.95,2.62),1.8,1.9); U(cb(p-vec3(-1.95,1.6,2.6),vec3(.30,.38,.05),.03),12.,p);
}` },
});

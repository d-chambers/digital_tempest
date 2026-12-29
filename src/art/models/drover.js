// The Drover: Caldian's main machine, which began life hauling ore and still has a load of it on fire. The skull of
// an ox in front, an autocannon on one side and a cutting laser on the other.
import { walker } from '../kits/walker.js';

export const drover = walker({
  id: 'drover',
  legs: { thigh: 2.95, shin: 3.05, hip: 5.35, stride: 1.65, half: 5.2 },
  body: { centre: 5.6, radius: [5.1, 5.9, 5.1] },
  mounts: {
    guns: [{ at: [2.9, 1.25, 3.25] }], kinetic: [{ at: [-2.95, 1.3, 5.95], slides: 0.75 }],
    lamps: [{ at: [0.72, 2.7, 1.7], colour: [0.8, 0.4, 0.11], reach: 4 }, { at: [0, 3.4, -1.6], colour: [1.2, 0.32, 0.06], reach: 5, flicker: true }],
    stacks: [{ at: [-0.95, 4.75, -2.95] }, { at: [0.95, 4.75, -2.95] }],
  },
  turret: { centre: 2.0, half: 7.1, glsl: `
void part(vec3 p){
  /* hull: a wide chamfered block that narrows to a raked prow */
  float d=cb(p-vec3(0,1.1,-.35),vec3(1.8,.95,2.1),.32);
  U(d,1.,p);
  float w=cb(p-vec3(0,.95,2.1),vec3(1.62,.82,1.5),.2);
  w=max(w,dot(p-vec3(0,1.75,1.75),vec3(0,.86,.51)));
  w=max(w,dot(p-vec3(0,.2,2.7),vec3(0,-.8,.6)));
  w=max(w,dot(vec3(abs(p.x),p.y,p.z)-vec3(1.6,0,2.0),vec3(.86,0,.51)));
  U(w,1.,p);
  U(cb(p-vec3(0,.95,3.05),vec3(.5,.32,.55),.12),9.,p);
  U(cb(p-vec3(0,.05,0),vec3(1.2,.25,1.5),.1),2.,p);
  /* cockpit, off centre */
  vec3 c=p-vec3(.78,2.05,1.15);
  float cd=cb(c,vec3(.66,.5,1.0),.24); cd=max(cd,dot(c-vec3(0,.42,.35),vec3(0,.76,.65)));
  U(cd,9.,c);
  float g=cb(c-vec3(0,.03,.03),vec3(.5,.5,1.03),.2); g=max(g,dot(c-vec3(0,.455,.36),vec3(0,.76,.65)));
  g=max(g,-(abs(c.x)-.045)); g=max(g,.1-c.z);
  U(g,4.,c);
  /* deck: hatch, spine and radiators */
  U(cyy(p-vec3(-.8,2.06,.75),.46,.1),2.,p-vec3(-.8,2.06,.75));
  U(cyy(p-vec3(-.8,2.13,.75),.34,.1),1.,p-vec3(-.8,2.13,.75));
  U(cb(p-vec3(0,2.12,-1.1),vec3(.16,.2,1.2),.06),2.,p);
  for(int i=0;i<2;i++){ float s=i==0?1.:-1.; vec3 v=p-vec3(s*.82,2.08,-1.35);
    U(max(cb(v,vec3(.62,.2,.92),.1),-bx(v-vec3(0,.2,0),vec3(.48,.16,.78))),9.,v);
    U(bx(v-vec3(0,.03,0),vec3(.48,.03,.78)),5.,v);
    vec3 fv=v-vec3(0,.12,0); fv.z-=.26*clamp(round(fv.z/.26),-2.,2.);
    U(bx(rx(fv,.5),vec3(.48,.1,.035)),2.,v);
    U(cyy(p-vec3(s*.95,2.0,-2.85),.3,.75),2.,p-vec3(s*.95,2.0,-2.85));
    U(cyy(p-vec3(s*.95,2.74,-2.85),.2,.04),5.,vec3(0));
    U(cyx(p-vec3(s*1.9,1.2,.0),.62,.55),2.,p);
    vec3 a=p-vec3(s*2.45,2.2,-.15); a.xy=mat2(.97,-.24*s,.24*s,.97)*a.xy;
    U(cb(a,vec3(.88,.2,1.25),.12),s>0.?3.:1.,a);
    U(cb(a-vec3(s*.78,-.22,0),vec3(.13,.36,1.1),.08),9.,a);
  }
  U(cb(p-vec3(0,1.15,-2.65),vec3(1.4,.75,.5),.2),2.,p);
  U(cb(p-vec3(0,1.2,-3.12),vec3(.75,.4,.12),.08),9.,p);
  /* autocannon */
  vec3 q=p-vec3(-2.95,1.15,0);
  U(cb(q-vec3(0,0,-.1),vec3(.62,.6,1.35),.16),1.,q);
  U(cb(q-vec3(-.05,.62,-.3),vec3(.3,.14,.75),.06),3.,q);
  U(cyx(q-vec3(0,-.12,-1.6),.82,.5),9.,q-vec3(0,-.12,-1.6)); U(cyx(q-vec3(0,-.12,-1.6),.5,.58),7.,q);
  U(cb(q-vec3(0,0,1.8),vec3(.42,.4,.75),.12),2.,q);
  vec3 b=q+vec3(0,0,uRecoil);
  U(cyz(b-vec3(0,0,3.7),.27,1.7),7.,b);
  U(cyz(b-vec3(0,0,3.0),.38,.5),2.,b); U(cyz(b-vec3(0,0,4.3),.34,.12),2.,b);
  float mb=cb(b-vec3(0,0,5.45),vec3(.54,.38,.5),.13); mb=max(mb,-bx(vec3(b.x,b.y,abs(b.z-5.45)-.2),vec3(1.,.18,.09))); mb=max(mb,-cyz(b-vec3(0,0,6.),.2,.5));
  U(mb,2.,b);
  /* cutting laser */
  q=p-vec3(2.9,1.25,0);
  U(hexz(q-vec3(0,0,.1),.74,1.3),1.,q);
  U(cb(q-vec3(0,.1,-1.55),vec3(.5,.5,.5),.14),9.,q);
  U(cyz(q-vec3(0,0,2.0),.38,1.0),6.,q);
  for(int i=0;i<4;i++) U(cyz(q-vec3(0,0,1.5+.36*float(i)),.6,.1),2.,q);
  U(max(cyz(q-vec3(0,0,3.0),.66,.24),.42-length(q.xy)),7.,q);
  U(cyz(q-vec3(0,0,2.98),.42,.08),6.,q); U(cyz(q-vec3(0,0,3.06),.14,.05),4.,q);
  U(caps(q,vec3(-.1,.6,-1.5),vec3(-.75,.75,-1.7),.11),2.,q);
  /* sensor mast */
  U(caps(p,vec3(-1.3,2.1,-2.0),vec3(-1.3,3.5,-2.1),.07),7.,p);
  U(cb(p-vec3(-1.3,3.3,-1.95),vec3(.34,.2,.12),.05),9.,p);
  U(length(p-vec3(-1.3,3.6,-2.1))-.12,8.,p);
  /* what the crew has added: lamps for the dead, rags, a tag for the debt */
  votive(p-vec3(1.75,3.05,-1.1),.42); votive(p-vec3(-1.85,2.75,1.2),.34);
  rags(p-vec3(0,.35,3.62),.72,1.5); rags(vec3(p.z+.2,p.y-.9,-p.x+3.42),.7,1.3);
  U(cb(p-vec3(-1.0,1.35,3.36),vec3(.24,.30,.04),.03),12.,p);
}
` },
});

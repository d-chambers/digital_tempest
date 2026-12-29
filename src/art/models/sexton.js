// The Sexton: a hunched gravedigger, with coffins on its back, a crane over its shoulder and a spade under its gun.
import { walker } from '../kits/walker.js';

export const sexton = walker({
  id: 'sexton', speed: 4.2, turnRate: 28, kick: 0.5,
  legs: { thigh: 2.35, shin: 2.4, hip: 4.15, stride: 1.1, thick: 0.92, foot: 0.95, spread: 1.95, hipX: 1.3, pelvis: 0.9, half: 4.3 },
  body: { centre: 5.3, radius: [4.8, 5.5, 4.8] },
  mounts: {
    guns: [{ at: [-2.35, 1.0, 3.65], slides: 0.5 }], energy: [{ at: [1.15, 0.25, 3.3] }],
    lamps: [{ at: [0.25, 0.9, 3.2], colour: [0.8, 0.4, 0.11], reach: 4 }, { at: [0.42, 4.5, 2.6], colour: [1.2, 0.55, 0.14], reach: 5, halo: 0.9 }], stacks: [{ at: [-1.12, 4.45, -1.25], size: 0.7 }, { at: [-0.62, 3.95, -1.45], size: 0.5 }],
  },
  turret: { centre: 2.5, half: 5.3, lift: 0.85, glsl: `
void part(vec3 p){
  /* the hunched back: high behind, head low in front */
  float d=cb(p-vec3(0,1.25,.1),vec3(1.75,1.35,2.2),.45); d=max(d,dot(p-vec3(0,2.1,.3),vec3(0,.80,.60))); U(d,1.,p);
  U(cb(p-vec3(.25,.85,2.4),vec3(.95,.62,.65),.2),9.,p); for(int i=0;i<3;i++) U(length(p-vec3(-.25+.5*float(i),.95,3.0))-.20,4.,p);
  /* the crane: post, jib, stay, cable and grab */
  U(cyy(p-vec3(1.2,2.6,-.9),.42,.9),2.,p); U(cb(rx(p-vec3(1.2,4.5,.7),.42),vec3(.24,.28,2.5),.06),3.,p); U(caps(p,vec3(1.2,3.2,-1.2),vec3(1.2,4.9,-2.0),.14),2.,p); U(caps(p,vec3(1.2,4.9,-2.0),vec3(1.2,5.45,2.7),.05),7.,p);
  U(caps(p,vec3(1.2,5.3,2.95),vec3(1.2,3.0,2.95),.045),7.,p); vec3 h=p-vec3(1.2,2.6,2.95); U(cyy(h,.26,.3),2.,h); for(int i=0;i<3;i++){ float a=float(i)*2.094; vec3 o=vec3(sin(a),0,cos(a)); U(caps(h,o*.2-vec3(0,.2,0),o*.62-vec3(0,.65,0),.10),2.,h); U(caps(h,o*.62-vec3(0,.65,0),o*.22-vec3(0,1.15,0),.08),7.,h); }
  votive(p-vec3(1.2,3.75,2.95),.40);
  /* the rack: a frame with a stranger's plate, barrel and lamp glass lashed in it */
  for(int i=0;i<3;i++) U(cb(p-vec3(-1.6+1.4*float(i),1.9,-2.9),vec3(.09,1.35,.09),.02),2.,p); U(cb(p-vec3(-.2,.75,-2.95),vec3(1.75,.10,.62),.03),2.,p); U(cb(p-vec3(-.2,2.2,-2.95),vec3(1.75,.08,.55),.03),2.,p);
  U(caps(p,vec3(-1.9,1.15,-3.05),vec3(1.8,1.35,-3.1),.26),7.,p); vec3 s=rx(p-vec3(-.75,2.85,-3.0),.3); U(cb(s,vec3(.75,.12,.6),.05),9.,s); U(cb(p-vec3(.65,2.65,-3.0),vec3(.42,.36,.42),.08),12.,p); U(cyx(p-vec3(-.2,1.75,-3.1),.36,.3),2.,p);
  chimney(p-vec3(-1.5,2.0,-1.0),.24,2.0);
  /* gun arm and cutter */
  U(cyx(p-vec3(-1.9,.9,.6),.5,.45),2.,p); vec3 q=p-vec3(-2.35,.9,.6); U(cb(q,vec3(.42,.46,.95),.12),1.,q); gun(q+vec3(0,0,uRecoil-.8),.20,2.4); lens(p-vec3(1.0,.35,2.2),.24,1.2);
  rags(p-vec3(-.2,.65,-3.55),1.1,1.4); rags(p-vec3(0,.05,2.3),.9,1.2); U(cb(p-vec3(-1.2,1.0,2.32),vec3(.2,.26,.04),.02),12.,p);
}` },
});

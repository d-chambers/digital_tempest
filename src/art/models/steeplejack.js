// The Steeplejack: a small cab high on tall splayed legs, under a steeple laid on its side, whose spire is one very long barrel.
import { walker } from '../kits/walker.js';

export const steeplejack = walker({
  id: 'steeplejack', speed: 4, turnRate: 22, kick: 1.1,
  legs: { thigh: 3.75, shin: 3.9, hip: 6.9, stride: 1.65, thick: 0.72, foot: 0.95, spread: 1.7, splay: 1.75, hipX: 1.35, pelvis: 0.85, sink: 2.4, half: 6.4 },
  body: { centre: 6.6, radius: [4.6, 6.4, 4.6] },
  mounts: { guns: [{ at: [0, 4.55, 7.85], slides: 1 }], energy: [{ at: [1.32, 0.55, 1.95] }], lamps: [{ at: [0, 1.1, 1.9], colour: [0.8, 0.38, 0.1], reach: 4 }], stacks: [{ at: [-1.25, 3.35, -1.55], size: 0.6 }] },
  turret: { centre: 3.6, half: 8.3, lift: 0.8, glsl: `
void part(vec3 p){
  U(cb(p-vec3(0,.85,0),vec3(1.2,.8,1.4),.25),1.,p); U(cb(p-vec3(0,1.1,1.36),vec3(.78,.17,.1),.04),4.,p); U(cb(p-vec3(0,1.72,-.2),vec3(.85,.14,1.05),.06),9.,p);
  /* one very long barrel, tipped up, braced from above like a mast */
  vec3 q=rx(p-vec3(0,2.35,-.4),.26); q.z+=uRecoil; U(cb(q,vec3(.62,.58,1.5),.14),3.,q); U(cyz(q-vec3(0,0,3.9),.28,4.4),7.,q); U(cyz(q-vec3(0,0,2.0),.44,.8),2.,q); for(int i=0;i<5;i++) U(cyz(q-vec3(0,0,3.3+1.05*float(i)),.40,.09),2.,q); vec3 b=q-vec3(0,0,8.3); U(max(cb(b,vec3(.62,.42,.5),.12),-cyz(b-vec3(0,0,.3),.2,.5)),2.,q);
  U(caps(q,vec3(0,.5,-.6),vec3(0,1.55,.6),.09),2.,q); U(caps(q,vec3(0,1.55,.6),vec3(0,.35,7.2),.045),7.,q); U(caps(q,vec3(0,1.55,.6),vec3(0,.4,-1.3),.045),7.,q);
  U(cb(q-vec3(0,-.05,-1.9),vec3(.78,.66,.55),.14),9.,q);
  lens(p-vec3(1.15,.6,.6),.24,1.2); chimney(p-vec3(-.6,1.2,-1.7),.18,1.5); votive(p-vec3(-1.35,1.0,.6),.40); rags(p-vec3(0,.2,1.4),.9,2.1); rags(q-vec3(0,-.3,6.4),.18,1.5);
}` },
});

// The Courier: a lean runner on long thin legs, with a mail chest, a post horn and one gun arm. It carries letters, and shoots.
import { walker } from '../kits/walker.js';

export const courier = walker({
  id: 'courier', speed: 5.2, turnRate: 34, kick: 0.5,
  legs: { thigh: 2.75, shin: 2.85, hip: 5.0, stride: 1.1, thick: 0.6, foot: 0.72, spread: 1.25, splay: 0.25, hipX: 0.85, pelvis: 0.68, half: 4.2 },
  body: { centre: 4.8, radius: [3.6, 5.0, 3.6] },
  mounts: {
    guns: [{ at: [-1.75, 0.86, 4.05], slides: 0.5 }], energy: [{ at: [0.5, 0.18, 1.95] }],
    lamps: [{ at: [0.2, 1.5, 1.95], colour: [0.7, 0.35, 0.1], reach: 3.5 }], stacks: [{ at: [0.42, 2.6, -1.72], size: 0.55 }, { at: [0.05, 2.25, -1.72], size: 0.4 }],
  },
  turret: { centre: 2.2, half: 4.8, lift: 0.7, glsl: `
void part(vec3 p){
  float d=cb(p-vec3(0,.75,-.05),vec3(1.02,.72,1.25),.24); d=max(d,dot(p-vec3(0,1.1,.85),vec3(0,.62,.78))); U(d,1.,p);
  U(cb(p-vec3(0,.02,0),vec3(.75,.2,.9),.08),2.,p);
  /* a slot of lit glass, off centre */
  U(cb(p-vec3(.32,1.0,.98),vec3(.42,.17,.12),.05),4.,p); U(cb(p-vec3(.32,1.28,.92),vec3(.56,.08,.36),.05),9.,p);
  /* the mail case on its back, in the owner's colour, strapped down */
  U(cb(p-vec3(.05,1.62,-.65),vec3(.88,.42,.72),.12),3.,p); U(cb(p-vec3(.05,1.62,-.65),vec3(.13,.46,.76),.04),9.,p);
  chimney(p-vec3(.5,1.0,-1.45),.17,1.25);
  /* the one arm */
  U(cyx(p-vec3(-1.25,.8,-.1),.42,.35),2.,p); vec3 q=p-vec3(-1.75,.8,-.1); U(cb(q-vec3(0,0,.25),vec3(.36,.38,.95),.1),1.,q); U(cb(q-vec3(0,.42,.1),vec3(.2,.14,.5),.05),9.,q);
  gun(q+vec3(0,0,uRecoil-.9),.17,3.2);
  U(cyz(p-vec3(.55,.35,1.45),.2,.35),7.,p); U(cyz(p-vec3(.55,.35,1.78),.13,.06),6.,p);
  /* aerial, lamp and rags */
  U(caps(p,vec3(-.75,1.4,-.9),vec3(-.95,4.0,-1.5),.045),7.,p); U(length(p-vec3(-.95,4.0,-1.5))-.09,8.,p);
  votive(p-vec3(1.25,.75,.35),.36); rags(p-vec3(0,.1,1.26),.5,1.1);
}` },
});

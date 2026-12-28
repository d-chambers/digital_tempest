// The Dirge: three heads that grew into one body, under a shell of ore and dead machines. They sing together.
import { beast, pairs, ring } from '../kits/beast.js';

export const dirge = beast({
  id: 'dirge', speed: 2.8, turnRate: 13, cycles: 3, step: 0.6, tint: ['.016,.013,.013', '.058,.038,.028', '.21,.14,.080'],
  helpers: `
const vec4 EYES[11]=vec4[](vec4(.62,4.15,4.42,.34),vec4(-.55,4.25,4.40,.28),vec4(1.12,3.95,4.10,.24),vec4(-1.05,4.05,4.12,.30),vec4(.18,4.52,4.22,.20),vec4(-.18,4.66,4.00,.16),vec4(.85,4.48,4.00,.17),vec4(-.80,4.55,3.92,.20),vec4(1.42,3.62,4.02,.16),vec4(-1.42,3.70,4.00,.18),vec4(-1.40,4.10,3.72,.14));
/* One of the lesser heads, looking along +z of its own frame. */
void minor(vec3 q,vec3 at,float yaw,float tilt,float k){ if(length(q-at)-2.6*k>gD) return; vec3 e=q-at; e.xz=rot(yaw)*e.xz; e=rx(e,tilt)/k; float g0=gD; vec3 s=vec3(abs(e.x),e.yz), m=e-vec3(0,-.18,.92); float gm=gM; vec3 gq=gQ; gD=g0/k;
  U(max(egg(e,vec3(1.0,.85,1.15)),-pit(m,.50)),8.,e+at); maw(m,.50,9.); eye(s,vec3(.62,.55,.62),.24); eye(s,vec3(.88,.28,.55),.18); eye(s,vec3(.34,.76,.50),.17); eye(s,vec3(.60,.76,.28),.13); vec3 j=s-vec3(.66,-.25,.75); j.xz=rot(.20+.85*uGape)*j.xz; j.xy=rot(-.45)*j.xy; sickle(j,1.0,1.9,.25,.03,3.,.40); slime(m-vec3(.12,-.42,.1),1.2,.06); slime(m-vec3(-.2,-.38,.1),.7,.05); gD*=k; }`,
  shape: `
  vec3 s=vec3(abs(q.x),q.yz), b=q-vec3(0,4.15,-1.45); float t;
  /* the body: shells down to the ground, and a pale belly dragging under them */
  float d=egg(b,vec3(3.75,3.15,3.95)*(1.+.02*uSwell)); d=smin(d,egg(b-vec3(-.3,1.9,-.4),vec3(2.4,1.9,2.4)),1.2); rings(d,(b.z/3.95*.5+.5)*7.,1.13,b.y+.55,.30,3.,q);
  U(smin(egg(q-vec3(0,3.3,1.9),vec3(2.35,2.0,1.6)),egg(q-vec3(0,2.1,-1.2),vec3(3.0,1.35,3.6)),.6)-.09*sin(q.z*6.+q.y*2.),11.,q);
  /* the great head */
  vec3 h=q-vec3(0,3.05,3.30), m=rx(q-vec3(0,2.55,4.62),.10); d=max(egg(h,vec3(1.85,1.65,1.45)),-pit(m,1.02)); U(d,11.,q); float brow=max(d-.16,(.55+.22*sin(q.x*4.)-h.y)*.8); U(brow*.8,abs(abs(q.x)-.35)<.16?12.:8.,q); maw(m,1.02,13.); gClear=-(length(q-vec3(0,2.6,5.0))-1.5);
  for(int i=0;i<11;i++) eye(q,EYES[i].xyz,EYES[i].w);
  vec3 j=s-vec3(1.35,2.35,3.95); j.xz=rot(.18+.80*uGape)*j.xz; j.xy=rot(-.42)*j.xy; sickle(j,2.05,1.95,.47,.04,4.,.80); U(length(j)-.62,2.,q);
  U(bend(s,vec3(.75,1.55,4.3),vec3(1.0+.3*uGape,.9,5.3),vec3(.35+.3*uGape,.55,5.2),.20,.04,t)-.03*sin(t*24.),16.,q);
  /* the other two */
  U(bend(q,vec3(-1.9,4.2,.9),vec3(-3.3,4.9,1.6),vec3(-3.25,3.9,2.8),.95,.62,t)-.07*sin(t*22.),11.,q); minor(q,vec3(-3.25,3.75,3.05),-.55,.10,.98);
  U(bend(q,vec3(1.5,5.6,.2),vec3(2.4,7.7,.7),vec3(2.45,6.6,2.4),.90,.55,t)-.07*sin(t*22.),11.,q); minor(q,vec3(2.45,6.45,2.65),.30,.25,.90);
  slime(q-vec3(.35,1.75,4.9),1.5,.08); slime(q-vec3(-.45,1.80,4.9),1.1,.07); slime(q-vec3(0.,1.65,4.95),.8,.06); slime(q-vec3(-.75,2.1,4.85),1.7,.05); slime(j-vec3(-.6,-.3,1.7),1.3,.06);
  young(q-vec3(3.15,3.2,.9),vec3(.62),1.); young(q-vec3(3.45,2.6,.1),vec3(.55),2.); young(q-vec3(2.75,2.45,1.35),vec3(.48),3.); young(q-vec3(-3.45,2.7,-.6),vec3(.60),4.); young(q-vec3(-3.55,3.2,-1.5),vec3(.52),5.);
  /* a Caldian cab with its windows out, a leg in the air, barrels, and a pale vane */
  { vec3 w=q-vec3(-1.9,7.35,-1.9); w.xy=mat2(.88,-.47,.47,.88)*w.xy; w=rx(w,-.35); float cab=max(cb(w,vec3(1.15,.8,1.3),.2),-cb(w-vec3(0,.22,1.2),vec3(.86,.28,.5),.05)); cab=max(cab,-cb(w-vec3(1.1,.2,.2),vec3(.4,.26,.5),.05)); cab=max(cab,.55-length(w-vec3(-1.1,.9,1.1))); U(cab+.10*n3(w*1.9)+.03*smoothstep(.06,.0,abs(abs(w.x)-.55)),5.,w); U(bend(w,vec3(-.4,.3,1.0),vec3(-.2,.1,1.9),vec3(.1,-.9,1.7),.05,.03,t),5.,w); }
  U(caps(q,vec3(1.6,6.4,-2.6),vec3(2.7,8.9,-3.1),.34),5.,q); U(caps(q,vec3(2.7,8.9,-3.1),vec3(4.1,7.8,-2.9),.28),5.,q); U(cb(q-vec3(4.2,7.5,-2.8),vec3(.5,.24,.75),.1),5.,q);
  swallowed(q,vec3(-.2,6.9,-2.6),vec3(.2,9.7,-3.8),.28); swallowed(q,vec3(-3.0,5.2,-2.6),vec3(-4.9,6.5,-3.6),.25);
  { vec3 v=q-vec3(.55,8.0,-1.0); v.xy=mat2(.94,.34,-.34,.94)*v.xy; U(max(max(abs(v.x)-.09,abs(v.z)-.55*(1.-.3*v.y)),abs(v.y)-1.4)*.8,3.,v); }`,
  slabs: [
    ...ring({ y: 6.35, r: [2.7, 2.8], up: 1.2, count: 8, size: 0.95, thick: 0.34, from: 0.4, gap: 0.5, z: -1.8 }),
    { at: [-0.2, 7.75, -0.9], n: [-0.05, 0.95, 0.28], size: 1.0, thick: 0.4, off: 0.1 }, { at: [0.9, 7.45, -2.0], n: [0.25, 0.95, -0.05], size: 0.95, thick: 0.4, off: 0.1 }, { at: [0, 5.9, 1.35], n: [0, 0.8, 0.6], size: 0.95, thick: 0.3, off: 0.05 }, { at: [-1.1, 6.6, 0.4], n: [-0.3, 0.85, 0.42], size: 0.85, thick: 0.3, off: 0.05 }, { at: [3.3, 5.2, -1.6], n: [0.85, 0.5, 0], size: 0.85, thick: 0.3, off: 0.05 }, { at: [-3.35, 5.1, -0.6], n: [-0.85, 0.5, 0.05], size: 0.8, thick: 0.3, off: 0.05 },
  ],
  legs: pairs({ count: 4, hipX: 2.7, hipY: 2.75, hips: 4.4, span: 8.0, reach: 5.0, knee: 2.9, bow: 0.1, wave: 0.27, r: 0.43, z: -1.1, spike: 0.3 }),
  sleep: { r: 5.0, h: 5.2 },
  bound: [[0, 4.9, 0.2], [5.7, 5.2, 6.4]], centre: 4.0, half: 7.6,
  mounts: { guns: [{ at: [0, 2.6, 5.6] }, { at: [2.75, 6.3, 3.9] }], penetrating: [{ at: [2.75, 6.3, 3.9] }], energy: [{ at: [0, 2.6, 5.6] }], kinetic: [{ at: [-3.8, 3.6, 4.2] }] }, body: { centre: 4.2, radius: [5.6, 5.4, 5.6] },
});

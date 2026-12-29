// The Dirge: a maggot the size of a hill, folded under its own weight. It has reared up on its belly to raise three
// heads that sing together. Gills hang in rows down its back, with dead machines sunk in the fat between them.
import { beast } from '../kits/beast.js';

export const dirge = beast({
  id: 'dirge', speed: 2.8, turnRate: 13, cycles: 5, tint: ['.016,.013,.013', '.058,.038,.028', '.21,.14,.080'], crawl: { wave: 9, lift: 0.6, fade: 0.09 },
  helpers: `
const vec4 EYES[11]=vec4[](vec4(.62,4.15,4.42,.34),vec4(-.55,4.25,4.40,.28),vec4(1.12,3.95,4.10,.24),vec4(-1.05,4.05,4.12,.30),vec4(.18,4.52,4.22,.20),vec4(-.18,4.66,4.00,.16),vec4(.85,4.48,4.00,.17),vec4(-.80,4.55,3.92,.20),vec4(1.42,3.62,4.02,.16),vec4(-1.42,3.70,4.00,.18),vec4(-1.40,4.10,3.72,.14));
/* The middle of the body from the tail (t=0) to under the great head, and how fat it is there. */
const vec3 A=vec3(0,1.75,-3.9), B=vec3(0,1.2,1.5), C=vec3(0,6.2,1.45);
vec3 spine(float t){ return mix(mix(A,B,t),mix(B,C,t),t); }
float girth(float t){ return mix(1.35,3.05,smoothstep(0.,.42,t))*mix(1.,.72,smoothstep(.55,1.,t)); }
/* One of the lesser heads, looking along +z of its own frame. */
void minor(vec3 q,vec3 at,float yaw,float tilt,float k){ if(length(q-at)-2.6*k>gD) return; vec3 e=q-at; e.xz=rot(yaw)*e.xz; e=rx(e,tilt)/k; float g0=gD; vec3 s=vec3(abs(e.x),e.yz), m=e-vec3(0,-.18,.92); gD=g0/k;
  U(max(egg(e,vec3(1.0,.85,1.15)),-pit(m,.50)),8.,e+at); maw(m,.50,9.); eye(s,vec3(.62,.55,.62),.24); eye(s,vec3(.88,.28,.55),.18); eye(s,vec3(.34,.76,.50),.17); eye(s,vec3(.60,.76,.28),.13); vec3 j=s-vec3(.66,-.25,.75); j.xz=rot(.20+.85*uGape)*j.xz; j.xy=rot(-.45)*j.xy; sickle(j,1.0,1.9,.25,.03,3.,.40); slime(m-vec3(.12,-.42,.1),1.2,.06); slime(m-vec3(-.2,-.38,.1),.7,.05); gD*=k; }`,
  shape: `
  vec3 c=still(q); float t, along=bend(c,A,B,C,0.,0.,t), s=t*10., f=fract(s);
  /* rolls of fat with raw creases between them */
  float d=(along-girth(t)*(1.+.03*uSwell)-.42*pow(abs(sin(3.1416*s)),.75)+.10)*.70; U(max(d,-.2-q.y),11.,c);
  /* what each roll carries: a hard plate on top, gills beside it, a hole to breathe through, and a leg that never grew */
  float k=clamp(floor(s),0.,9.), tk=(k+.5)/10., R=girth(tk)+.30; vec3 P=spine(tk), T=normalize(mix(B-A,C-B,tk)), D=vec3(0,T.z,-T.y), e=vec3(abs(c.x),dot(c-P,D),dot(c-P,T));
  float len=length(T*(tk*10.-k)*.1)+.8; U(max(max(d-.13,(abs(f-.5)-.30)*len),max(e.x-1.15-.15*sin(e.z*7.),-e.y))*.75,mod(k,3.)<.5?8.:12.,c);
  if(d<2.2){ vec3 dir=normalize(vec3(.90,.44,0.)), b=e-vec3(.88*R,.42*R,0.); vec3 h=vec3(dot(b,dir),b.z,dot(b,vec3(dir.y,-dir.x,0.))); float an=atan(h.y,h.x), fan=clamp(round(an/.44),-2.,2.), L=(1.95-.22*abs(fan))*smoothstep(-.5,2.,k)*smoothstep(9.,6.,k)*(.75+.35*h11(k+(c.x>0.?3.:7.)));
    h.xy=rot(-fan*.44)*h.xy; if(L>.2) U((bend(h,vec3(.05,0,0),vec3(L*.6,0,-.25),vec3(L,.10,.35),.15,.05,t)-.035*sin(t*24.))*.8,21.,vec3(clamp(h.x/L,0.,1.),h.y,h.z)+vec3(0,k,0));
    U(egg(e-vec3(1.00*R,-.05*R,0.),vec3(.14,.24,.17)),13.,vec3(.5,.3,0.));
    float claw=smoothstep(6.5,8.5,k); vec3 n=e-vec3(.74*R,-.66*R,0.); U(cone(n,vec3(-.15,.1,0),vec3(.42+.25*claw,-.22-.10*claw,.1),.30,.13)-.03*sin(n.x*22.),11.,c); U(cone(n,vec3(.40+.25*claw,-.21-.1*claw,.1),vec3(.66+.45*claw,-.50-.35*claw,.16),.11,.012),13.,vec3(.6,.3,0.)); }
  /* the end of the tail has a face of its own */
  { vec3 v=ride(q,A)-vec3(0,1.95,-5.25); float a=atan(v.y,v.x), ka=round(a/.785)*.785, l=length(v.xy); vec3 w=vec3(l*cos(a-ka),l*sin(a-ka),v.z); U(cone(w,vec3(1.0,0,.25),vec3(1.55,0,-.45),.24,.05),11.,c); vec3 x=vec3(abs(v.x)-.46,v.y,v.z); U(egg(x,vec3(.36,.36,.20))+.05*step(.5,fract(x.y*5.5)),13.,vec3(.5,.3,0.)); }
  /* the great head */
  vec3 lead=ride(q,vec3(0,5.5,1.6)), u=lead-vec3(0,2.75,-.05), h=u-vec3(0,3.05,3.30), m=rx(u-vec3(0,2.55,4.62),.10); d=max(smin(egg(h,vec3(1.85,1.65,1.45)),egg(h-vec3(0,-.3,-1.4),vec3(1.9,1.8,1.2)),.4),-pit(m,1.02)); U(d,11.,u); float brow=max(max(d-.16,(.55+.22*sin(u.x*4.)-h.y)*.8),-1.1-h.z); U(brow*.8,abs(abs(u.x)-.35)<.16?12.:8.,u); maw(m,1.02,13.); gClear=-(length(u-vec3(0,2.6,5.0))-1.5);
  for(int i=0;i<11;i++) eye(u,EYES[i].xyz,EYES[i].w);
  vec3 j=vec3(abs(u.x),u.yz)-vec3(1.35,2.35,3.95); j.xz=rot(.18+.80*uGape)*j.xz; j.xy=rot(-.42)*j.xy; sickle(j,2.05,1.95,.47,.04,4.,.80); U(length(j)-.62,2.,u);
  U(bend(vec3(abs(u.x),u.yz),vec3(.75,1.55,4.3),vec3(1.0+.3*uGape,.9,5.3),vec3(.35+.3*uGape,.55,5.2),.20,.04,t)-.03*sin(t*24.),16.,u);
  /* the other two */
  U(bend(lead,vec3(-1.6,4.2,1.2),vec3(-3.3,5.0,1.8),vec3(-3.15,3.85,3.0),.95,.62,t)-.09*abs(sin(t*14.)),11.,lead); minor(lead,vec3(-3.15,3.70,3.25),-.55,.10,.98);
  U(bend(lead,vec3(1.0,7.0,.6),vec3(2.2,9.0,.6),vec3(2.35,7.9,2.2),.90,.55,t)-.09*abs(sin(t*14.)),11.,lead); minor(lead,vec3(2.35,7.75,2.45),.30,.25,.90);
  slime(u-vec3(.35,1.75,4.9),1.9,.08); slime(u-vec3(-.45,1.80,4.9),1.3,.07); slime(u-vec3(0.,1.65,4.95),.8,.06); slime(u-vec3(-.75,2.1,4.85),2.4,.055); slime(j-vec3(-.6,-.3,1.7),1.5,.06);
  vec3 r=ride(q,vec3(0,4.,-1.9)); young(r-vec3(2.75,1.7,-1.15),vec3(.50),1.); young(r-vec3(2.55,1.15,-1.85),vec3(.42),2.); young(r-vec3(-2.80,1.5,-.95),vec3(.52),3.); young(r-vec3(-2.62,2.2,-1.55),vec3(.42),4.);
  smear(q,(length(vec2(q.x/3.1,(q.z+.75)/4.3))-1.)*3.4);
  /* a Caldian cab with its windows out, a leg in the air, barrels, and a pale vane */
  { vec3 w=r-vec3(-1.05,5.05,-1.95); w.xy=mat2(.88,-.47,.47,.88)*w.xy; w=rx(w,-.45); float cab=max(cb(w,vec3(1.05,.8,1.2),.2),-cb(w-vec3(0,.22,1.1),vec3(.80,.28,.5),.05)); cab=max(cab,-cb(w-vec3(1.0,.2,.2),vec3(.4,.26,.5),.05)); cab=max(cab,.55-length(w-vec3(-1.0,.9,1.0))); U(cab+.10*n3(w*1.9)+.03*smoothstep(.06,.0,abs(abs(w.x)-.55)),5.,w); U(bend(w,vec3(-.4,.3,.9),vec3(-.2,.1,1.8),vec3(.1,-.9,1.6),.05,.03,t),5.,w); }
  U(caps(r,vec3(1.2,4.2,-2.0),vec3(2.2,7.2,-2.9),.34),5.,r); U(caps(r,vec3(2.2,7.2,-2.9),vec3(3.7,6.2,-2.9),.28),5.,r); U(cb(r-vec3(3.8,5.9,-2.8),vec3(.5,.24,.75),.1),5.,r);
  swallowed(r,vec3(-.1,3.8,-2.9),vec3(-.4,6.9,-4.3),.28); swallowed(r,vec3(-2.0,2.8,-2.0),vec3(-4.4,4.4,-3.2),.25);
  { vec3 v=r-vec3(.55,6.3,-1.1); v.xy=mat2(.94,.34,-.34,.94)*v.xy; U(max(max(abs(v.x)-.09,abs(v.z)-.55*(1.-.3*v.y)),abs(v.y)-1.4)*.8,3.,v); }`,
  slabs: [{ at: [0.35, 5.75, -0.55], n: [0.1, 0.9, -0.42], size: 0.95, thick: 0.36, off: 0.08 }, { at: [0.75, 4.75, -1.9], n: [0.25, 0.86, -0.45], size: 0.85, thick: 0.34, off: 0.06 }, { at: [-0.6, 7.6, 0.2], n: [-0.25, 0.65, -0.7], size: 0.85, thick: 0.32, off: 0.05 }, { at: [0.5, 6.7, -0.4], n: [0.2, 0.6, -0.75], size: 0.8, thick: 0.32, off: 0.05 }, { at: [0, 3.3, -3.6], n: [0, 0.85, -0.52], size: 0.75, thick: 0.3, off: 0.05 }],
  sleep: { r: 5.0, h: 5.2 },
  bound: [[0, 4.8, 0.2], [4.9, 5.1, 6.4]], centre: 3.9, half: 7.4,
  mounts: { guns: [{ at: [0, 5.4, 5.4] }, { at: [2.65, 7.6, 3.7] }], penetrating: [{ at: [2.65, 7.6, 3.7] }], energy: [{ at: [0, 5.4, 5.4] }], kinetic: [{ at: [-3.7, 3.5, 4.4] }] }, body: { centre: 4.3, radius: [5.2, 5.2, 5.6] },
});

// The Hum: a blowfly too fat to fly. Its torn wings still buzz. The others gather round and feed from it.
import { beast, pairs } from '../kits/beast.js';

export const hum = beast({
  id: 'hum', speed: 4.2, turnRate: 28, cycles: 6, step: 0.35, tint: ['.014,.016,.020', '.040,.052,.052', '.17,.13,.055'],
  helpers: `
/* A wing from its root along \`to\`: a thin, bent, torn sheet. */
void wing(vec3 p,vec3 to,vec3 up,float len,float wide,float seed){ to=normalize(to); vec3 n=normalize(cross(to,up)), c=cross(n,to); float u=dot(p,to)/len, v=dot(p,c), h=dot(p,n); if(length(p-to*len*.5)>len*.8+gD) return; h+=.35*sin(clamp(u,0.,1.)*2.6)-.10*v+.05*sin(v*5.+u*6.);
  float x=clamp(u,0.,1.), edge=wide*sqrt(x)*(1.15-.55*x*x*x), torn=.75*smoothstep(.45,.75,n2(vec2(u*7.+seed,seed)))*smoothstep(.15,.5,x); float d=max(max(v-edge*.45,-v-edge+torn),(u-1.+.06*sin(v*9.+seed))*len); d=max(d,.30-length(vec2((u-.62)*len,v+.45+.1*seed))-.12*sin(v*14.)); d=max(d,.20-length(vec2((u-.36)*len,v+.35)));
  U(max(d,abs(h)-.035)*.7,10.,vec3(u*len*.95+.5*u*u*len,v*2.6,seed)); U(cone(p,vec3(0),to*len*.94+c*edge*.28-n*.10,.11,.03)*.8,16.,p); }`,
  shape: `
  vec3 s=vec3(abs(q.x),q.yz), b=rx(q-vec3(0,3.05,-1.65),-.10); float side=q.x>0.?0.:1.7, t, buzz=.16*sin(uPhase*25.1+1.);
  /* the sac */
  vec3 r=vec3(2.2,2.05,2.75)*(1.+.05*uSwell); float d=egg(b,r), k=(b.z/2.75*.5+.5)*6., f=fract(k); d+=.10*smoothstep(.16,.0,min(f,1.-f)); d=smin(d,length(b-vec3(1.55,.75,.4))-.95,.5); d=smin(d,length(b-vec3(-1.3,-.6,1.0))-1.15,.5); U(d,14.,q);
  U(max(max(d-.10,(abs(f-.55)-.24)*.9),1.05+.25*sin(floor(k)*2.+q.x)-b.y)*.8,mod(floor(k),2.)<.5?12.:8.,q); bristles(b,r,.55,22.,9.);
  /* a hunched back, wings, and a head that is mostly eyes */
  vec3 th=q-vec3(0,3.75,1.35); U(egg(th,vec3(1.35,1.2,1.25)),abs(abs(th.x)-.42)<.17&&th.y>0.?12.:8.,q); bristles(th,vec3(1.35,1.2,1.25),.62,16.,7.);
  wing(s-vec3(.75,4.6,1.0),vec3(.80,.72+buzz,-.62),vec3(-.3,.5,1.),4.7,1.75,side); wing(s-vec3(.85,4.25,.5),vec3(1.,.28-buzz,-.55),vec3(-.2,.5,1.),3.3,1.25,side+3.1);
  U(egg(q-vec3(0,3.15,2.85),vec3(.80,.80,.62)),8.,q); U(egg(s-vec3(.62,3.40,2.98),vec3(.58,.72,.60)),17.,s-vec3(.62,3.40,2.98)); eye(q,vec3(0,3.98,2.95),.13); eye(s,vec3(.16,3.90,3.08),.10);
  U(bend(q,vec3(0,2.7,3.1),vec3(0,2.1,3.0),vec3(0,1.65,3.75),.27,.20,t)-.04*sin(t*20.),11.,q); U(egg(q-vec3(0,1.50,3.85),vec3(.46+.12*uGape,.22,.36+.1*uGape)),2.,q); U(length(q-vec3(0,1.40,3.95))-.20,4.,q);
  U(bend(s,vec3(.18,3.35,3.4),vec3(.35,3.3,3.9),vec3(.55,2.9,4.0),.09,.03,t),16.,q);
  slime(q-vec3(.12,1.35,3.95),1.1,.06); slime(q-vec3(-.25,1.40,3.85),.7,.045); slime(b-vec3(.2,-1.0,-2.45),1.2,.06);
  young(b-vec3(-1.35,1.45,-.75),vec3(.44),1.); young(b-vec3(-1.75,1.05,-1.25),vec3(.36),2.); young(b-vec3(-1.05,1.45,-1.5),vec3(.38),3.); young(b-vec3(-1.6,1.25,-.15),vec3(.30),4.);`,
  slabs: [{ at: [0.5, 5.05, -1.5], n: [0.2, 0.95, 0.05], size: 0.62, thick: 0.24, off: 0.03 }, { at: [0.95, 4.65, -2.6], n: [0.35, 0.8, -0.35], size: 0.6, thick: 0.24, off: 0.03 }],
  legs: pairs({ count: 4, hipX: 1.15, hipY: 2.35, hips: 2.6, span: 6.6, reach: 3.7, knee: 1.75, wave: 0.27, r: 0.17, z: 0.2, spike: 0.34 }),
  sleep: { r: 3.1, h: 2.9 },
  bound: [[0, 3.9, -0.2], [5.2, 4.2, 4.9]], centre: 3.2, half: 6.0,
  mounts: { guns: [{ at: [0, 1.6, 4.0] }], lamps: [{ at: [0.4, 4.4, 0.6], colour: [0.75, 0.30, 0.09], reach: 5, halo: 1.6 }] }, body: { centre: 3.2, radius: [3.9, 3.8, 4.0] },
});

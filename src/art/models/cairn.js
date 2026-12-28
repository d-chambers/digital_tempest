// The Ore cairn: the Hiveswarm's nest. A heap of spit and ore with eggs packed round its foot and things that
// have not come out yet: feelers and hooked legs reach from its holes.
import { beast, ring } from '../kits/beast.js';
import { building } from '../kits/building.js';

// Holes in the heap: angle round, height, size.
const holes = [[0.95, 3.9, 0.62], [-0.9, 4.7, 0.58], [2.3, 3.2, 0.66], [-2.2, 3.6, 0.6], [3.4, 5.0, 0.55]].map(([a, y, r]) => { const w = 4.6 + (0.9 - 4.6) * (y / 7.4) ** 0.8; return { a, y, r, at: [Math.sin(a) * w, y, Math.cos(a) * w] }; });
const reach = holes.flatMap(({ a, y, at }, i) => [0.28, -0.3].map((d) => ({ hip: [at[0] * 0.86, y, at[2] * 0.86], foot: [Math.sin(a + d) * 5.0, y - 1.7 - 0.5 * (i % 2), Math.cos(a + d) * 5.0], knee: 0.75 + 0.3 * (i % 3), phase: 0, r: 0.16, spike: 0.3, raised: true })));
const eggs = Array.from({ length: 11 }, (_, i) => { const a = i * 0.57 + 0.55, r = 0.55 + 0.35 * ((i * 0.618) % 1); return [Math.sin(a) * (4.55 - 0.3 * r), r * 0.8, Math.cos(a) * (4.4 - 0.3 * r), r]; });
const list = (rows) => `vec4[](${rows.map((v) => `vec4(${v.map((x) => x.toFixed(3)).join(',')})`).join(',')})`;
export const cairn = building(beast({
  id: 'cairn', tint: ['.018,.013,.012', '.070,.040,.026', '.22,.14,.075'],
  helpers: `const vec4 HOLES[${holes.length}]=${list(holes.map(({ at, r }) => [...at, r]))}; const vec4 EGGS[${eggs.length}]=${list(eggs)};`,
  shape: `
  float y=clamp(q.y/7.4,0.,1.), t, d=max((length(q.xz)-mix(4.6,.9,pow(y,.8))-.16*sin(q.y*4.+2.*sin(atan(q.x,q.z)*2.)))*.72,q.y-7.6-.3*sin(atan(q.x,q.z)*4.));
  vec3 m=rx(q-vec3(0,2.5,3.72),.42); d=min(d,length(vec2(length(m.xy)-1.15,m.z))-.42); d=max(d,-pit(m,1.15)); gClear=-(length(m)-1.75);
  float pit_=1e4; for(int i=0;i<${holes.length};i++){ float e=length(q-HOLES[i].xyz)-HOLES[i].w; pit_=min(pit_,e); gClear=max(gClear,-e+.12); } d=max(smin(d,pit_-.20,.4),-pit_);
  d=max(d,-(length(q-vec3(0,8.0,0))-.95)); U(d,11.,q); U(max(abs(pit_-.05)-.05,-d-.4),2.,q); U(length(q-vec3(0,6.75,0))-.72,4.,q); maw(m,1.15,13.);
  float near=1e4; int which=0; for(int i=0;i<${eggs.length};i++){ float e=length(q-EGGS[i].xyz)-EGGS[i].w; if(e<near){ near=e; which=i; } } U(near,6.,(q-EGGS[which].xyz)/EGGS[which].w+10.*float(which+1));
  for(int i=0;i<4;i++){ vec3 h=HOLES[i].xyz, o=normalize(vec3(h.x,0,h.z)), e=q-h; e=vec3(abs(dot(e,vec3(o.z,0,-o.x))),e.y,dot(e,o)); eye(e,vec3(.20,.10,-.02),.15); eye(e,vec3(.10,.30,-.10),.09); if(i<2) U(bend(e,vec3(.12,.2,.0),vec3(.4,1.5,.7),vec3(1.2,1.5,1.8),.07,.03,t)-.02*sin(t*40.),16.,q); }
  for(int i=0;i<7;i++){ float a=float(i)*.898; vec3 o=vec3(sin(a),0,cos(a)); U(bend(q,vec3(0,7.0,0)+o*.7,vec3(0,8.6,0)+o*.8,vec3(0,8.9+.8*h11(float(i)),0)+o*1.5,.13,.02,t),13.,vec3(t,.3,0)); }
  slime(q-vec3(.4,1.75,4.35),1.2,.08); slime(q-vec3(-.5,1.8,4.3),.9,.07); slime(q-vec3(0.,1.65,4.4),.6,.06);
  swallowed(q,vec3(-1.6,5.0,-1.2),vec3(-3.2,7.6,-2.0),.3); swallowed(q,vec3(2.4,3.2,-1.4),vec3(4.6,5.2,-2.2),.26); U(max(cyx(q-vec3(2.6,4.3,1.0),.9,.25),.5-length((q-vec3(2.6,4.3,1.0)).yz)),5.,q);`,
  slabs: [...ring({ y: 1.6, r: [4.1, 4.0], up: 0.6, count: 9, size: 0.95, thick: 0.34, gap: 0.55 }), ...ring({ y: 4.6, r: [2.45, 2.4], up: 0.7, count: 7, size: 0.8, thick: 0.34 }), ...ring({ y: 6.3, r: [1.35, 1.35], up: 0.6, count: 5, size: 0.7, thick: 0.32, from: 0.4 })],
  legs: reach,
  bound: [[0, 4.8, 0], [5.6, 5.1, 5.6]], centre: 3.9, half: 7.3,
  mounts: { guns: [{ at: [0, 8.8, 0] }], energy: [{ at: [0, 2.9, 4.8] }], lamps: [{ at: [0, 2.7, 4.7], colour: [0.9, 0.45, 0.06], reach: 5, halo: 1 }] }, body: { centre: 3.8, radius: [5.6, 5.0, 5.6] },
}), 'beast');

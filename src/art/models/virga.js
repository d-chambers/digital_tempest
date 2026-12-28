// The Virga: Imperion's main machine. A slim mast hanging under a flat broad canopy, with three
// trailing vanes. It never touches the ground and never bobs. White ceramic, black glass, one cold strip.
import { TURNS } from '../sprites.js';

const pose = (swing, trail) => ({ swing, trail });
// The vanes trail when it glides, and swing round to brace before it fires.
const poses = { stand: pose(0, 0.12), glide: pose(0, 0.62), brace1: pose(0.35, 0.1), brace2: pose(0.7, 0.05), brace3: pose(1, 0) };

export const virga = {
  id: 'virga',
  faction: 'imperion',
  speed: 4.6,
  turnRate: 20,
  aims: false,
  poses,
  uniformGlsl: 'uniform float uSwing,uTrail;',
  uniforms(gl, prog, p) {
    gl.uniform1f(prog.u('uSwing'), p.swing);
    gl.uniform1f(prog.u('uTrail'), p.trail);
  },
  *prepare() {
    for (let t = 0; t < TURNS; t++) for (const part of ['canopy', 'mast']) yield [part, t, 'stand'];
    for (let t = 0; t < TURNS; t += 2) yield ['vanes', t, 'stand'];
    for (let d = 0; d < 6; d++) for (const p of ['glide', 'brace1', 'brace2', 'brace3']) yield ['vanes', (TURNS / 12 + d * TURNS / 6) % TURNS, p];
  },
  /** @param state { turn, travelled, brace (0 to 1), glow } */
  assemble({ turn, travelled, brace = 0, glow = 1 }) {
    const t = Math.round(turn) % TURNS, p = brace > 0.1 ? `brace${Math.max(1, Math.round(brace * 3))}` : travelled === null ? 'stand' : 'glide';
    const vt = p === 'stand' ? (Math.round(t / 2) * 2) % TURNS : t;
    return [
      { part: 'mast', turn: t, pose: 'stand', offset: [0, 0, 0], glow },
      { part: 'vanes', turn: vt, pose: p, offset: [0, 7.7, 0] },
      { part: 'canopy', turn: t, pose: 'stand', offset: [0, 8.1, 0], glow },
    ];
  },
  mounts: { guns: [{ at: [-1.02, 4.55, 1.35] }, { at: [1.02, 4.55, 1.35] }], lamps: [{ at: [0, 5.2, 1.3], colour: [1.1, 2.1, 2.4], reach: 8, halo: 2.2 }] },
  body: { centre: 5.0, radius: [5.2, 5.4, 5.2] },
  parts: {
    canopy: { centre: 0, half: 4.9, glsl: `
/* A thin slab: square behind, cut back at the front corners, notched over the mast. */
void part(vec3 p){
  float ax=abs(p.x); vec2 b=vec2(ax-3.9,abs(p.z+.35)-1.85); float o=max(b.x,b.y); o=max(o,(ax-2.55+(p.z-1.5)*1.25)*.62); o=max(o,(ax-3.0-(p.z+2.2)*1.6)*.53);
  o=max(o,(p.z-1.55+ax*.34)*.946); float notch=max(ax-.62,.35-p.z); o=max(o,-notch);
  float th=.17-.05*smoothstep(1.6,3.9,ax); float slab=max(o,abs(p.y)-th); slab=max(slab,(o+abs(p.y)-th+.06)*.7071); U(slab,1.,p);
  /* underside spars and the housing over the mast */
  U(cb(p-vec3(0,.02,-.55),vec3(.62,.34,1.05),.12),1.,p);
  U(cb(p-vec3(0,.36,-.6),vec3(.34,.06,.72),.03),2.,p);
  U(cb(vec3(ax-2.1,p.y+.24,p.z+.4),vec3(1.5,.09,.14),.04),3.,p);
  /* black glass panels let into the top */
  float gl=max(max(abs(ax-2.35)-.95,abs(p.z+.75)-.72),abs(p.y-th+.02)-.035); gl=max(gl,.03-abs(abs(ax-2.35)-.32)); U(gl,2.,p);
}` },
    mast: { centre: 4.6, half: 4.4, glsl: `
void part(vec3 p){
  /* a tall blade that narrows to a point above the ground */
  float w=mix(.10,.62,smoothstep(1.0,4.6,p.y)), d=mix(.16,.86,smoothstep(1.0,4.2,p.y));
  vec3 q=vec3(abs(p.x),p.y-4.6,p.z); float m=max(max(q.x-w,abs(q.z)-d),abs(q.y)-3.45); m=max(m,(q.x+abs(q.z)*.72-w-d*.72+.20)*.8); m*=.8;
  float split=.028-abs(p.y-6.35); float split2=.028-abs(p.y-3.1); m=max(m,max(split,split2)*.8); U(m,1.,p);
  U(max(max(q.x-w*.82,abs(q.z)-d*.86),abs(q.y)-3.3)*.8,3.,p);
  /* black glass face with the one lit strip down it */
  U(max(max(q.x-w*.58,abs(p.z-d*.62)-.40),abs(p.y-5.1)-1.75)*.8,2.,p);
  U(cb(p-vec3(0,5.1,mix(.16,.86,smoothstep(1.0,4.2,p.y))*.62+.43),vec3(.085,1.55,.05),.02)*.8,4.,p);
  /* crossbar and two beam heads */
  U(cb(p-vec3(0,4.55,.1),vec3(1.0,.13,.18),.05),3.,p);
  vec3 a=vec3(abs(p.x)-1.02,p.y-4.55,p.z-.35); U(cb(a,vec3(.20,.24,.80),.08),1.,p); U(cb(a-vec3(0,0,.82),vec3(.13,.16,.09),.03),2.,p);
}` },
    vanes: { centre: -1.6, half: 4.6, glsl: `
void part(vec3 p){
  for(int i=0;i<3;i++){ float k=float(i)-1.; vec3 h=vec3(k*2.75*(1.-.12*uSwing),0.,-1.75-.30*(1.-abs(k)));
    vec3 q=p-h; float yaw=k*uSwing*1.15; q.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*q.xz; q=rx(q,-(.16+uTrail*.62)); float len=abs(k)>.5?1.9:2.45; q.y+=len;
    float u=clamp((q.y+len)/(2.*len),0.,1.); float wd=mix(.16,.52,u); float v=max(max(abs(q.x)-.065,abs(q.z)-wd),abs(q.y)-len); v=max(v,(abs(q.x)+abs(q.z)*.25-wd*.25-.03)*.95); U(v,1.,q);
    U(max(max(abs(q.x)-.075,abs(q.z-.05)-wd*.28),abs(q.y-len*.35)-len*.38),2.,q); U(cyx(p-h,.16,.17),3.,p); }
}` },
  },
  // Materials: 1 ceramic, 2 black glass, 3 graphite, 4 the strip
  surface: `
/* The company's mark, from before it stopped answering: a ring with a bar through it. */
float logo(vec2 u){ float r=length(u); float ring=smoothstep(.03,.0,abs(r-.40)-.07); float bar=smoothstep(.03,.0,max(abs(u.y)-.055,abs(u.x)-.66)); return max(ring,bar); }
void surface(float m,vec3 p,vec3 q,vec3 n,float convex,float broad,float ao,inout vec3 c,inout float gloss,inout float glow){
  float blotch=fbm3(q*1.1+4.), fine=n3(q*8.);
  if(m==1.){ c=vec3(.255,.268,.280)*(.80+.34*blotch); vec3 an=abs(n); vec2 uv=an.y>.6?q.xz:(an.x>an.z?q.zy:q.xy);
    float line=min(abs(fract(uv.x/1.55+.5)-.5)*1.55,abs(fract(uv.y/2.1+.25)-.5)*2.1); c*=mix(.38,1.,smoothstep(.006,.034,line));
    float streak=n2(vec2(uv.x*6.,uv.y*.5)); c*=mix(1.,.72,smoothstep(.6,.95,streak)*.6); c=mix(c,vec3(.11,.12,.13),smoothstep(.62,.85,convex*.6+fine*.45)*.55);
    if(uHalf>4.8&&n.y>.8){ float f=logo((q.xz-vec2(0.,-1.62))*vec2(1.,-1.)*1.05)*smoothstep(.30,.62,fbm3(q*2.6+1.)+.12); c=mix(c,vec3(.20,.085,.035),f*.85); float stripe=smoothstep(.02,.0,abs(abs(q.x)-3.62)-.07); if(stripe>.5){ c=vec3(.62)*(.8+.3*blotch); gTeam=1.; } }
    gloss=.30; }
  else if(m==2.){ c=vec3(.010,.013,.018); gloss=1.; }
  else if(m==3.){ c=vec3(.055,.060,.068)*(.8+.5*blotch); c=mix(c,vec3(.2),smoothstep(.4,.8,convex)*.5); gloss=.6; }
  else { c=vec3(.36,.90,1.); glow=1.; gloss=.9; }
}`,
};

// The kit for Imperion machines: a still body of cracked ceramic that never touches the ground and
// never bobs, and vanes that trail when it glides and swing round to brace before it fires.
import { TURNS } from '../sprites.js';

const g = (x) => Number(x).toFixed(4);
const pose = (swing, trail) => ({ swing, trail });
const poses = { stand: pose(0, 0.12), glide: pose(0, 0.62), brace1: pose(0.5, 0.08), brace2: pose(1, 0) };

const TOOLS = `
/* A box whose edges are cut at 45 degrees, which is how all this ceramic is made. */
float slab(vec3 p,vec3 b,float c){ vec3 a=abs(p)-b; float d=max(a.x,max(a.y,a.z)); return max(d,max(max(a.x+a.y,a.y+a.z),a.x+a.z)*.7071+c*.7071); }
/* A blade that hangs and narrows to a point: half width w, half depth d at the top (y=0), l long. */
float blade(vec3 p,float w,float d,float l){ float u=clamp(-p.y/l,0.,1.), k=1.-u*.86; float a=max(abs(p.x)-w*k,abs(p.z)-d*k); a=max(a,(abs(p.x)+abs(p.z)*.72-(w+d*.72)*k+.16*w)*.8); return max(a,max(p.y,-p.y-l))*.8; }
/* A niche with black glass over it and a sliver of light inside: somebody, or part of them. */
void reliquary(vec3 p,vec3 b){ U(slab(p,b,.05),3.,p); U(slab(p-vec3(0,0,b.z*.35),vec3(b.x*.74,b.y*.84,b.z*.8),.03),2.,p); U(caps(p-vec3(0,0,b.z*1.14),vec3(0,-b.y*.45,0),vec3(0,b.y*.35,0),.045),4.,p); }
/* A beam head along z. */
void head(vec3 p,float s){ p/=s; U(slab(p,vec3(.22,.25,.85),.08)*s,1.,p); U(slab(p-vec3(0,0,.85),vec3(.14,.17,.10),.03)*s,2.,p); U((length(p-vec3(0,0,.95))-.07)*s,4.,p); }
`;

/**
 * @param shape { glsl, centre, half } the body, in world space, standing over its hex
 * @param vanes [{ at, len, wide, turn: which way it swings, -1 to 1 }], drawn as vaneView { centre, half }
 * @param mark [x, z, size]: where the old company mark is on an upward face
 */
export function floater({ id, speed = 4.6, turnRate = 20, shape, vanes, vaneView, mark = [0, 99, 1], mounts, body }) {
  const parts = { body: shape };
  if (vanes) parts.vanes = { ...vaneView, glsl: `
const vec4 VA[${vanes.length}]=vec4[${vanes.length}](${vanes.map((v) => `vec4(${[...v.at, v.len / 2].map(g).join(',')})`).join(',')});
const vec2 VB[${vanes.length}]=vec2[${vanes.length}](${vanes.map((v) => `vec2(${g(v.wide)},${g(v.turn)})`).join(',')});
void part(vec3 p){
  for(int i=0;i<${vanes.length};i++){ float len=VA[i].w, w=VB[i].x, k=VB[i].y; vec3 h=VA[i].xyz; if(length(p-h)-len*2.2>gD) continue;
    vec3 q=p-h; float yaw=k*uSwing*1.15; q.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*q.xz; q=rx(q,-(.16+uTrail*.62)); q.y+=len;
    float u=clamp((q.y+len)/(2.*len),0.,1.); float wd=mix(.3,1.,u)*w; float v=max(max(abs(q.x)-.065,abs(q.z)-wd),abs(q.y)-len); v=max(v,(abs(q.x)+abs(q.z)*.25-wd*.25-.03)*.95); U(v,1.,q);
    U(max(max(abs(q.x)-.075,abs(q.z-.05)-wd*.28),abs(q.y-len*.35)-len*.38),2.,q); U(cyx(p-h,.16,.17),3.,p); }
}` };
  return {
    id, faction: 'imperion', speed, turnRate, aims: false, poses, mounts, body, parts, gait: { vanes: vanes ?? [] },
    uniformGlsl: `uniform float uSwing,uTrail;${TOOLS}`,
    uniforms(gl, prog, p) {
      gl.uniform1f(prog.u('uSwing'), p.swing);
      gl.uniform1f(prog.u('uTrail'), p.trail);
    },
    *prepare() {
      for (let t = 0; t < TURNS; t++) yield ['body', t, 'stand'];
      if (!vanes) return;
      for (let t = 0; t < TURNS; t += 2) yield ['vanes', t, 'stand'];
      for (let d = 0; d < 6; d++) for (const p of ['glide', 'brace1', 'brace2']) yield ['vanes', (TURNS / 12 + d * TURNS / 6) % TURNS, p];
    },
    /** @param state { turn, travelled, brace (0 to 1), glow } */
    assemble({ turn, travelled, brace = 0, glow = 1 }) {
      const t = Math.round(turn) % TURNS, list = [{ part: 'body', turn: t, pose: 'stand', offset: [0, 0, 0], glow }];
      if (!vanes) return list;
      const p = t % 8 !== 4 ? 'stand' : brace > 0.1 ? `brace${Math.max(1, Math.round(brace * 2))}` : travelled === null ? 'stand' : 'glide';
      return [...list, { part: 'vanes', turn: p === 'stand' ? (Math.round(t / 2) * 2) % TURNS : t, pose: p, offset: [0, 0, 0] }];
    },
    // Materials: 1 ceramic, 2 black glass, 3 graphite, 4 light, 5 owner's paint, 6 dark ceramic
    surface: `
/* The company's mark, from before it stopped answering: a ring with a bar through it. */
float logo(vec2 u){ float r=length(u); float ring=smoothstep(.03,.0,abs(r-.40)-.07); float bar=smoothstep(.03,.0,max(abs(u.y)-.055,abs(u.x)-.66)); return max(ring,bar); }
void surface(float m,vec3 p,vec3 q,vec3 n,float convex,float broad,float ao,inout vec3 c,inout float gloss,inout float glow){
  float blotch=fbm3(q*1.1+4.), fine=n3(q*8.);
  if(m==1.||m==5.||m==6.){ c=(m==6.?vec3(.020,.023,.030):m==5.?vec3(.62):vec3(.270,.276,.274))*(.78+.36*blotch); if(m==5.) gTeam=1.; vec3 an=abs(n); vec2 uv=an.y>.6?q.xz:(an.x>an.z?q.zy:q.xy);
    float line=min(abs(fract(uv.x/1.55+.5)-.5)*1.55,abs(fract(uv.y/2.1+.25)-.5)*2.1); c*=mix(.38,1.,smoothstep(.006,.034,line));
    float streak=n2(vec2(uv.x*6.,uv.y*.5)); c*=mix(1.,.62,smoothstep(.55,.95,streak)*.7); c=mix(c,m==6.?vec3(.085,.095,.11):vec3(.11,.12,.13),smoothstep(.62,.85,convex*.6+fine*.45)*.55);
    float f=logo((q.xz-vec2(${g(mark[0])},${g(mark[1])}))*vec2(1.,-1.)/${g(mark[2])})*step(.8,n.y)*smoothstep(.30,.62,fbm3(q*2.6+1.)+.12); c=mix(c,vec3(.20,.085,.035),f*.85);
    /* cracks wander over it, and it is dark inside; here and there a flake has gone */
    float w=fbm3(q*.95+vec3(0,7.,2.)), where=smoothstep(.40,.56,fbm3(q*.42+13.)); float crack=smoothstep(.020,.007,abs(w-.5))*where; float flake=smoothstep(.66,.69,fbm3(q*1.5+31.))*where; float dark=max(crack,flake);
    c=mix(c,vec3(.006,.007,.010),dark); gTeam*=1.-dark; c*=1.-.35*smoothstep(.07,.0,abs(w-.5))*where; gloss=mix(m==6.?.22:.32,.95,flake); glow=crack*smoothstep(.62,.80,n3(q*1.9+5.))*.22*step(m,4.); if(glow>0.) c=mix(c,vec3(.12,.42,.50),glow*2.5); }
  else if(m==2.){ c=vec3(.010,.013,.018); gloss=1.; }
  else if(m==3.){ c=vec3(.050,.054,.062)*(.8+.5*blotch); c=mix(c,vec3(.2),smoothstep(.4,.8,convex)*.5); gloss=.6; }
  else { c=vec3(.36,.90,1.); glow=1.; gloss=.9; }
}`,
  };
}

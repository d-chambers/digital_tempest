// The Retch: the Hiveswarm's main beast. A lopsided dome of ore plates over wet flesh, on many short legs,
// with one upright mouth. Lying dormant it is the same picture as an ore outcrop, on purpose.
import { TURNS } from '../sprites.js';

// Four walk cycles take it exactly one hex.
const WALK = 14, STRIDE = 0.8525, STANCE = 0.62;
const CYCLE = (2 * STRIDE) / STANCE;

// Ore slabs on the dome, laid like roof tiles: each leans back over the one behind.
// [direction x, y, z from the middle, size, thickness, how far it stands off]
const SLABS = [
  [0.5, 0.75, 0.62, 1.05, 0.16, 0.0], [-0.42, 0.72, 0.66, 1.15, 0.18, 0.02], [0.92, 0.42, 0.5, 1.0, 0.14, -0.02], [-0.9, 0.42, 0.55, 1.1, 0.16, 0.0],
  [0.12, 1.0, 0.16, 1.25, 0.2, 0.05], [0.72, 0.75, 0.05, 1.1, 0.16, 0.0], [-0.66, 0.85, 0.1, 1.3, 0.26, 0.12], [1.0, 0.3, -0.05, 1.15, 0.15, -0.02], [-1.0, 0.32, 0.0, 1.2, 0.2, 0.04],
  [-0.3, 1.0, -0.35, 1.45, 0.36, 0.24], [0.5, 0.85, -0.42, 1.15, 0.2, 0.05], [-0.88, 0.6, -0.5, 1.35, 0.32, 0.18], [0.95, 0.38, -0.6, 1.1, 0.18, 0.0],
  [0.95, 0.12, 0.95, 1.1, 0.18, 0.0], [-0.72, 0.1, 1.0, 1.15, 0.2, 0.0], [0.18, 0.5, 1.0, 1.25, 0.18, 0.02], [0.1, -0.1, 1.0, 1.05, 0.16, -0.04],
  [0.05, 0.75, -0.85, 1.25, 0.26, 0.1], [-0.55, 0.45, -0.95, 1.2, 0.24, 0.06], [0.55, 0.42, -0.95, 1.1, 0.2, 0.0], [0.0, 0.18, -1.0, 1.15, 0.2, 0.0],
];
const RADII = [3.0, 2.1, 3.2], MIDDLE = [0, 1.75, -0.15];
const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };

/** Where every slab lies: middle and size, outward direction and thickness, forward direction and a number that varies its outline. */
function slabs({ phase, moving, swell, sleep }) {
  const at = [], out = [], along = [];
  SLABS.forEach(([x, y, z, size, thick, off], i) => {
    const d = unit([x, y, z]), wave = moving * 0.13 * Math.sin(2 * Math.PI * phase + z * 3.4);
    const lift = 1 + (off + wave + swell * 0.07) * 0.32 - sleep * 0.03;
    const n = unit([d[0] / RADII[0], d[1] / RADII[1] + 0.05, d[2] / RADII[2] + 0.115 * (1 - sleep * 0.4)]);
    const f = unit([-n[0] * n[2], -n[1] * n[2], 1 - n[2] * n[2]]);
    at.push(...d.map((v, k) => MIDDLE[k] + v * RADII[k] * lift), size * (0.9 + sleep * 0.2));
    out.push(...n, thick);
    along.push(...f, (i * 0.618) % 1);
  });
  return { at, out, along };
}
const pose = (phase, moving, gape, sleep, swell = 0) => ({ phase, moving, gape, sleep, swell, slabs: slabs({ phase, moving, swell, sleep }) });
const poses = { stand: pose(0, 0, 0.3, 0), dormant: pose(0, 0, 0, 1), gulp: pose(0, 0, 0.05, 0, 1.4), spit: pose(0, 0, 1, 0, -0.8) };
for (let i = 0; i < WALK; i++) poses[`walk${i}`] = pose(i / WALK, 1, 0.3, 0);

export const retch = {
  id: 'retch',
  speed: 5.0,
  turnRate: 34,
  aims: false,
  careful: 0.62,
  poses,
  uniformGlsl: `uniform float uPhase,uMoving,uGape,uSleep,uSwell; uniform vec4 uAt[${SLABS.length}],uOut[${SLABS.length}],uAlong[${SLABS.length}];`,
  uniforms(gl, prog, p) {
    for (const [name, v] of [['uPhase', p.phase], ['uMoving', p.moving], ['uGape', p.gape], ['uSleep', p.sleep], ['uSwell', p.swell]]) gl.uniform1f(prog.u(name), v);
    gl.uniform4fv(prog.u('uAt'), p.slabs.at);
    gl.uniform4fv(prog.u('uOut'), p.slabs.out);
    gl.uniform4fv(prog.u('uAlong'), p.slabs.along);
  },
  *prepare() {
    for (let t = 0; t < TURNS; t += 2) yield ['beast', t, 'stand'];
    for (let d = 0; d < 6; d++) {
      const t = (TURNS / 12 + d * TURNS / 6) % TURNS;
      for (const p of Object.keys(poses)) if (p !== 'stand') yield ['beast', t, p];
    }
  },
  /** @param state { turn, travelled, act: a pose to hold, time } */
  assemble({ turn, travelled, act, time = 0 }) {
    const p = act ?? (travelled === null ? 'stand' : `walk${Math.floor((travelled / CYCLE) * WALK) % WALK}`);
    // It ripples, stops dead, then goes on: the pulse in its seams keeps the beat.
    const beat = Math.max(0, Math.sin(time * 2.4)) ** 3;
    return [{ part: 'beast', turn: p === 'stand' ? (Math.round(turn / 2) * 2) % TURNS : Math.round(turn) % TURNS, pose: p, offset: [0, 0, 0], glow: p === 'dormant' ? 0 : 0.3 + 0.7 * beat }];
  },
  mounts: { mouth: { at: [0.1, 1.9, 3.7] } },
  body: { centre: 2.0, radius: [4.6, 3.6, 4.6] },
  parts: {
    beast: { centre: 1.7, half: 5.0, glsl: `
void part(vec3 p){
  /* most of the picture is empty: step across it cheaply */
  float away=bx(p-vec3(-.2,2.,0),vec3(5.,2.6,4.8)); if(away>.6){ U(away+.1,1.,p); return; }
  float awake=1.-uSleep; vec3 q=p+vec3(.25,uSleep*.95,0);
  vec3 R=vec3(3.0+.10*uSwell,2.1+.16*uSwell,3.2), e=(q-vec3(0,1.75,-.15))/R; float l=length(e);
  float wave=uMoving*sin(6.2832*uPhase+q.z*1.1);
  /* the mouth: an upright slit in the front of the dome, tipped back so it is seen from above */
  vec3 mo=rx(q-vec3(.25,1.85,2.45),.68); float open=.20+.52*uGape, tall=1.40+.2*uGape;
  float hole=(length(vec3(mo.x/open,mo.y/tall,mo.z/1.9))-1.)*open*.75;
  float lip=(length(vec3(mo.x/(open+.36),mo.y/(tall+.30),(mo.z+.12)/.85))-1.)*.45;
  float fl=(l-mix(1.0,.93,uSleep)-.02*wave-.010*sin(q.y*8.+q.z*6.+q.x*5.))*2.1;
  if(awake>.5) fl=max(min(fl,lip),-hole);
  U(fl,2.,q);
  float rough=fl<1.?.05*n3(q*2.4)+.022*n3(q*6.5):0., clear=awake>.5?-(length(vec3(mo.x/(open+.50),mo.y/(tall+.42),mo.z/1.6))-1.)*.5:-9.;
  for(int i=0;i<${SLABS.length};i++){ vec3 d=q-uAt[i].xyz; float r=uAt[i].w; if(length(d)-r*1.6>gD) continue; /* cannot be the nearest */
    vec3 n=uOut[i].xyz, f=uAlong[i].xyz, b=cross(n,f); float s=uAlong[i].w; float u=dot(d,b), v=dot(d,f), h=dot(d,n);
    u+=v*(s-.5)*.7; v*=.92+.3*fract(s*7.3); float k=max(max(abs(u-.12*(s-.5))*(.95+.3*fract(s*3.7)),abs(u*.5+v*.866+.2*(s-.5))),abs(u*.5-v*.866-.16*(fract(s*5.1)-.5)))-r+rough*1.6;
    float t=uOut[i].w; float top=h-t+rough*1.2+.10*max(k+.45,0.); float sl=max(max(top,k*.85),-h-.25); sl=max(sl,(top+k+.16)*.68); sl=max(sl,clear); U(sl*.85,1.,q-uAt[i].xyz*.37); }
  if(awake>.5){
    /* throat, and blunt mineral teeth that mesh across the slit */
    U(max(hole+.07,mo.z+.35),4.,q);
    if(length(mo)<2.6) for(int i=0;i<7;i++){ float s=(i&1)==0?1.:-1.; float y=(float(i)-3.)*.37; float w=open*sqrt(max(0.,1.-y*y/(tall*tall))); vec3 t=mo-vec3(s*(w+.10),y,.42-.10*y*y); U(caps(t,vec3(0),vec3(-s*(.24+.10*uGape),.05,.02),.12*(1.-.6*smoothstep(0.,.3,-s*t.x)))-.03*n3(q*7.),3.,q); }
    /* legs, five a side, stepping in a wave from back to front */
    for(int i=0;i<10;i++){ float s=i<5?1.:-1.; float k=float(i%5); float z=-2.45+1.12*k; float bow=1.-.07*(k-2.)*(k-2.);
      float ph=fract(uPhase+k*.21+(s>0.?.5:0.)); float step2=0.,lift2=0.; if(uMoving>.5){ if(ph<.62) step2=${STRIDE}-${2 * STRIDE}*ph/.62; else { float u=(ph-.62)/.38; step2=-${STRIDE}+${2 * STRIDE}*u*u*(3.-2.*u); lift2=sin(u*3.1416)*.62; } }
      vec3 h=vec3(s*2.3*bow-.2,1.15,z*.86), f=vec3(s*(4.35*bow+.25*h11(k+s))-.2,.10+lift2,z*1.16+step2+.25*h11(k*3.+s)), kn=mix(h,f,.62)+vec3(s*.25,1.15+lift2*.4,.1);
      if(length(p-mix(h,f,.55)-vec3(0,.6,0))-2.2>gD) continue;
      U(caps(p,h,kn,.27),2.,p); vec3 sh=p-mix(h,kn,.62); sh=rx(sh,.2); sh.xy=mat2(.82,.57*s,-.57*s,.82)*sh.xy; U(cb(sh-vec3(0,.16,0),vec3(.62,.17,.33),.13)-.05*n3(p*4.),1.,p);
      U(caps(p,kn,f,.27-.10*clamp((kn.y-p.y)/1.4,0.,1.))-.03*n3(p*5.),1.,p); }
  } else {
    /* rubble settled round the sleeper */
    for(int i=0;i<9;i++){ float an=float(i)*.72+.3; vec3 r=p-vec3(cos(an)*(3.5+.5*h11(float(i))),.05,sin(an)*(3.6+.4*h11(float(i)+4.))); float z=.22+.38*h11(float(i)+9.); r.xz=mat2(cos(an*3.),-sin(an*3.),sin(an*3.),cos(an*3.))*r.xz; U(cb(r,vec3(z,z*.7,z*.85),z*.45)-.03*n3(p*4.),1.,p); }
  }
}` },
  },
  // Materials: 1 ore crust, 2 flesh, 3 tooth, 4 throat
  surface: `
void surface(float m,vec3 p,vec3 q,vec3 n,float convex,float broad,float ao,inout vec3 c,inout float gloss,inout float glow){
  float blotch=fbm3(q*1.1), fine=n3(q*7.);
  if(m==1.){ float band=n2(vec2(q.y*3.2+blotch*3.,q.x*.4)); c=mix(vec3(.040,.034,.036),vec3(.098,.052,.036),smoothstep(.40,.80,blotch*.7+band*.4));
    c=mix(c,vec3(.19,.075,.030),smoothstep(.58,.74,fbm3(q*2.3+5.))*.6); c*=.72+.5*band; float edge=smoothstep(.30,.75,convex*.7+broad*.3+(fine-.5)*.4); c=mix(c,vec3(.34,.275,.225),edge*.75);
    float ore=smoothstep(.80,.84,n3(q*vec3(1.6,9.,1.6)+9.)); c=mix(c,vec3(.30,.24,.10),ore*.45); gloss=mix(.30,.62,ore+edge*.4); }
  else if(m==2.){ float vein=smoothstep(.10,.0,abs(n3(q*3.1)-.5)); c=mix(vec3(.150,.062,.056),vec3(.265,.150,.122),blotch); c*=.8+.4*fine; c=mix(c,vec3(.11,.022,.028),vein*.7); c*=1.35-.5*ao; gloss=.92; glow=smoothstep(.75,.2,ao)*.16*(1.-uSleep); c=mix(c,vec3(.62,.24,.10),glow*3.); if(uSleep>.5){ c=vec3(.032,.027,.026); gloss=.2; } }
  else if(m==3.){ c=mix(vec3(.34,.29,.20),vec3(.12,.08,.05),smoothstep(.3,.8,fine)); gloss=.6; }
  else { c=mix(vec3(.05,.008,.008),vec3(.72,.42,.02),smoothstep(.62-.4*uGape,.95-.35*uGape,n3(q*3.)*.7+uGape*.45)); glow=(.05+.40*uGape)*(.45+.55*fine); gloss=.9; }
  if(n.y>.2){ float dust=smoothstep(.45,.9,n.y)*smoothstep(.42,.62,fbm3(p*.9+3.))*mix(.18,.42,uSleep); c=mix(c,vec3(.085,.056,.045),dust*(m==1.?1.:0.)); }
}`,
};

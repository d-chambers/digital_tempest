// The kit for the Hiveswarm: plates of ore over wet flesh, many legs, upright mouths, and bits of the
// machines it has eaten. Lying dormant, any of them is the same picture as an ore outcrop.
import { TURNS } from '../sprites.js';

const STANCE = 0.62;
const g = (x) => Number(x).toFixed(4), v3 = (v) => `vec3(${v.map(g).join(',')})`;
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const rnd = (n) => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };

/** Plates in a ring: at height y, on radii [x, z], facing out and `up`. `gap` leaves that angle clear round the front. */
export function ring({ y, r, up = 0.6, count, size, thick = 0.2, from = 0, gap = 0, z = 0, x = 0, rough = 1 }) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const k = rnd(i * 3.7 + y * 11 + count), a = ((i + (k - 0.5) * 0.35 * rough) / count) * 2 * Math.PI + from, off = Math.atan2(Math.sin(a), Math.cos(a));
    if (Math.abs(off) < gap) continue;
    list.push({ at: [x + Math.sin(a) * r[0], y + (k - 0.5) * 0.3 * rough, z + Math.cos(a) * r[1]], n: unit([Math.sin(a) / r[0] * 2, up * (0.8 + 0.4 * k), Math.cos(a) / r[1] * 2]), size: size * (0.88 + 0.28 * rnd(i + y * 5)), thick: thick * (0.7 + 0.8 * rnd(i * 7 + y)), off: (rnd(i * 5 + 2 + y) - 0.4) * 0.22 * rough });
  }
  return list;
}
/** Legs in pairs along the body. */
export function pairs({ count, hipX, hipY, span, reach, knee = 1.15, bow = 0.07, wave = 0.21, r = 0.27, z = 0 }) {
  const legs = [];
  for (const s of [1, -1]) for (let k = 0; k < count; k++) {
    const u = count > 1 ? k - (count - 1) / 2 : 0, at = z + (count > 1 ? (u / (count - 1)) * span : 0), b = 1 - bow * u * u;
    legs.push({ hip: [s * hipX * b, hipY, at * 0.8], foot: [s * (reach * b + 0.25 * rnd(k + s)), 0.1, at * 1.12 + 0.25 * rnd(k * 3 + s)], knee, phase: k * wave + (s > 0 ? 0.5 : 0), r });
  }
  return legs;
}

/**
 * @param slabs [{ at, n, size, thick, off }] @param flesh GLSL: `float flesh(vec3 q)`, the body under the plates
 * @param legs [{ hip, foot, knee, phase, r }] @param cycles whole walk cycles to a hex
 * @param mouths [{ at, tilt, yaw, roll, size, tall, teeth }] @param extra GLSL added when awake, always GLSL both ways
 * @param skin material of the body: 2 flesh, 6 thin skin with something in it
 * @param sleep { drop, flat, rubble }: how far it sinks, how much it squats, radius of the stones round it
 */
export function beast({ id, speed = 5, turnRate = 34, slabs, flesh, legs, cycles = 4, mouths = [], skin = 2, extra = '', always = '', helpers = '', sleep = {}, bound, centre, half, mounts, body, walk = 10, step = 0.62 }) {
  const cycle = 11 / cycles, stride = cycle * STANCE / 2, { drop = 0.95, flat = 0, rubble = 3.5 } = sleep;
  function pose(phase, moving, gape, asleep, swell = 0) {
    const at = [], out = [], along = [], hips = [], knees = [], feet = [];
    slabs.forEach((s, i) => {
      const wave = moving * 0.05 * Math.sin(2 * Math.PI * phase + s.at[2] * 1.05), lift = s.off * (1 - asleep * 0.5) + wave + swell * 0.05;
      const p = s.at.map((v, k) => v + s.n[k] * lift);
      p[1] *= 1 - asleep * flat;
      const n = asleep ? unit([s.n[0], s.n[1] + 0.35 * flat, s.n[2]]) : s.n, ref = Math.abs(n[1]) < 0.55 ? [0, 1, 0] : [0, 0, 1], d = n[0] * ref[0] + n[1] * ref[1] + n[2] * ref[2];
      at.push(...p, s.size * (1 + asleep * 0.16));
      out.push(...n, s.thick);
      along.push(...unit(ref.map((v, k) => v - n[k] * d)), (i * 0.618) % 1);
    });
    for (const l of legs) {
      const ph = (((phase + l.phase) % 1) + 1) % 1, f = [...l.foot], up = { y: 0 };
      if (moving) {
        if (ph < STANCE) f[2] += stride - (2 * stride * ph) / STANCE;
        else { const u = (ph - STANCE) / (1 - STANCE); f[2] += -stride + 2 * stride * u * u * (3 - 2 * u); up.y = Math.sin(u * Math.PI) * step; f[1] += up.y; }
      }
      const out2 = unit([f[0] - l.hip[0], 0, f[2] - l.hip[2]]);
      hips.push(...l.hip, l.r);
      knees.push(l.hip[0] + (f[0] - l.hip[0]) * 0.62 + out2[0] * 0.25, l.hip[1] + (f[1] - l.hip[1]) * 0.62 + l.knee + up.y * 0.2, l.hip[2] + (f[2] - l.hip[2]) * 0.62 + out2[2] * 0.25, 0);
      feet.push(...f, 0);
    }
    return { gape, asleep, swell, phase, moving, at, out, along, hips, knees, feet };
  }
  const poses = { stand: pose(0, 0, 0.3, 0), dormant: pose(0, 0, 0, 1), gulp: pose(0, 0, 0.05, 0, 1.4), spit: pose(0, 0, 1, 0, -0.8) };
  for (let i = 0; i < walk; i++) poses[`walk${i}`] = pose(i / walk, 1, 0.3, 0);
  const S = slabs.length, L = legs.length;

  const glsl = `
${helpers}
${flesh}
/* An upright slit with lips, a lit throat, and blunt mineral teeth that mesh across it. */
vec3 toMouth(vec3 q,vec3 at,float tilt,float yaw,float roll,float k){ q-=at; q.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*q.xz; q=rx(q,tilt); q.xy=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*q.xy; return q/k; }
float hole(vec3 m,float open,float tall){ return (length(vec3(m.x/open,m.y/tall,m.z/1.9))-1.)*open*.75; }
float lip(vec3 m,float open,float tall){ return (length(vec3(m.x/(open+.36),m.y/(tall+.30),(m.z+.12)/.85))-1.)*.45; }
void part(vec3 p){
  /* most of the picture is empty: step across it cheaply */
  float away=bx(p-${v3(bound[0])},${v3(bound[1])}); if(away>.6){ U(away+.1,1.,p); return; }
  vec3 q=p+vec3(0,uSleep*${g(drop)},0); bool awake=uSleep<.5;
  vec3 fq=vec3(q.x,q.y/(1.-uSleep*${g(flat)}),q.z);
  float fl=flesh(fq)-.05*(n3(q*1.7)-.5)+uSleep*.16, clear=-9.;
${mouths.map((m, i) => `  vec3 m${i}=toMouth(q,${v3(m.at)},${g(m.tilt ?? 0.68)},${g(m.yaw ?? 0)},${g(m.roll ?? 0)},${g(m.size ?? 1)}); float o${i}=${g(m.shut ?? 0.2)}+.52*uGape, t${i}=${g(m.tall ?? 1.4)}+.2*uGape;
  if(awake){ fl=max(min(fl,lip(m${i},o${i},t${i})*${g(m.size ?? 1)}),-hole(m${i},o${i},t${i})*${g(m.size ?? 1)}); clear=max(clear,-(length(vec3(m${i}.x/(o${i}+.50),m${i}.y/(t${i}+.42),m${i}.z/1.6))-1.)*.5*${g(m.size ?? 1)}); }`).join('\n')}
  U(fl,${g(skin)},q);
  float rough=fl<1.?.05*n3(q*2.4)+.022*n3(q*6.5):0.;
  for(int i=0;i<${S};i++){ vec3 d=q-uAt[i].xyz; float r=uAt[i].w; if(length(d)-r*1.6>gD) continue; /* cannot be the nearest */
    vec3 n=uOut[i].xyz, f=uAlong[i].xyz, b=cross(n,f); float s=uAlong[i].w; float u=dot(d,b), v=dot(d,f), h=dot(d,n);
    u+=v*(s-.5)*.7; v*=.92+.3*fract(s*7.3); float k=max(max(abs(u-.12*(s-.5))*(.95+.3*fract(s*3.7)),abs(u*.5+v*.866+.2*(s-.5))),abs(u*.5-v*.866-.16*(fract(s*5.1)-.5)))-r+rough*1.6;
    float t=uOut[i].w; float top=h-t+rough*1.2+.10*max(k+.45,0.); float sl=max(max(top,k*.85),-h-.25); sl=max(sl,(top+k+.16)*.68); sl=max(sl,clear); U(sl*.85,1.,q-uAt[i].xyz*.37); }
  ${always}
  if(awake){
${mouths.map((m, i) => `    { float K=${g(m.size ?? 1)}; U(max(hole(m${i},o${i},t${i})+.07,m${i}.z+.35)*K,4.,q);
      if(length(m${i})<2.6) for(int i=0;i<${m.teeth ?? 7};i++){ float s=(i&1)==0?1.:-1.; float y=(float(i)-${g(((m.teeth ?? 7) - 1) / 2)})*${g((m.tall ?? 1.4) * 1.86 / (m.teeth ?? 7))}; float w=o${i}*sqrt(max(0.,1.-y*y/(t${i}*t${i}))); vec3 t=m${i}-vec3(s*(w+.10),y,.42-.10*y*y); U((caps(t,vec3(0),vec3(-s*(${g(m.bite ?? 0.24)}+.10*uGape),.05,.02),.12*(1.-.6*smoothstep(0.,.3,-s*t.x)))-.03*n3(q*7.))*K,3.,q); } }`).join('\n')}
    for(int i=0;i<${L};i++){ vec3 h=uHips[i].xyz, k=uKnees[i].xyz, f=uFeet[i].xyz; float r=uHips[i].w; vec3 mid=(h+k+f)/3.; float big=max(length(h-mid),max(length(k-mid),length(f-mid)))+.7*r/.27; if(length(p-mid)-big>gD) continue;
      U(caps(p,h,k,r),2.,p); vec3 a=normalize(k-h), b=normalize(cross(a,vec3(0,0,1))), c=cross(a,b); vec3 e=p-mix(h,k,.62); e=vec3(dot(e,a),abs(dot(e,b)),dot(e,c)); float z=r/.27; U((cb((e-vec3(0,.16*z,0))/z,vec3(.62,.17,.33),.13)-.05*n3(p*4.))*z,1.,p);
      U(caps(p,k,f,r-.10*z*clamp((k.y-p.y)/1.4,0.,1.))-.03*n3(p*5.),1.,p); }
    ${extra}
  } else {
    /* rubble settled round the sleeper */
    for(int i=0;i<9;i++){ float an=float(i)*.72+.3; vec3 r=p-vec3(cos(an)*(${g(rubble)}+.5*h11(float(i))),.05,sin(an)*(${g(rubble)}+.4*h11(float(i)+4.))); float z=(.22+.38*h11(float(i)+9.))*${g(Math.min(1, rubble / 3.5))}; r.xz=mat2(cos(an*3.),-sin(an*3.),sin(an*3.),cos(an*3.))*r.xz; U(cb(r,vec3(z,z*.7,z*.85),z*.45)-.03*n3(p*4.),1.,p); }
  }
}`;

  return {
    id, faction: 'hive', speed, turnRate, aims: false, careful: 0.62, poses, mounts, body,
    uniformGlsl: `uniform float uPhase,uMoving,uGape,uSleep,uSwell; uniform vec4 uAt[${S}],uOut[${S}],uAlong[${S}],uHips[${L}],uKnees[${L}],uFeet[${L}];
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float egg(vec3 p,vec3 r){ float k=length(p/r); return (k-1.)*min(r.x,min(r.y,r.z)); }
/* A length of something eaten: pipe, strut or barrel, half swallowed. */
void swallowed(vec3 p,vec3 a,vec3 b,float r){ float d=caps(p,a,b,r); U(max(d,r*.62-length(cross(p-a,normalize(b-a)))),5.,p-a); }`,
    uniforms(gl, prog, p) {
      for (const [name, v] of [['uPhase', p.phase], ['uMoving', p.moving], ['uGape', p.gape], ['uSleep', p.asleep], ['uSwell', p.swell]]) gl.uniform1f(prog.u(name), v);
      for (const [name, v] of [['uAt', p.at], ['uOut', p.out], ['uAlong', p.along], ['uHips', p.hips], ['uKnees', p.knees], ['uFeet', p.feet]]) gl.uniform4fv(prog.u(name), v);
    },
    *prepare() {
      for (let t = 0; t < TURNS; t += 2) yield ['beast', t, 'stand'];
      for (let d = 0; d < 6; d++) for (const p of Object.keys(poses)) if (p !== 'stand') yield ['beast', (TURNS / 12 + d * TURNS / 6) % TURNS, p];
    },
    /** @param state { turn, travelled, act: a pose to hold, time, glow } */
    assemble({ turn, travelled, act, time = 0, glow = 1 }) {
      const t = (Math.round(turn / 2) * 2) % TURNS, want = act ?? (travelled === null ? 'stand' : `walk${Math.floor((travelled / cycle) * walk) % walk}`), p = t % 8 === 4 ? want : 'stand';
      // It ripples, stops dead, then goes on: the pulse in its seams keeps the beat.
      const beat = Math.max(0, Math.sin(time * 2.4)) ** 3;
      return [{ part: 'beast', turn: t, pose: p, offset: [0, 0, 0], glow: p === 'dormant' ? 0 : (0.3 + 0.7 * beat) * glow }];
    },
    parts: { beast: { centre, half, glsl } },
    surface: SURFACE,
  };
}

// Materials: 1 ore crust, 2 flesh, 3 tooth, 4 throat, 5 swallowed machine, 6 thin skin with something in it
const SURFACE = `
void surface(float m,vec3 p,vec3 q,vec3 n,float convex,float broad,float ao,inout vec3 c,inout float gloss,inout float glow){
  float blotch=fbm3(q*1.1), fine=n3(q*7.);
  if(m==1.){ float band=n2(vec2(q.y*3.2+blotch*3.,q.x*.4)); c=mix(vec3(.036,.031,.034),vec3(.092,.050,.036),smoothstep(.40,.80,blotch*.7+band*.4));
    c=mix(c,vec3(.17,.065,.026),smoothstep(.58,.74,fbm3(q*2.3+5.))*.6); c*=.72+.5*band; float edge=smoothstep(.30,.75,convex*.7+broad*.3+(fine-.5)*.4); c=mix(c,vec3(.33,.270,.225),edge*.75);
    float ore=smoothstep(.74,.79,n3(q*vec3(1.5,7.5,1.5)+9.+blotch))*smoothstep(.42,.52,fbm3(q*.8+17.)); c=mix(c,vec3(.75),ore*.7); gTeam=ore; gloss=mix(.30,.62,ore+edge*.4);
    float weep=smoothstep(.62,.80,n2(vec2(q.x*5.+q.z*3.,q.y*.8)))*(1.-smoothstep(.2,.7,n.y)); c=mix(c,vec3(.050,.012,.012),weep*.6); gloss=mix(gloss,.95,weep*.7); }
  else if(m==2.){ float vein=smoothstep(.10,.0,abs(n3(q*3.1)-.5)); c=mix(vec3(.075,.022,.028),vec3(.165,.060,.058),blotch); c*=.8+.4*fine; c=mix(c,vec3(.095,.017,.024),vein*.7);
    float sore=smoothstep(.60,.72,fbm3(q*1.7+21.)); c=mix(c,vec3(.17,.022,.020),sore*.7); c*=1.35-.5*ao; gloss=.55+.3*fine; c*=mix(1.,.55,smoothstep(.45,.62,fbm3(q*.9+3.))); glow=smoothstep(.75,.2,ao)*.16*(1.-uSleep); c=mix(c,vec3(.62,.20,.08),glow*3.); if(uSleep>.5){ c=vec3(.032,.027,.026); gloss=.2; } }
  else if(m==3.){ c=mix(vec3(.34,.29,.20),vec3(.12,.07,.05),smoothstep(.3,.8,fine)); gloss=.6; }
  else if(m==4.){ c=mix(vec3(.05,.008,.008),vec3(.72,.42,.02),smoothstep(.62-.4*uGape,.95-.35*uGape,n3(q*3.)*.7+uGape*.45)); glow=(.05+.40*uGape)*(.45+.55*fine); gloss=.9; }
  else if(m==5.){ c=mix(vec3(.060,.055,.055),vec3(.105,.045,.024),smoothstep(.40,.62,blotch)); float old=smoothstep(.52,.60,n3(q*2.+3.)); c=mix(c,vec3(.17,.072,.026),old*.6); c*=.7+.6*fine; gloss=.45; }
  else { float shade=smoothstep(.45,.62,fbm3(q*1.3+7.)); float body=smoothstep(.40,.60,fbm3(q*.62+2.)); c=mix(mix(vec3(.23,.080,.052),vec3(.30,.135,.070),fine*.6),vec3(.055,.014,.020),max(shade*.7,body)); float vein=smoothstep(.09,.0,abs(n3(q*2.6+4.)-.5)); c=mix(c,vec3(.10,.015,.02),vein*.7); gloss=.85; glow=.26*(1.-shade)*(1.-body)*(1.-uSleep); if(uSleep>.5){ c=vec3(.04,.032,.03); gloss=.2; } }
  if(n.y>.2&&m==1.){ float dust=smoothstep(.45,.9,n.y)*smoothstep(.42,.62,fbm3(p*.9+3.))*mix(.18,.42,uSleep); c=mix(c,vec3(.085,.056,.045),dust); }
}`;

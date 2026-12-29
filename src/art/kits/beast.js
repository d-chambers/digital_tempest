// The kit for the Hiveswarm: enormous sick insects and slugs. Shells over pale wet skin, legs jointed high above the
// body, jaws, clusters of eyes, eggs, slime, ore grown into the back, and bits of the machines it has eaten.
// Lying dormant, any of them is the same picture as an ore outcrop.
import { TURNS } from '../sprites.js';

const STANCE = 0.62;
const g = (x) => Number(x).toFixed(4), v3 = (v) => `vec3(${v.map(g).join(',')})`;
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const rnd = (n) => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };

/** Plates of ore in a ring: at height y, on radii [x, z], facing out and `up`. `gap` leaves that angle clear round the front. */
export function ring({ y, r, up = 0.6, count, size, thick = 0.2, from = 0, gap = 0, z = 0, x = 0, rough = 1 }) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const k = rnd(i * 3.7 + y * 11 + count), a = ((i + (k - 0.5) * 0.35 * rough) / count) * 2 * Math.PI + from, off = Math.atan2(Math.sin(a), Math.cos(a));
    if (Math.abs(off) < gap) continue;
    list.push({ at: [x + Math.sin(a) * r[0], y + (k - 0.5) * 0.3 * rough, z + Math.cos(a) * r[1]], n: unit([Math.sin(a) / r[0] * 2, up * (0.8 + 0.4 * k), Math.cos(a) / r[1] * 2]), size: size * (0.88 + 0.28 * rnd(i + y * 5)), thick: thick * (0.7 + 0.8 * rnd(i * 7 + y)), off: (rnd(i * 5 + 2 + y) - 0.4) * 0.22 * rough });
  }
  return list;
}
/** Legs in pairs along the body. They leave it over a length of `hips` and stand over a length of `span`; the knees are `knee` above the hips. */
export function pairs({ count, hipX, hipY, hips, span, reach, knee = 1.6, bow = 0.07, wave = 0.21, r = 0.2, z = 0, spike = 0.3 }) {
  const legs = [];
  for (const s of [1, -1]) for (let k = 0; k < count; k++) {
    const u = count > 1 ? k / (count - 1) - 0.5 : 0, b = 1 - bow * (2 * u) ** 2 * 2;
    legs.push({ hip: [s * hipX * b, hipY, z + u * hips], foot: [s * (reach * b + 0.3 * rnd(k + s)), 0.08, z + u * span + 0.35 * (rnd(k * 3 + s) - 0.5)], knee: knee * (0.92 + 0.2 * rnd(k * 5 + s)), phase: k * wave + (s > 0 ? 0.5 : 0), r, spike });
  }
  return legs;
}
/** The heap a dormant beast looks like, `r` wide and `h` tall. */
function outcrop(r, h) {
  const size = Math.min(r * 0.36, 1.3), round = (k) => Math.max(5, Math.round((k * r * 6.2) / (size * 1.7)));
  const at = (y, k, up, from) => ring({ y: h * y, r: [r * k, r * k * 0.98], up, count: round(k), size, thick: size * 0.27, from });
  return [...at(0.22, 0.88, 0.7, 0), ...at(0.60, 0.66, 1.2, 0.4), ...(r > 3.6 ? at(0.84, 0.36, 2, 0.2) : []), { at: [0, h * 0.96, -r * 0.05], n: unit([0.12, 0.97, 0.14]), size: size * 1.06, thick: size * 0.33, off: 0.05 }];
}

/**
 * @param shape GLSL run when awake: calls `U(distance, material, q)` or the helpers in BODY for everything but legs and ore
 * @param slabs ore in its back: [{ at, n, size, thick, off }]
 * @param legs [{ hip, foot, knee, phase, r, spike, raised }]: `raised` feels the air and takes no steps. A slug has none
 * @param tint the shell's colours: deep, middle and the sallow patches
 * @param cycles whole walk cycles to a hex @param sway (z, phase) => how far the body is to one side there
 * @param crawl { wave, lift, fade } for a body that lies on the ground: a wave this long and high runs from tail to head, and fades with height
 * @param sleep { r, h }: the size of the heap it looks like when dormant
 */
export function beast({ id, speed = 5, turnRate = 34, shape, slabs = [], legs = [], cycles = 4, sway = () => 0, crawl = { wave: 1, lift: 0, fade: 9 }, helpers = '', sleep = { r: 3.4, h: 2.6 }, tint = ['.022,.011,.010', '.105,.036,.016', '.27,.135,.048'], bound, centre, half, mounts, body, walk = 10, step = 0.62 }) {
  const cycle = 11 / cycles, stride = cycle * STANCE / 2, heap = outcrop(sleep.r, sleep.h), S = Math.max(slabs.length, heap.length), L = legs.length;
  // Where the wave has moved a point to. The ground holds the body still, then the wave lifts it and lets it reach forward.
  function creep([x, y, z], phase, moving) {
    const k = moving * Math.exp(-Math.max(y, 0) * crawl.fade), ph = (((phase - z / crawl.wave) % 1) + 1) % 1, u = Math.max(0, (ph - STANCE) / (1 - STANCE));
    return [x, y + k * crawl.lift * Math.sin(u * Math.PI), z + k * stride * (u > 0 ? 2 * u * u * (3 - 2 * u) - 1 : 1 - (2 * ph) / STANCE)];
  }
  function pose(phase, moving, gape, asleep, swell = 0) {
    const at = [], out = [], along = [], hips = [], knees = [], feet = [], ore = asleep ? heap : slabs;
    for (let i = 0; i < S; i++) {
      const s = ore[i] ?? { at: [0, -40, 0], n: [0, 1, 0], size: 0.1, thick: 0.1, off: 0 };
      const lift = s.off + moving * 0.05 * Math.sin(2 * Math.PI * phase + s.at[2] * 1.05) + swell * 0.04, n = s.n;
      const ref = Math.abs(n[1]) < 0.55 ? [0, 1, 0] : [0, 0, 1], d = n[0] * ref[0] + n[1] * ref[1] + n[2] * ref[2];
      at.push(...(crawl.lift && !asleep ? creep(s.at, phase, moving) : s.at).map((v, k) => v + n[k] * lift), s.size);
      out.push(...n, s.thick);
      along.push(...unit(ref.map((v, k) => v - n[k] * d)), (i * 0.618) % 1);
    }
    for (const l of legs) {
      const ph = (((phase + l.phase) % 1) + 1) % 1, h = [...l.hip], f = [...l.foot];
      let up = 0;
      h[0] += sway(h[2], phase);
      if (moving && l.raised) { f[0] += 0.3 * Math.sin(ph * 2 * Math.PI); f[1] += 0.35 * Math.cos(ph * 2 * Math.PI); }
      else if (moving && ph < STANCE) f[2] += stride - (2 * stride * ph) / STANCE;
      else if (moving) { const u = (ph - STANCE) / (1 - STANCE); f[2] += -stride + 2 * stride * u * u * (3 - 2 * u); up = Math.sin(u * Math.PI) * step; f[1] += up; }
      hips.push(...h, l.r);
      knees.push(h[0] + (f[0] - h[0]) * 0.44, h[1] + l.knee + up * 0.45, h[2] + (f[2] - h[2]) * 0.44, l.spike ?? 0.3);
      feet.push(...f, l.raised ? 1 : 0);
    }
    return { gape, asleep, swell, phase, moving, at, out, along, hips, knees, feet };
  }
  const poses = { stand: pose(0, 0, 0.3, 0), dormant: pose(0, 0, 0, 1), gulp: pose(0, 0, 0.05, 0, 1.4), spit: pose(0, 0, 1, 0, -0.8) };
  for (let i = 0; i < walk; i++) poses[`walk${i}`] = pose(i / walk, 1, 0.3, 0);

  const glsl = `
/* The same wave: how far it has moved a point that lies still at p, where a point it has moved came from, and a stiff thing that rides on it. */
vec3 creep(vec3 p){ float k=uMoving*exp(-max(p.y,0.)*${g(crawl.fade)}), ph=fract(uPhase-p.z/${g(crawl.wave)}), u=max(0.,(ph-${g(STANCE)})/${g(1 - STANCE)}); return k*vec3(0.,${g(crawl.lift)}*sin(u*3.1416),${g(stride)}*(u>0.?2.*u*u*(3.-2.*u)-1.:1.-2.*ph/${g(STANCE)})); }
vec3 still(vec3 q){ vec3 p=q-creep(q); p=q-creep(p); return q-creep(p); }
vec3 ride(vec3 q,vec3 at){ return q-creep(at); }
${helpers}
void shape(vec3 q){
${shape}
}
void part(vec3 p){
  /* most of the picture is empty: step across it cheaply */
  float away=bx(p-${v3(bound[0])},${v3(bound[1])}); if(away>.6){ U(away+.1,1.,p); return; }
  gClear=-9.;
  if(uSleep>.5){
    U(egg(p,${v3([sleep.r * 0.8, sleep.h * 0.86, sleep.r * 0.78])}),2.,p);
    for(int i=0;i<9;i++){ float an=float(i)*.72+.3; vec3 r=p-vec3(cos(an)*(${g(sleep.r)}+.5*h11(float(i))),.05,sin(an)*(${g(sleep.r)}+.4*h11(float(i)+4.))); float z=(.22+.38*h11(float(i)+9.))*${g(Math.min(1, sleep.r / 3.5))}; r.xz=mat2(cos(an*3.),-sin(an*3.),sin(an*3.),cos(an*3.))*r.xz; U(cb(r,vec3(z,z*.7,z*.85),z*.45)-.03*n3(p*4.),1.,p); }
  } else {
    shape(p);
${L ? `    for(int i=0;i<${L};i++) leg(p,uHips[i],uKnees[i],uFeet[i],float(i));\n` : ''}    /* nothing on it is smooth */
    if(gD<.25){ if(gM==8.||gM==12.) gD+=.24*crease(p)+.020*n3(p*11.)-.035*boil(p*1.7); else if(gM==16.) gD+=.30*crease(p*1.4); else if(gM==2.||gM==11.) gD+=.5*crease(p*.8)-.10*boil(p); else if(gM==14.||gM==15.) gD+=.014*smoothstep(.16,0.,abs(n3(p*3.3)-.5))-.09*boil(p)-.03*n3(p*4.); else if(gM==6.) gD-=.07*n3(p*2.6); else if(gM>17.5&&gM<19.5) gD+=.40*crease(p*vec3(.9,.9,.45))-.035*n3(p*5.5)-.05*n3(p*2.1); }
  }
  float rough=gD<3.?.05*n3(p*2.4)+.022*n3(p*6.5):0.;
  for(int i=0;i<${S};i++){ vec3 d=p-uAt[i].xyz; float r=uAt[i].w; if(length(d)-r*1.6>gD) continue; /* cannot be the nearest */
    vec3 n=uOut[i].xyz, f=uAlong[i].xyz, b=cross(n,f); float s=uAlong[i].w; float u=dot(d,b), v=dot(d,f), h=dot(d,n);
    u+=v*(s-.5)*.7; v*=.92+.3*fract(s*7.3); float k=max(max(abs(u-.12*(s-.5))*(.95+.3*fract(s*3.7)),abs(u*.5+v*.866+.2*(s-.5))),abs(u*.5-v*.866-.16*(fract(s*5.1)-.5)))-r+rough*1.6;
    float t=uOut[i].w; float top=h-t+rough*1.2+.10*max(k+.45,0.); float sl=max(max(top,k*.85),-h-.25); sl=max(sl,(top+k+.16)*.68); sl=max(sl,gClear); U(sl*.85,1.,p-uAt[i].xyz*.37); }
}`;

  return {
    id, faction: 'hive', speed, turnRate, aims: false, careful: 0.62, poses, mounts, body, gait: { crawl, stride, stance: STANCE, legs },
    uniformGlsl: `uniform float uPhase,uMoving,uGape,uSleep,uSwell; uniform vec4 uAt[${S}],uOut[${S}],uAlong[${S}]${L ? `,uHips[${L}],uKnees[${L}],uFeet[${L}]` : ''};${BODY}`,
    uniforms(gl, prog, p) {
      for (const [name, v] of [['uPhase', p.phase], ['uMoving', p.moving], ['uGape', p.gape], ['uSleep', p.asleep], ['uSwell', p.swell]]) gl.uniform1f(prog.u(name), v);
      for (const [name, v] of [['uAt', p.at], ['uOut', p.out], ['uAlong', p.along], ...(L ? [['uHips', p.hips], ['uKnees', p.knees], ['uFeet', p.feet]] : [])]) gl.uniform4fv(prog.u(name), v);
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
    surface: surface(tint),
  };
}

// Parts to build a body from. Many work on one side only: give them `vec3(abs(q.x),q.yz)` for a pair.
const BODY = `
float gClear; /* ore slabs keep out of here: a distance that is negative inside a mouth */
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float egg(vec3 p,vec3 r){ float a=length(p/r), b=length(p/(r*r)); return a<.2?(a-1.)*min(r.x,min(r.y,r.z)):a*(a-1.)/b; }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
/* A tube that narrows from ra to rb. */
float cone(vec3 p,vec3 a,vec3 b,float ra,float rb){ vec3 q=p-a, d=b-a; float h=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*h)-mix(ra,rb,h); }
/* The same along a curve from a to c that leaves towards b; t is how far along. */
float bend(vec3 p,vec3 a,vec3 b,vec3 c,float ra,float rb,out float t){ vec3 d=c-a, B=b-a, A=a-2.*b+c; t=clamp(dot(p-a,d)/dot(d,d),0.,1.);
  for(int i=0;i<3;i++){ vec3 at=a+(2.*B+A*t)*t, to=2.*(B+A*t); t=clamp(t+dot(p-at,to)/dot(to,to),0.,1.); } return length(p-a-(2.*B+A*t)*t)-mix(ra,rb,t); }
/* Skin in rings with shells over them that lap to the rear. s counts rings of length len towards the head, h is height above the shells' lower edge, and every \`mark\`th shell carries the owner's colour. */
void rings(float d,float s,float len,float h,float thick,float mark,vec3 q){ float f=fract(s), e=min(f,1.-f)*len; if(d>1.2){ U(d-thick,8.,q); return; }
  U(d-.06*sin(f*3.1416)-.03*n3(q*3.),11.,q); float k=floor(s), sh=max(max(d-thick*(1.25-.75*f)-.025*n3(q*5.),.055+.05*n3(q*3.+k)-e),(.16*sin(q.x*3.+k*2.)+.10*sin(q.z*5.+k)-h)*.75); U(sh*.8,mod(k+2.,mark)<.5?12.:8.,q); }
/* Wrinkles and cracks, and boils between them. */
float crease(vec3 p){ return .050*smoothstep(.13,0.,abs(n3(p*2.7)-.5))+.020*smoothstep(.15,0.,abs(n3(p*7.1+4.)-.5)); }
float boil(vec3 p){ return smoothstep(.70,.88,n3(p*3.1+11.)); }
/* Stiff hairs all over an egg of radii r, leaning to the rear: M round it and N along it. */
void bristles(vec3 q,vec3 r,float len,float M,float N){ vec3 u=normalize(q/r); if(length(q)-length(u*r)>len*1.3||length(q)<length(u*r)-.2) return; float row=clamp(round(acos(clamp(u.z,-1.,1.))/3.1416*N),1.,N-1.), a=atan(u.y,u.x), st=6.2832/M, k=round(a/st+.5*mod(row,2.))-.5*mod(row,2.), h=h21(vec2(row,mod(k+M,M))), pa=k*st+(h-.5)*st*.5, po=(row+(fract(h*7.)-.5)*.4)*3.1416/N;
  vec3 w=vec3(sin(po)*cos(pa),sin(po)*sin(pa),cos(po)); if(w.y>.88) return; vec3 at=w*r, n=normalize(w/r); U(cone(q,at-n*.05,at+(n+vec3(0,0,-.5))*len*(.45+.6*fract(h*13.)),.030,.008),13.,vec3(.5,.3,0)); }
void eye(vec3 p,vec3 at,float r){ U(length(p-at)-r,7.,p-at); }
/* A curved jaw: an arc of radius R through angle \`to\`, starting at the origin along +z and bending to -x, with N teeth inside it. */
void sickle(vec3 p,float R,float to,float ra,float rb,float N,float len){ vec3 e=vec3(p.x+R,p.y*.8,p.z); float a=clamp(atan(e.z,e.x),0.,to), u=a/to, r=mix(ra,rb,u)*(1.+.25*sin(u*2.6)); float d=length(e-R*vec3(cos(a),0,sin(a)))-r; if(d<.3) d+=.16*crease(p*1.5)-.05*ra/.4*(1.-u)*abs(sin(u*17.))-.025*n3(p*8.);
  U(d*.85,13.,vec3(u*.8,(R-length(e.xz))/ra,p.y)); if(d>len*2.) return; for(int j=0;j<2;j++){ float k=clamp(floor(u*(N+.6)-.8)+float(j),0.,N-1.), w=to*(k+.8)/(N+.6), l=len*(1.-.45*k/N)*(mod(k,2.)<.5?1.:.55), ri=R-mix(ra,rb,w/to)*.7; vec2 c=vec2(cos(w),sin(w)); vec2 i=c*(ri-l)+vec2(-c.y,c.x)*l*.35;
  U(cone(vec3(e.x,p.y,e.z),vec3(c.x*ri,0,c.y*ri),vec3(i.x,-.1*l,i.y),l*.34,.015)*.9,13.,vec3(.9,1.,p.y)); } }
/* An egg or blister with something folded up in it. id tells them apart. */
void young(vec3 p,vec3 r,float id){ float d=egg(p,r); U(d,6.,p/r+10.*id); }
/* A string of slime hanging from p=0, with a drop at its end. */
void slime(vec3 p,float len,float r){ float y=clamp(-p.y/len,0.,1.); U(length(vec3(p.x+.05*sin(y*5.),p.y+y*len,p.z))-r*(1.1-.8*sin(min(y*1.25,1.)*3.1416))-r*1.3*smoothstep(.80,.95,y),9.,p); }
/* A round mouth looking along +z: a pit, a raw rim, and rings of teeth that point inwards. Cut \`pit\` out of the body first. */
float pit(vec3 m,float r){ return (length(vec3(m.xy/r,m.z/(2.4*r)))-1.)*r*.8; }
void maw(vec3 m,float r,float N){ float l=length(m.xy); if(length(m)>r*3.) return; U(max(abs(pit(m,r)+.06)-.06,m.z+.04),4.,m); U(length(vec2(l-r*1.06,m.z+.08))-r*(.17+.04*sin(atan(m.y,m.x)*9.)),2.,m);
  for(int j=0;j<2;j++){ float a=atan(m.y,m.x)+float(j)*3.1416/N, k=round(a*N/6.2832)*6.2832/N; vec2 e=l*vec2(cos(a-k),sin(a-k)); float z=-.05-.42*r*float(j), len=r*(.62-.22*uGape)*(.8+.4*fract(k*3.7)); U(cone(vec3(e,m.z-z),vec3(r*1.04,0,0),vec3(r*1.04-len,0,.16*r-.3*r*float(j)),r*.13,.015)*.85,3.,m); } }
/* A hole it breathes through, looking along +z, with wet lobes round it. Cut \`pit\` out of the body first. */
void vent(vec3 m,float r){ float l=length(m.xy), a=atan(m.y,m.x); if(length(m)>r+1.2) return; U(max(abs(pit(m,r)+.05)-.05,m.z+.03),2.,m*3.); U(length(vec2(l-r-.12,m.z-.04))-.13-.055*cos(a*9.),11.,m); }
/* A film of slime on the ground, ragged at its edge; \`out_\` is the distance outside its outline. It draws in under a body on the move, or it would slide along. */
void smear(vec3 p,float out_){ U(max(abs(p.y)-.03-.03*n2(p.xz*3.),out_+.9*(fbm2(p.xz*1.6)-.42)+uMoving)*.7,20.,p); }
/* A length of something eaten: pipe, strut or barrel, half swallowed. */
void swallowed(vec3 p,vec3 a,vec3 b,float r){ float d=caps(p,a,b,r); U(max(d,r*.62-length(cross(p-a,normalize(b-a)))),5.,p-a); }
/* Hip, a swollen thigh up to the knee, a thin spined shin, and a foot that ends in two hooks. */
void leg(vec3 p,vec4 H,vec4 K,vec4 F,float id){ vec3 h=H.xyz, k=K.xyz, f=F.xyz, mid=(h+k+f)/3.; float r=H.w, sp=K.w*r*5.; if(length(p-mid)-max(length(h-mid),max(length(k-mid),length(f-mid)))-r*3.-sp>gD) return;
  vec3 a=k-h, b=f-k; float A=length(a), B=length(b); a/=A; b/=B; float ab=dot(a,b); vec3 up=normalize(a*ab-b), out_=normalize(a-b*ab);
  vec3 e=p-h; float x=dot(e,a), s=clamp(x/A,0.,1.); U(length(e-a*s*A)-r*(mix(1.,.52,s)+.75*sin(3.1416*pow(s,.72))),16.,vec3(s*4.+id*7.,dot(e,up)/r,1.)); U(length(p-h)-r*1.15,2.,p);
  U(length(p-k)-r*.66,2.,p); vec3 ank=k+b*B*.80+out_*B*.05; float z; U(bend(p,k,k+b*B*.36+out_*B*.13,ank,r*.74,r*.32,z)-r*.10*sin(z*26.),16.,vec3(dot(p-k,b)/B*4.+id*7.+3.,dot(p-k,out_)/r,1.)); U(cone(p,ank,f,r*.36,r*.24),16.,vec3(id*7.+6.,0.,1.));
  /* thorns: a row on top of the thigh, two rows down the shin */
  float c=(clamp(floor(s*6.),2.,5.)+.4)/6.; vec3 t=vec3(x-c*A,dot(e,up)-r*.6,dot(e,cross(a,up))); U(cone(t,vec3(0),vec3(sp*.25,sp*.75,0.),r*.30,.012),13.,vec3(t.y/sp,0.,0.));
  float y=dot(p-k,b)/B; c=(clamp(floor(y*7.),0.,4.)+.5)/7.; t=vec3((y-c)*B,dot(p-k,out_)-r*.15-B*(.26*c*(1.-c)+.05*c),abs(dot(p-k,cross(b,out_)))); float l=sp*(1.1-.7*c); U(cone(t,vec3(0),vec3(l*.45,l*.9,l*.35),r*.26,.012),13.,vec3(t.y/l,0.,0.));
  vec3 o=normalize(vec3(f.x-h.x,.001,f.z-h.z)); if(F.w>.5) o=b; e=p-f; e=vec3(dot(e,o),dot(e,normalize(vec3(0,1,0)-o*o.y)),abs(dot(e,normalize(cross(o,vec3(0,1,0)))))); U(min(cone(e,vec3(0),vec3(r*1.1,r*.55,r*.7),r*.27,r*.2),cone(e,vec3(r*1.1,r*.55,r*.7),vec3(r*2.3,-r*.25,r*.95),r*.2,.012)),13.,vec3(e.x/r*.4,0.,0.)); }`;

// Materials: 1 ore, 2 raw flesh, 3 tooth, 4 throat, 5 swallowed machine, 6 egg or blister, 7 eye, 8 shell, 9 slime,
// 10 wing, 11 pale skin, 12 shell in the owner's colour, 13 horn, 14 swollen skin over grubs, 15 the same over bile,
// 16 shell of thin limbs, 17 an eye made of many, 18 a slug's hide, 19 the same with blotches in the owner's colour,
// 20 a smear of slime on the ground, 21 gills.
// `uF` is the line of sight: what lies under thin skin is found by following it in.
const surface = ([deep, middle, patch]) => `
/* What is in an egg: a curled grub with its legs drawn in, always side on to the viewer. */
float curled(vec3 l,float id){ vec3 u=normalize(cross(uF,vec3(.01,1.,.02))), v=cross(u,uF); vec2 a=rot(id*2.4+.5*sin(6.2832*uPhase+id))*vec2(dot(l,u),dot(l,v)); float an=atan(a.y,a.x), r=length(a), end=smoothstep(3.05,2.3,abs(an)), d=abs(r-.46)-(.105+.085*smoothstep(1.6,2.2,an))*end*(1.+.10*sin(an*13.));
  return max(smoothstep(.05,-.03,d)*(.93+.07*sin(an*13.)),smoothstep(.55,.9,sin(an*9.+r*5.))*step(r,.42)*smoothstep(.16,.26,r)*step(abs(an),1.5)*.75); }
/* What is in a great sac: many of them, found by following the line of sight in. */
float crowd(vec3 q){ float dark=0.; for(int i=0;i<9;i++){ vec3 a=q+uF*(.10+float(i)*.20); a+=.35*sin(a.yzx*1.7+6.2832*uPhase); float b=n3(a*vec3(2.1,3.9,2.1)+3.); dark=max(dark,smoothstep(.62,.74,b)*(1.-.095*float(i))); } return dark; }
void surface(float m,vec3 p,vec3 q,vec3 n,float convex,float broad,float ao,inout vec3 c,inout float gloss,inout float glow){
  float blotch=fbm3(q*1.1), fine=n3(q*7.), rim=pow(1.-abs(dot(n,uF)),2.);
  if(m==1.){ float band=n2(vec2(q.y*3.2+blotch*3.,q.x*.4)); c=mix(vec3(.036,.031,.034),vec3(.092,.050,.036),smoothstep(.40,.80,blotch*.7+band*.4));
    c=mix(c,vec3(.17,.065,.026),smoothstep(.58,.74,fbm3(q*2.3+5.))*.6); c*=.98+.62*band; float edge=smoothstep(.30,.75,convex*.7+broad*.3+(fine-.5)*.4); c=mix(c,vec3(.42,.345,.285),edge*.8);
    float ore=smoothstep(.74,.79,n3(q*vec3(1.5,7.5,1.5)+9.+blotch))*smoothstep(.42,.52,fbm3(q*.8+17.)); c=mix(c,vec3(.75),ore*.7); gTeam=ore; gloss=mix(.30,.62,ore+edge*.4);
    float weep=smoothstep(.62,.80,n2(vec2(q.x*5.+q.z*3.,q.y*.8)))*(1.-smoothstep(.2,.7,n.y)); c=mix(c,vec3(.050,.012,.012),weep*.6); gloss=mix(gloss,.95,weep*.7); }
  else if(m==2.){ float vein=smoothstep(.10,.0,abs(n3(q*3.1)-.5)); c=mix(vec3(.13,.022,.022),vec3(.27,.075,.055),blotch); c*=.75+.5*fine; c=mix(c,vec3(.10,.012,.025),vein*.7); gloss=.9; if(uSleep>.5){ c=vec3(.032,.027,.026); gloss=.2; } }
  else if(m==3.){ c=mix(vec3(.42,.33,.19),vec3(.14,.07,.035),smoothstep(.3,.8,fine)); gloss=.75; }
  else if(m==4.){ float hot=smoothstep(.42,.85,fbm3(q*3.1)+.28*uGape-.1); c=mix(vec3(.085,.009,.010),vec3(.62,.30,.03),hot); c*=.6+.7*fine; glow=(.10+.35*uGape)*hot; gloss=1.; }
  else if(m==5.){ c=mix(vec3(.060,.055,.055),vec3(.105,.045,.024),smoothstep(.40,.62,blotch)); float old=smoothstep(.52,.60,n3(q*2.+3.)); c=mix(c,vec3(.17,.072,.026),old*.6); c*=.7+.6*fine; gloss=.45; }
  else if(m==6.){ float id=floor((q.y+5.)/10.); vec3 l=q-10.*id; float dark=curled(l,id), vein=smoothstep(.09,.0,abs(n3(l*3.1+id*7.)-.5)); vec3 lit=mix(vec3(.42,.32,.16),vec3(.31,.30,.19),fract(id*.37)); c=mix(lit,lit*vec3(.50,.32,.22),smoothstep(.10,.75,rim)); c=mix(c,vec3(.030,.007,.006),dark*.95); c=mix(c,vec3(.26,.035,.022),vein*(.45-.4*dark)); glow=.24*(1.-dark)*(1.-rim); gloss=.88; }
  else if(m==7.){ vec3 r=reflect(uF,n); c=mix(vec3(.022,.002,.002),vec3(.003,.002,.003),smoothstep(.0,.6,rim)); c+=vec3(.12,.10,.09)*smoothstep(.45,.95,r.y)*.5; float dot_=smoothstep(.90,.95,dot(r,normalize(vec3(.3,.9,.3)))); c+=vec3(.85,.80,.70)*dot_; glow=.35*dot_; gloss=1.; }
  else if(m==8.||m==12.||m==16.){ float grime=fbm3(q*1.7+4.), pit_=smoothstep(.66,.80,n3(q*vec3(6.,9.,6.))); c=mix(vec3(${deep}),vec3(${middle}),smoothstep(.36,.70,blotch)); c=mix(c,vec3(${patch}),smoothstep(.50,.68,fbm3(q*.9+11.))*.65);
    if(m==12.){ float on=smoothstep(.30,.42,grime)*(1.-.8*pit_); c=mix(c,vec3(.72)*(.62+.6*fine),on); gTeam=on; }
    float edge=smoothstep(.30,.80,convex*.75+broad*.25+(fine-.5)*.3); c=mix(c,m==12.?c:vec3(${patch})*1.5+.03,edge*.55); c=mix(c,vec3(.012,.006,.006),pit_*.8); c=mix(c,vec3(.045,.010,.009),smoothstep(.70,.25,ao)*.6); gloss=mix(.42,.92,smoothstep(.45,.62,grime)); }
  else if(m==18.||m==19.){ float net=smoothstep(.16,.02,abs(n3(q*vec3(2.6,2.6,1.3))-.5)), wet=fbm3(q*1.3+8.); c=mix(vec3(${deep}),vec3(${middle}),smoothstep(.34,.68,blotch)); c=mix(c,vec3(${patch}),smoothstep(.52,.68,fbm3(q*.8+11.))*.6); c=mix(c,vec3(${deep})*.5,net*.75);
    if(m==19.){ float n=n3(q*vec3(1.0,1.0,.8)+2.7)+.12*(fine-.5), on=smoothstep(.50,.55,n); c=mix(c,vec3(.010,.007,.007),smoothstep(.40,.48,n)*.8); c=mix(c,vec3(.70)*(.6+.6*fine)*(1.-.5*net),on); gTeam=on; }
    c=mix(c,vec3(${patch})*1.5,smoothstep(.70,.84,n3(p*5.5))*(1.-gTeam)*.6); c=mix(c,vec3(.10,.020,.020),smoothstep(.55,.15,ao)*.5); gloss=mix(.50,.92,smoothstep(.42,.60,wet)); }
  else if(m==20.){ c=mix(vec3(.030,.022,.014),vec3(.075,.062,.030),fbm3(q*1.3)); c=mix(c,vec3(.20,.18,.10),smoothstep(.70,.78,n3(q*4.3))*.5); gloss=.62; }
  else if(m==21.){ c=mix(vec3(.15,.012,.020),vec3(.62,.24,.19),smoothstep(.1,1.,q.x)); c*=.7+.6*fine; c=mix(c,vec3(.70,.50,.36),rim*.4); glow=.10*q.x; gloss=1.; }
  else if(m==9.){ c=mix(vec3(.34,.31,.17),vec3(.62,.60,.44),rim); gloss=1.; glow=.06; }
  else if(m==10.){ /* a web of cells, long ones near the root */ vec2 w=q.xy, i=floor(w), f=fract(w); float d1=9., d2=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 o=vec2(x,y); vec2 e=o+h22(i+o+q.z)*.8-f; float d=length(e); if(d<d1){ d2=d1; d1=d; } else d2=min(d2,d); }
    float vein=smoothstep(.13,.04,d2-d1), dirt=smoothstep(.45,.75,fbm3(p*1.3)); c=mix(vec3(.24,.185,.105),vec3(.13,.080,.055),blotch); c=mix(c,vec3(.11,.022,.016),dirt*.75); c=mix(c,vec3(.022,.010,.009),vein); glow=.10*(1.-vein)*(1.-dirt); gloss=.9; }
  else if(m==17.){ vec2 h=vec2(atan(q.x,q.z),asin(clamp(normalize(q).y,-1.,1.)))*9.; h.x+=.5*mod(floor(h.y),2.); vec2 f=fract(h)-.5; float lens=smoothstep(.50,.25,length(f)), dead=smoothstep(.56,.66,fbm3(p*1.5+2.)); vec3 r=reflect(uF,n); c=mix(vec3(.010,.002,.002),mix(vec3(.16,.012,.008),vec3(.26,.10,.015),smoothstep(-.4,.7,sin(q.y*9.+blotch*3.))),lens); c+=vec3(.75,.55,.42)*lens*smoothstep(.72,.95,r.y+.35*(h21(floor(h))-.5)); c=mix(c,vec3(.36,.30,.20)*(.6+.5*fine),dead*.9); gloss=mix(.75,.5,dead); }
  else if(m==13.){ float tip=smoothstep(.0,1.,q.x); c=mix(vec3(.034,.012,.008),vec3(.010,.007,.008),smoothstep(.1,.6,tip)); c=mix(c,vec3(.36,.23,.11),smoothstep(.62,1.05,tip)*.8); c=mix(c,vec3(.40,.28,.16),smoothstep(.45,.95,convex)*.45); c*=.7+.6*fine; gloss=.90; }
  else { /* skin: thin and pale, over whatever is under it */
    float vein=smoothstep(.075,.0,abs(n3(q*1.9+2.*blotch)-.5)), small=smoothstep(.10,.0,abs(n3(q*4.7+9.)-.5)), sore=smoothstep(.58,.68,fbm3(q*1.35+21.)), scab=smoothstep(.66,.72,fbm3(q*1.35+21.));
    c=mix(vec3(.27,.165,.105),vec3(.40,.305,.20),blotch); c=mix(c,vec3(.33,.12,.09),smoothstep(.5,.75,fbm3(q*.7+5.))*.7); gloss=.80+.2*fine;
    if(m==14.||m==15.){ float dark=crowd(q); vec3 lit=m==14.?vec3(.56,.30,.13):vec3(.40,.41,.075); c=mix(mix(c,lit,.75),m==14.?vec3(.085,.020,.014):vec3(.075,.090,.012),dark*.9); c*=mix(1.,.55,smoothstep(.2,.9,rim)); glow=(m==14.?.20:.34)*(1.-dark)*(1.-.7*rim); gloss=.78+.15*fine; vein*=.8; sore*=.6; }
    c=mix(c,vec3(.13,.028,.050),max(vein*.75,small*.35)); float head=boil(p); c=mix(c,vec3(.34,.05,.035),smoothstep(.02,.35,head)*.7); c=mix(c,vec3(.62,.54,.26),smoothstep(.55,.95,head)); glow*=1.-smoothstep(.02,.3,head); c=mix(c,vec3(.36,.045,.030),sore*.75); c=mix(c,vec3(.055,.010,.010),scab*.8); c=mix(c,vec3(.20,.030,.022),smoothstep(.80,.25,ao)*(m>13.5?.35:.6)); glow*=1.-.8*sore; }
  if(n.y>.2&&(m==1.||m==8.)){ float dust=smoothstep(.45,.9,n.y)*smoothstep(.42,.62,fbm3(p*.9+3.))*(m==1.?mix(.18,.42,uSleep):.10); c=mix(c,vec3(.085,.056,.045),dust); }
}`;

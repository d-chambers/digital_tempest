// The kit for Caldian machines: a turret on two legs, with shared plates, lamps, rags and soot.
// Distances are in world units (about a metre). A machine faces +z.
import { PLATES } from '../materials.js';
import { TURNS, turnAngle } from '../sprites.js';

const STANCE = 0.6;
const g = (x) => Number(x).toFixed(4);

/** Joint positions for a walk phase (0 to 1), or standing still for null. */
function legPose({ thigh, shin, hip, stride, foot }, phase, sink = 0) {
  const moving = phase !== null, big = hip / 5.35;
  const hipY = hip - sink - (moving ? 0.12 * big : 0) + (moving ? Math.sin(phase * 4 * Math.PI) * 0.1 : 0);
  const sway = moving ? Math.sin((phase - 0.05) * 2 * Math.PI) * 0.22 * big : 0;
  const knees = [], ankles = [], pitch = [];
  for (const side of [0, 1]) {
    // Standing feet are where the walk starts and ends, so nothing jumps.
    let z = stride * (side ? -0.9 : 0.767), y = 0, a = 0;
    if (moving) {
      const t = (phase + side * 0.5) % 1;
      if (t < STANCE) {
        z = stride - (2 * stride * t) / STANCE;
        a = Math.max(0, t / STANCE - 0.82) * 1.6;
      } else {
        const s = (t - STANCE) / (1 - STANCE), e = s * s * (3 - 2 * s);
        z = -stride + 2 * stride * e;
        y = Math.sin(s * Math.PI) * 1.15 * big;
        a = 0.29 * (1 - s) - 0.3 * Math.sin(s * Math.PI) * s;
      }
    }
    const ay = 0.78 * foot + y + Math.max(0, a) * 1.1 * foot;
    const dy = hipY - ay, d = Math.min(Math.hypot(dy, z), thigh + shin - 0.02);
    const reach = Math.atan2(z, dy), bend = Math.acos((thigh ** 2 + d ** 2 - shin ** 2) / (2 * thigh * d));
    knees.push(hipY - thigh * Math.cos(reach + bend), thigh * Math.sin(reach + bend));
    ankles.push(ay, z);
    pitch.push(a);
  }
  return { knees, ankles, pitch, hip: [sway, hipY] };
}

const legGlsl = ({ thigh, shin, thick, foot, spread, hipX, splay, pelvis, hip }) => `
void part(vec3 p){
  const float T=${g(thick)}, LT=${g(thigh / 2.95)}, LS=${g(shin / 3.05)}, F=${g(foot)}, PV=${g(pelvis)};
  vec3 h=(p-vec3(uHip.x,uHip.y,0.))/PV; gK=PV;
  UK(cb(h-vec3(0,.1,0),vec3(1.15,.6,.95),.2),2.,h);
  UK(cb(h-vec3(0,.05,1.0),vec3(.8,.55,.25),.15),1.,h);
  UK(cb(h-vec3(0,.05,-1.0),vec3(.7,.45,.3),.12),9.,h);
  UK(cyy(h-vec3(0,.78,0),1.3,.2),7.,h);
  rags(h-vec3(0,-.35,1.3),.55,1.0);
  for(int i=0;i<2;i++){
    float s=i==0?1.:-1.;
    /* splayed legs lean out toward the ground */
    vec3 q=vec3((p.x-s*(${g(spread)}+${g(splay)}*(1.-p.y/${g(hip)})))*s,p.y,p.z);
    vec2 H=vec2(uHip.y,0.);
    vec3 hq=vec3((p.x-uHip.x-s*${g(hipX)})*s,p.y-H.x,p.z)/T; gK=T;
    UK(cyx(hq,.72,.6),2.,hq); UK(cyx(hq-vec3(.62,0,0),.42,.12),7.,hq);
    vec3 t=limb(q,H,uKnee[i])/vec3(T,LT,T); gK=min(T,LT);
    UK(cb(t,vec3(.5,1.25,.55),.16),2.,t); UK(cb(t-vec3(.42,.1,.05),vec3(.26,1.05,.82),.18),1.,t); UK(cb(t-vec3(.0,.0,.55),vec3(.42,.85,.2),.1),9.,t);
    vec3 k=(q-vec3(0,uKnee[i]))/T; gK=T; UK(cyx(k,.58,.74),2.,k); UK(cyx(k,.34,.86),7.,k);
    vec3 n=limb(q,uKnee[i],uAnk[i])/vec3(T,LS,T); gK=min(T,LS);
    UK(cb(n-vec3(0,1.12,.55),vec3(.56,.52,.32),.2),3.,n);
    float w=.66-.12*clamp(n.y,-1.2,1.2);
    UK(cb(n-vec3(0,-.15,.1),vec3(w,1.05,.72),.2)*.9,1.,n); UK(cb(n-vec3(0,-.25,.82),vec3(.36,.75,.12),.08),9.,n);
    vec3 m=vec3(abs(n.x),n.yz); UK(caps(m,vec3(.3,.9,-.85),vec3(.3,-1.05,-.75),.15),7.,n); UK(caps(m,vec3(.3,.3,-.82),vec3(.3,-1.05,-.75),.24),2.,n);
    vec3 f=rx(q-vec3(0,uAnk[i]),-uFoot[i])/F; gK=F;
    UK(cyx(f,.46,.7),2.,f);
    float fd=cb(f-vec3(0,-.38,.1),vec3(.86,.38,1.15),.2); UK(max(fd,dot(f-vec3(0,-.02,.8),vec3(0,.9,.44))),9.,f);
    UK(cb(vec3(abs(f.x)-.48,f.y+.46,f.z-1.45),vec3(.36,.3,.62),.16),1.,f); UK(cb(f-vec3(0,-.45,-1.25),vec3(.42,.3,.45),.14),2.,f);
  }
}
`;

/** Pieces any turret can use. UK is U for a piece drawn at a scale of gK. */
export const PARTS = `
float gK=1.;
void UK(float d,float m,vec3 q){ U(d*gK,m,q); }
/* Strips of old tarpaulin hanging from p, w wide each side and up to l long, torn at the bottom. */
void rags(vec3 p,float w,float l){ if(length(p+vec3(0,l*.5,0))>w+l+1.5){ return; } float c=clamp(round(p.x/.36),-floor(w/.36),floor(w/.36)); float r=h11(c+7.+w*13.); vec3 q=p-vec3(c*.36,0,0); float len=l*(.45+.55*r); q.z-=.10*sin(q.y*2.2+r*9.)-(q.y)*.10*(r-.3); float tear=.10*n2(vec2(q.x*14.+c*3.,1.)); UK(max(bx(q+vec3(0,len*.5,0),vec3(.135,len*.5,.022)),-(q.y+len-tear*2.5))*.7,11.,q+vec3(c,0,0)); }
/* A little lamp in a cage, lit for someone. */
void votive(vec3 p,float s){ if(length(p)>s*4.){ return; } p/=s; float k=gK; gK*=s; UK(cyy(p,.40,.50),10.,p); vec3 q=p; float a=atan(q.x,q.z); a=mod(a+.5236,1.0472)-.5236; q.xz=length(q.xz)*vec2(sin(a),cos(a)); UK(bx(q-vec3(0,0,.44),vec3(.035,.52,.035)),2.,p); UK(cyy(p-vec3(0,.58,0),.52,.09),2.,p); UK(cyy(p+vec3(0,.56,0),.48,.08),2.,p); UK(cyy(p-vec3(0,.78,0),.2,.16),2.,p); gK=k; }
/* A barrel along z with bands and a square brake, muzzle at l. */
void gun(vec3 q,float r,float l){ UK(cyz(q-vec3(0,0,l*.5),r,l*.5),7.,q); UK(cyz(q-vec3(0,0,l*.28),r*1.45,l*.12),2.,q); UK(cyz(q-vec3(0,0,l*.62),r*1.25,l*.04),2.,q); vec3 b=q-vec3(0,0,l-.1*l); float m=cb(b,vec3(r*1.95,r*1.4,l*.09+r),r*.45); m=max(m,-cyz(b-vec3(0,0,r*1.6),r*.72,l*.09)); UK(m,2.,q); }
/* A heat projector along z: ribs, and a hot glass at the end. */
void lens(vec3 q,float r,float l){ UK(cyz(q-vec3(0,0,l*.5),r*.6,l*.5),6.,q); float c=clamp(round(q.z/(r*.6)),1.,floor(l/(r*.6))-1.); UK(cyz(q-vec3(0,0,c*r*.6),r*.95,r*.16),2.,q); UK(max(cyz(q-vec3(0,0,l),r*1.05,r*.4),r*.68-length(q.xy)),7.,q); UK(cyz(q-vec3(0,0,l),r*.68,r*.12),6.,q); }
void chimney(vec3 p,float r,float h){ UK(cyy(p-vec3(0,h*.5,0),r,h*.5),2.,p); UK(cyy(p-vec3(0,h*.86,0),r*1.25,h*.05),7.,p); UK(cyy(p-vec3(0,h,0),r*.68,.05),5.,p); }
`;

// Materials: 1 armour, 2 dark metal, 3 owner's paint, 4 lit glass, 5 hot vent, 6 hot lens, 7 bright steel,
// 8 beacon, 9 dark armour, 10 votive flame, 11 tarpaulin, 12 brass tag
export const SURFACE = `${PLATES}
void surface(float m,vec3 p,vec3 q,vec3 n,float convex,float broad,float ao,inout vec3 c,inout float gloss,inout float glow){
  if(m==1.){ plates(q,n,vec3(.200,.180,.142),convex,broad,.9,c,gloss); tally(q,n,c); }
  else if(m==3.){ plates(q,n,vec3(.60),convex,broad,.85,c,gloss); gTeam=1.-smoothstep(.36,.60,gloss)*.85; }
  else if(m==9.) plates(q,n,vec3(.062,.062,.064),convex,broad,.75,c,gloss);
  else if(m==2.) bareMetal(q,vec3(.050,.049,.050),convex,c,gloss);
  else if(m==7.){ c=vec3(.18,.17,.16)*(.65+.6*fbm3(q*1.3)); gloss=.85; }
  else if(m==4.){ float bar=smoothstep(.35,.5,n2(q.xz*vec2(9.,3.)+q.y*4.)); c=mix(vec3(.75,.27,.03),vec3(1.,.55,.13),bar); glow=.34+.34*bar; gloss=.95; }
  else if(m==5.){ c=vec3(1.,.27,.045)*(.75+.5*n3(q*5.)); glow=.85; }
  else if(m==6.){ c=vec3(1.,.36,.07); glow=.5; gloss=.98; }
  else if(m==10.){ c=mix(vec3(1.,.42,.08),vec3(1.,.72,.30),smoothstep(.4,-.3,q.y)); glow=.75; }
  else if(m==11.){ c=vec3(.070,.052,.040)*(.6+.8*n2(q.xy*vec2(9.,2.)))*mix(1.,.45,smoothstep(.0,-1.2,q.y)); gloss=.05; }
  else if(m==12.){ c=vec3(.30,.19,.07)*(.6+.7*fbm3(q*3.)); gloss=.7; }
  else { c=vec3(1.,.06,.04); glow=1.; }
  /* soot settles on everything that faces up; mud climbs the legs */
  float soot=smoothstep(.3,.9,n.y)*smoothstep(.40,.66,fbm3(p*.7+vec3(3.,0.,9.))); c*=1.-soot*.62*(1.-glow);
  if(PART==0){ float mud=smoothstep(2.6,.1,p.y+1.4*(fbm3(p*1.3)-.5)); c=mix(c,vec3(.080,.050,.036),mud*.75*(1.-glow)); gloss*=1.-.6*mud; }
}`;

/**
 * @param legs { thigh, shin, hip (standing height), stride (1.65 or 1.1: whole cycles to a hex), thick,
 *   foot, spread, splay, hipX, pelvis }
 * @param turret { glsl, centre, half, lift } drawn around a point `lift` above the hips; uRecoil slides guns back
 */
export function walker({ id, speed = 4, turnRate = 26, legs, turret, mounts, body, kick = 0.75, walk = 12 }) {
  const l = { thick: 1, foot: 1, spread: 2.2, splay: 0, hipX: 1.5, pelvis: 1, sink: legs.hip * 0.3, ...legs }, cycle = (2 * l.stride) / STANCE, lift = turret.lift ?? 0.95;
  const poses = { stand: { legs: legPose(l, null), recoil: 0 }, crouch: { legs: legPose(l, null, l.sink), recoil: 0 } };
  for (let i = 0; i < walk; i++) poses[`walk${i}`] = { legs: legPose(l, (i / walk + 0.07) % 1), recoil: 0 };
  poses.recoil = { legs: poses.stand.legs, recoil: kick * 0.8 };
  return {
    id, faction: 'caldian', speed, turnRate, aims: true, poses, mounts, body, gait: { ...l, lift },
    uniformGlsl: `uniform vec2 uKnee[2]; uniform vec2 uAnk[2]; uniform float uFoot[2]; uniform vec2 uHip; uniform float uRecoil;${PARTS}`,
    uniforms(gl, prog, { legs: pose, recoil }) {
      gl.uniform2fv(prog.u('uKnee'), pose.knees);
      gl.uniform2fv(prog.u('uAnk'), pose.ankles);
      gl.uniform1fv(prog.u('uFoot'), pose.pitch);
      gl.uniform2fv(prog.u('uHip'), pose.hip);
      gl.uniform1f(prog.u('uRecoil'), recoil);
    },
    *prepare() {
      for (let t = 0; t < TURNS; t++) yield ['turret', t, 'stand'];
      for (let t = 0; t < TURNS; t += 2) yield ['turret', t, 'recoil'];
      for (let t = 0; t < TURNS; t += 2) yield ['legs', t, 'stand'];
      for (let d = 0; d < 6; d++) {
        const t = (TURNS / 12 + d * TURNS / 6) % TURNS;
        yield ['legs', t, 'crouch'];
        for (let f = 0; f < walk; f++) yield ['legs', t, `walk${f}`];
      }
    },
    /** @param state { turn, aim, travelled (units walked, or null), kick (0 to 1), crouched } */
    assemble({ turn, aim, travelled, kick: k = 0, crouched }) {
      const back = k > 0.35, at = back ? (Math.round(aim / 2) * 2) % TURNS : Math.round(aim) % TURNS;
      const pose = travelled === null ? (crouched ? 'crouch' : 'stand') : `walk${Math.floor((travelled / cycle) * walk) % walk}`, { hip } = poses[pose].legs;
      // Crouched and walking legs exist for the six facings only; between them the legs stand.
      const legTurn = (Math.round(turn / 2) * 2) % TURNS, six = legTurn % 8 === 4, shown = six || pose === 'stand' ? pose : 'stand', a = turnAngle(legTurn);
      return [
        { part: 'legs', turn: legTurn, pose: shown, offset: [0, 0, 0] },
        { part: 'turret', turn: at, pose: back ? 'recoil' : 'stand', offset: [Math.cos(a) * hip[0], (shown === pose ? hip[1] : l.hip) + lift, -Math.sin(a) * hip[0]] },
      ];
    },
    parts: { legs: { centre: l.hip * 0.58, half: l.half ?? Math.max(l.hip * 0.62, l.stride + 2 * l.foot + 1.2, l.spread + l.splay + 1.4 * l.foot), glsl: legGlsl(l) }, turret: { centre: turret.centre, half: turret.half, glsl: turret.glsl } },
    surface: SURFACE,
  };
}

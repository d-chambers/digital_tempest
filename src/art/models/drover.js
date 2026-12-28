// The Drover: Caldian's main machine, which began life hauling ore. Distances are in world units
// (about a metre); the machine faces +z, with +x on the right as seen by a viewer it faces.
import { PLATES } from '../materials.js';
import { TURNS, turnAngle } from '../sprites.js';

const THIGH = 2.95, SHIN = 3.05, HIP = 5.35, STRIDE = 1.65, STANCE = 0.6;
/** How far the machine moves in one walk cycle, so planted feet do not slide: half a hex, so it stops as it started. */
const CYCLE = (2 * STRIDE) / STANCE;

/** Joint positions for a walk phase (0 to 1), or standing still for null. */
function legPose(phase) {
  const moving = phase !== null;
  const wave = moving ? Math.sin(phase * 4 * Math.PI) : 0;
  const hipY = HIP - (moving ? 0.12 : 0) + wave * 0.1;
  const sway = moving ? Math.sin((phase - 0.05) * 2 * Math.PI) * 0.22 : 0;
  const knees = [], ankles = [], pitch = [];
  for (const side of [0, 1]) {
    let z = side ? -1.485 : 1.265, y = 0, a = 0;
    if (moving) {
      const t = (phase + side * 0.5) % 1;
      if (t < STANCE) {
        z = STRIDE - (2 * STRIDE * t) / STANCE;
        a = Math.max(0, t / STANCE - 0.82) * 1.6;
      } else {
        const s = (t - STANCE) / (1 - STANCE), e = s * s * (3 - 2 * s);
        z = -STRIDE + 2 * STRIDE * e;
        y = Math.sin(s * Math.PI) * 1.15;
        a = 0.29 * (1 - s) - 0.3 * Math.sin(s * Math.PI) * s;
      }
    }
    const ay = 0.78 + y + Math.max(0, a) * 1.1;
    const dy = hipY - ay, d = Math.min(Math.hypot(dy, z), THIGH + SHIN - 0.02);
    const reach = Math.atan2(z, dy);
    const bend = Math.acos((THIGH ** 2 + d ** 2 - SHIN ** 2) / (2 * THIGH * d));
    knees.push(hipY - THIGH * Math.cos(reach + bend), THIGH * Math.sin(reach + bend));
    ankles.push(ay, z);
    pitch.push(a);
  }
  return { knees, ankles, pitch, hip: [sway, hipY] };
}

// The walk begins where the feet stand, a little way into the first step.
const WALK = 24, START = 0.07, RECOIL = 3, KICK = 0.75;
const poses = { stand: { legs: legPose(null), recoil: 0 } };
for (let i = 0; i < WALK; i++) poses[`walk${i}`] = { legs: legPose((i / WALK + START) % 1), recoil: 0 };
for (let i = 1; i <= RECOIL; i++) poses[`recoil${i}`] = { legs: poses.stand.legs, recoil: (i / RECOIL) * KICK };

export const drover = {
  id: 'drover',
  speed: 4.0,
  turnRate: 26,
  aims: true,
  poses,
  uniformGlsl: 'uniform vec2 uKnee[2]; uniform vec2 uAnk[2]; uniform float uFoot[2]; uniform vec2 uHip; uniform float uRecoil;',
  uniforms(gl, prog, { legs, recoil }) {
    gl.uniform2fv(prog.u('uKnee'), legs.knees);
    gl.uniform2fv(prog.u('uAnk'), legs.ankles);
    gl.uniform1fv(prog.u('uFoot'), legs.pitch);
    gl.uniform2fv(prog.u('uHip'), legs.hip);
    gl.uniform1f(prog.u('uRecoil'), recoil);
  },
  *prepare() {
    for (let t = 0; t < TURNS; t++) yield ['turret', t, 'stand'];
    for (let t = 0; t < TURNS; t += 2) yield ['legs', t, 'stand'];
    for (let d = 0; d < 6; d++) for (let f = 0; f < WALK; f++) yield ['legs', (TURNS / 12 + d * TURNS / 6) % TURNS, `walk${f}`];
  },
  /** @param state { turn, aim, travelled (units walked, or null), kick (0 to 1) } */
  assemble({ turn, aim, travelled, kick = 0 }) {
    const pose = travelled === null ? 'stand' : `walk${Math.floor((travelled / CYCLE) * WALK) % WALK}`, { hip } = poses[pose].legs;
    // Between the six facings the legs turn in coarser steps than the turret.
    const legTurn = pose === 'stand' ? (Math.round(turn / 2) * 2) % TURNS : Math.round(turn) % TURNS, a = turnAngle(legTurn);
    return [
      { part: 'legs', turn: legTurn, pose, offset: [0, 0, 0] },
      { part: 'turret', turn: Math.round(aim) % TURNS, pose: kick > 0.05 ? `recoil${Math.max(1, Math.round(kick * RECOIL))}` : 'stand', offset: [Math.cos(a) * hip[0], hip[1] + 0.95, -Math.sin(a) * hip[0]] },
    ];
  },
  /** Points on the turret used by effects; `slides` moves back with the recoil. */
  mounts: { cannon: { at: [-2.95, 1.15, 5.95], slides: KICK }, cockpit: { at: [0.8, 2.7, 2.6] }, vents: { at: [0, 3.2, -1.4] }, stacks: [{ at: [-0.95, 3.4, -3] }, { at: [0.95, 3.4, -3] }] },
  body: { centre: 5.4, radius: [5.1, 5.6, 5.1] },
  parts: {
    legs: { centre: 3.1, half: 5.0, glsl: `
void part(vec3 p){
  vec3 h=p-vec3(uHip.x,uHip.y,0.);
  U(cb(h-vec3(0,.1,0),vec3(1.15,.6,.95),.2),2.,h);
  U(cb(h-vec3(0,.05,1.0),vec3(.8,.55,.25),.15),1.,h);
  U(cb(h-vec3(0,.05,-1.0),vec3(.7,.45,.3),.12),9.,h);
  U(cyy(h-vec3(0,.78,0),1.3,.2),7.,h);
  for(int i=0;i<2;i++){
    float s=i==0?1.:-1.;
    vec3 q=vec3((p.x-s*2.2)*s,p.y,p.z);
    vec2 H=vec2(uHip.y,0.);
    vec3 hq=vec3((p.x-uHip.x-s*1.5)*s,p.y-H.x,p.z);
    U(cyx(hq,.72,.6),2.,hq);
    U(cyx(hq-vec3(.62,0,0),.42,.12),7.,hq);
    vec3 t=limb(q-vec3(mix(0.,-.12,.5),0,0),H,uKnee[i]);
    U(cb(t,vec3(.5,1.25,.55),.16),2.,t);
    U(cb(t-vec3(.42,.1,.05),vec3(.26,1.05,.82),.18),1.,t);
    U(cb(t-vec3(.0,.0,.55),vec3(.42,.85,.2),.1),9.,t);
    vec3 k=q-vec3(0,uKnee[i]);
    U(cyx(k,.58,.74),2.,k); U(cyx(k,.34,.86),7.,k);
    vec3 n=limb(q,uKnee[i],uAnk[i]);
    U(cb(n-vec3(0,1.12,.55),vec3(.56,.52,.32),.2),3.,n);
    float w=.66-.12*clamp(n.y,-1.2,1.2);
    U(cb(n-vec3(0,-.15,.1),vec3(w,1.05,.72),.2)*.9,1.,n);
    U(cb(n-vec3(0,-.25,.82),vec3(.36,.75,.12),.08),9.,n);
    U(caps(n,vec3(.3,.9,-.85),vec3(.3,-1.05,-.75),.15),7.,n);
    U(caps(n,vec3(-.3,.9,-.85),vec3(-.3,-1.05,-.75),.15),7.,n);
    U(caps(n,vec3(.3,.3,-.82),vec3(.3,-1.05,-.75),.24),2.,n);
    U(caps(n,vec3(-.3,.3,-.82),vec3(-.3,-1.05,-.75),.24),2.,n);
    vec3 f=rx(q-vec3(0,uAnk[i]),-uFoot[i]);
    U(cyx(f,.46,.7),2.,f);
    float fd=cb(f-vec3(0,-.38,.1),vec3(.86,.38,1.15),.2);
    U(max(fd,dot(f-vec3(0,-.02,.8),vec3(0,.9,.44))),9.,f);
    U(cb(f-vec3(.48,-.46,1.45),vec3(.36,.3,.62),.16),1.,f);
    U(cb(f-vec3(-.48,-.46,1.45),vec3(.36,.3,.62),.16),1.,f);
    U(cb(f-vec3(0,-.45,-1.25),vec3(.42,.3,.45),.14),2.,f);
  }
}
` },
    turret: { centre: 1.0, half: 6.5, glsl: `
void part(vec3 p){
  /* hull: a wide chamfered block that narrows to a raked prow */
  float d=cb(p-vec3(0,1.1,-.35),vec3(1.8,.95,2.1),.32);
  U(d,1.,p);
  float w=cb(p-vec3(0,.95,2.1),vec3(1.62,.82,1.5),.2);
  w=max(w,dot(p-vec3(0,1.75,1.75),vec3(0,.86,.51)));
  w=max(w,dot(p-vec3(0,.2,2.7),vec3(0,-.8,.6)));
  w=max(w,dot(vec3(abs(p.x),p.y,p.z)-vec3(1.6,0,2.0),vec3(.86,0,.51)));
  U(w,1.,p);
  U(cb(p-vec3(0,.95,3.05),vec3(.5,.32,.55),.12),9.,p);
  U(cb(p-vec3(0,.05,0),vec3(1.2,.25,1.5),.1),2.,p);
  /* cockpit, off centre */
  vec3 c=p-vec3(.78,2.05,1.15);
  float cd=cb(c,vec3(.66,.5,1.0),.24); cd=max(cd,dot(c-vec3(0,.42,.35),vec3(0,.76,.65)));
  U(cd,9.,c);
  float g=cb(c-vec3(0,.03,.03),vec3(.5,.5,1.03),.2); g=max(g,dot(c-vec3(0,.455,.36),vec3(0,.76,.65)));
  g=max(g,-(abs(c.x)-.045)); g=max(g,.1-c.z);
  U(g,4.,c);
  /* deck: hatch, spine and radiators */
  U(cyy(p-vec3(-.8,2.06,.75),.46,.1),2.,p-vec3(-.8,2.06,.75));
  U(cyy(p-vec3(-.8,2.13,.75),.34,.1),1.,p-vec3(-.8,2.13,.75));
  U(cb(p-vec3(0,2.12,-1.1),vec3(.16,.2,1.2),.06),2.,p);
  for(int i=0;i<2;i++){ float s=i==0?1.:-1.; vec3 v=p-vec3(s*.82,2.08,-1.35);
    U(max(cb(v,vec3(.62,.2,.92),.1),-bx(v-vec3(0,.2,0),vec3(.48,.16,.78))),9.,v);
    U(bx(v-vec3(0,.03,0),vec3(.48,.03,.78)),5.,v);
    vec3 fv=v-vec3(0,.12,0); fv.z-=.26*clamp(round(fv.z/.26),-2.,2.);
    U(bx(rx(fv,.5),vec3(.48,.1,.035)),2.,v);
    U(cyy(p-vec3(s*.95,2.0,-2.85),.3,.75),2.,p-vec3(s*.95,2.0,-2.85));
    U(cyy(p-vec3(s*.95,2.74,-2.85),.2,.04),5.,vec3(0));
    U(cyx(p-vec3(s*1.9,1.2,.0),.62,.55),2.,p);
    vec3 a=p-vec3(s*2.45,2.2,-.15); a.xy=mat2(.97,-.24*s,.24*s,.97)*a.xy;
    U(cb(a,vec3(.88,.2,1.25),.12),s>0.?3.:1.,a);
    U(cb(a-vec3(s*.78,-.22,0),vec3(.13,.36,1.1),.08),9.,a);
  }
  U(cb(p-vec3(0,1.15,-2.65),vec3(1.4,.75,.5),.2),2.,p);
  U(cb(p-vec3(0,1.2,-3.12),vec3(.75,.4,.12),.08),9.,p);
  /* autocannon */
  vec3 q=p-vec3(-2.95,1.15,0);
  U(cb(q-vec3(0,0,-.1),vec3(.62,.6,1.35),.16),1.,q);
  U(cb(q-vec3(-.05,.62,-.3),vec3(.3,.14,.75),.06),3.,q);
  U(cyx(q-vec3(0,-.12,-1.6),.82,.5),9.,q-vec3(0,-.12,-1.6)); U(cyx(q-vec3(0,-.12,-1.6),.5,.58),7.,q);
  U(cb(q-vec3(0,0,1.8),vec3(.42,.4,.75),.12),2.,q);
  vec3 b=q+vec3(0,0,uRecoil);
  U(cyz(b-vec3(0,0,3.7),.27,1.7),7.,b);
  U(cyz(b-vec3(0,0,3.0),.38,.5),2.,b); U(cyz(b-vec3(0,0,4.3),.34,.12),2.,b);
  float mb=cb(b-vec3(0,0,5.45),vec3(.54,.38,.5),.13); mb=max(mb,-bx(vec3(b.x,b.y,abs(b.z-5.45)-.2),vec3(1.,.18,.09))); mb=max(mb,-cyz(b-vec3(0,0,6.),.2,.5));
  U(mb,2.,b);
  /* cutting laser */
  q=p-vec3(2.9,1.25,0);
  U(hexz(q-vec3(0,0,.1),.74,1.3),1.,q);
  U(cb(q-vec3(0,.1,-1.55),vec3(.5,.5,.5),.14),9.,q);
  U(cyz(q-vec3(0,0,2.0),.38,1.0),6.,q);
  for(int i=0;i<4;i++) U(cyz(q-vec3(0,0,1.5+.36*float(i)),.6,.1),2.,q);
  U(max(cyz(q-vec3(0,0,3.0),.66,.24),.42-length(q.xy)),7.,q);
  U(cyz(q-vec3(0,0,2.98),.42,.08),6.,q); U(cyz(q-vec3(0,0,3.06),.14,.05),4.,q);
  U(caps(q,vec3(-.1,.6,-1.5),vec3(-.75,.75,-1.7),.11),2.,q);
  /* sensor mast */
  U(caps(p,vec3(-1.3,2.1,-2.0),vec3(-1.3,3.5,-2.1),.07),7.,p);
  U(cb(p-vec3(-1.3,3.3,-1.95),vec3(.34,.2,.12),.05),9.,p);
  U(length(p-vec3(-1.3,3.6,-2.1))-.12,8.,p);
}
` },
  },
  // Materials: 1 armour, 2 dark metal, 3 team paint, 4 cockpit glass, 5 hot vent, 6 laser glass, 7 bright steel, 8 beacon, 9 dark armour
  surface: `${PLATES}
void surface(float m,vec3 p,vec3 q,vec3 n,float convex,float broad,float ao,inout vec3 c,inout float gloss,inout float glow){
  if(m==1.) plates(q,n,vec3(.205,.19,.155),convex,broad,.75,c,gloss);
  else if(m==3.) plates(q,n,uTeam*.62,convex,broad,.75,c,gloss);
  else if(m==9.) plates(q,n,vec3(.062,.064,.068),convex,broad,.75,c,gloss);
  else if(m==2.) bareMetal(q,vec3(.052,.052,.054),convex,c,gloss);
  else if(m==7.){ c=vec3(.19,.18,.17)*(.65+.6*fbm3(q*1.3)); gloss=.85; }
  else if(m==4.){ float bar=smoothstep(.35,.5,n2(q.xz*vec2(9.,3.)+q.y*4.)); c=mix(vec3(.75,.27,.03),vec3(1.,.55,.13),bar); glow=.34+.34*bar; gloss=.95; }
  else if(m==5.){ c=vec3(1.,.27,.045)*(.75+.5*n3(q*5.)); glow=.85; }
  else if(m==6.){ c=vec3(1.,.36,.07); glow=.5; gloss=.98; }
  else { c=vec3(1.,.06,.04); glow=1.; }
  if(uHalf<5.5){ float mud=smoothstep(2.6,.1,p.y+1.4*(fbm3(p*1.3)-.5)); c=mix(c,vec3(.080,.050,.036),mud*.75*(1.-glow)); gloss*=1.-.6*mud; }
}`,
};

// Pilots without a name: twelve pictures for each faction, `<faction>-0` to `<faction>-11`, put together from a few
// parts. They are plainer than the pilots with names: no ring behind the head, and nothing in their hands.
import { amber } from './caldian.js';
import { GROWTH, wet } from './hive.js';
import { BODY, cold } from './imperion.js';

const f = (x) => x.toFixed(4), list = (values) => values.map(f).join(',');
const numbered = (faction, all) => Object.fromEntries(all.map((portrait, i) => [`${faction}-${i}`, { ...portrait, defs: { SEED: f(i * 3.7), ...portrait.defs } }]));

// ---- Caldian proxies: company clothes, a painted wall, and a brass tag through one ear.

const CLOTHES = `
float scalp(vec3 q,float up){ return ell(q-vec3(0,.30,-.14),vec3(.765,.825,.885)+up); }
/* Below zero above a line that runs from the forehead to the nape. */
float above(vec3 q,float front,float nape){ return mix(nape,front,smoothstep(-.30,.45,q.z))-q.y; }
void tag(vec3 q,float side){ vec3 t=q-vec3(side*.83,-.30,-.02); U(torz(t-vec3(0,.10,0),.045,.012),5.,t); U(cb(t-vec3(0,-.04,.03),vec3(.085,.105,.012),.02),5.,t); }
void brows(vec3 q,float lift,float r){ U(caps(vec3(abs(q.x),q.yz),vec3(.11,.21-lift,.80),vec3(.43,.23+lift*.6,.63),r),21.,q); }
`;
const HEAD = {
  crop: 'U(smax(scalp(q,.01),above(q,.52,-.55),.04)+.012*n3(q*30.),21.,q);',
  bob: 'float h=ell(q-vec3(0,.17,-.20),vec3(.90,.98,.90)); h=smin(h,ell(vec3(abs(q.x)-.64,q.y+.42,q.z+.06),vec3(.24,.46,.36)),.15); h=smax(h,-ell(q-vec3(0,-.20,.72),vec3(.57,.66,.72)),.05); U(h+.012*sin(q.x*46.+q.y*6.),21.,q);',
  bun: 'U(smin(smax(scalp(q,.015),above(q,.56,-.55),.04),ell(q-vec3(.08,1.17,-.12),vec3(.31,.27,.29)),.08)+.010*sin(q.y*40.+q.x*22.),21.,q); U(tory(rz(q-vec3(.05,1.00,-.12),.12),.20,.035),20.,q);',
  hardhat: 'float c=smax(scalp(q,.10),.40-q.y,.03); U(c,9.,q); U(max(c-.045,abs(q.x)-.07),9.,q); vec2 b=(q.xz-vec2(0,.03))/vec2(.95,1.16); U(max(abs(q.y-.42+.10*q.z*q.z)-.018,(length(b)-1.)*.9)*.8-.01,9.,q); U(caps(vec3(abs(q.x),q.yz),vec3(.78,.40,.1),vec3(.42,-.72,.30),.020),3.,q);',
  knit: 'float rib=.018*sin(atan(q.x,q.z+.14)*30.); vec3 k=q-vec3(-.03,.42,-.17); k.x+=.12*max(k.y,0.); float c=ell(k,vec3(.80,.90,.90)); U(smax(c+rib,.44-q.y,.03)+.015*n3(q*9.),20.,q); U(max(abs(c+.02)-.065+rib,abs(q.y-.46)-.12)-.02,20.,q);',
  kerchief: 'float c=ell(q-vec3(0,.24,-.16),vec3(.82,.95,.94)); c=smin(c,ell(q-vec3(0,-.40,-.20),vec3(.70,.60,.62)),.25); c=smax(c,-ell(q-vec3(0,-.12,.85),vec3(.57,.70,.80)),.05); U(c+.016*sin(q.x*8.+q.y*13.)-.01,20.,q); vec3 k=q-vec3(0,-.93,.52); U(ell(k,vec3(.13,.10,.10)),20.,k); vec3 s=vec3(abs(k.x),k.yz); U(ell(rz(s-vec3(.20,-.12,.02),.75),vec3(.20,.085,.04)),20.,s);',
  welder: 'U(smax(scalp(q,.01),above(q,.50,-.50),.04),21.,q); vec3 w=rx(q-vec3(0,.98,.48),.42); float s=max(abs(length(w.xz*vec2(1.,1.25)+vec2(0,.42))-.80-.10*w.y)-.03,max(abs(w.y+.02+.25*w.x*w.x)-.50,-w.z-.30)); U(s*.7-.015,9.,w); U(cb(w-vec3(0,.02,.33),vec3(.40,.19,.05),.03),4.,w); U(cb(w-vec3(0,.02,.38),vec3(.33,.125,.02),.02),8.,w); U(max(abs(scalp(q,.03))-.03,abs(q.y-.48)-.055),3.,q); U(cyx(vec3(abs(q.x)-.80,q.y-.48,q.z),.10,.05),4.,q);',
  defenders: 'U(smax(scalp(q,.0),above(q,.55,-.50),.04),21.,q); vec3 e=vec3(abs(q.x)-.85,q.y-.0,q.z+.04); U(ell(e,vec3(.17,.29,.25)),9.,e); U(cyx(e+vec3(.07,0,0),.25,.05)-.02,8.,e); vec3 b=q-vec3(0,.12,-.08); U(max(length(vec2(length(b.xy*vec2(1.08,1.))-1.05,b.z*.5))-.035,.15-b.y),26.,b);',
  bandage: 'float g=scalp(q,.015), a=q.y-.50+.30*q.x, o=max(abs(g)-.03,min(abs(a)-.10,abs(a-.17)-.085)); vec3 e=q-vec3(.29,.06,.66); o=smin(o,ell(e,vec3(.24,.17,.17)),.03); o=min(o,max(abs(face(q,1.,.6,.2,0.)-.03)-.02,abs(rz(q-vec3(.30,.10,0),.85).y)-.09)); U(o+.006*sin(q.y*70.+q.x*30.),18.,q);',
  hood: 'float h=ell(q-vec3(0,.24,-.16),vec3(.99,1.10,1.03)); h=smin(h,ell(q-vec3(0,-.75,-.22),vec3(.92,.60,.74)),.35); h=smax(h,-ell(q-vec3(0,-.06,.82),vec3(.58,.80,.90)),.08); U(h+.020*sin(atan(q.x,q.y+.3)*9.+q.z*4.)+.02*n3(q*5.),27.,q);',
  cap: 'float c=smax(ell(q-vec3(0,.66,-.12),vec3(.90,.60,.96)),.44-q.y,.04); c=smin(c,max(abs(scalp(q,.04))-.02,abs(q.y-.47)-.09),.05); U(c,20.,q); vec3 v=rx(q-vec3(0,.40,.70),.28); U(max(ell(v,vec3(.62,.30,.46)),abs(v.y)-.012)-.018,8.,v); U(cb(q-vec3(0,.58,.80),vec3(.12,.08,.02),.03),5.,q); U(smax(scalp(q,0.),above(q,.30,-.5),.04),21.,q);',
  // Not long out of the ore. Some of it is still on.
  grown: 'float g=scalp(q,.02), w=n3(q*4.+3.); U(max(abs(g)-.035-.05*n3(q*11.),.56-w+.35*smoothstep(-.1,.5,q.z)*step(q.y,.55)),13.,q); vec3 c=q-vec3(-.70,-.55,.10); U(length(c)-.10,5.,c); U(caps(c,vec3(0),vec3(-.5,-1.1,-.1),.055)+.010*sin(c.y*70.),8.,c);',
  bare: '',
};
const WEAR = {
  crew: 'U(shoulders(p,W),2.,p); U(tory(rx(p-vec3(0,-1.17,-.14),.16),.47,.10)+.006*sin(atan(p.x,p.z)*60.),2.,p);',
  collar: 'float s=shoulders(p,W), y=p.y+1.16, c=abs(length((p.xz+vec2(0,.17))*vec2(.95,1.))-.46+.30*y)-.035; U(s,2.,p); U(max(max(c,abs(y+.06*p.z)-.24),min(.06+.95*(y+.20)-abs(p.x),p.z))*.8-.012,2.,p); for(int i=0;i<3;i++) U(max(length(p.xy-vec2(0,-1.52-.20*float(i)))-.040,abs(s)-.030),5.,p); U(max(abs(p.x-.07)-.008,max(abs(s)-.012,-p.z)),11.,p);',
  straps: 'U(shoulders(p,W),2.,p); U(tory(rx(p-vec3(0,-1.17,-.14),.16),.46,.07),2.,p); vec3 c=vec3(abs(p.x),p.yz); U(max(abs(shoulders(p,W)-.04)-.03,abs(c.x-.50)-.12),3.,p); U(cb(c-vec3(.50,-1.66,.62),vec3(.15,.10,.03),.03),5.,p);',
  vest: 'U(shoulders(p,W),2.,p); U(tory(rx(p-vec3(0,-1.17,-.14),.16),.46,.08),2.,p); float s=abs(shoulders(p,W)-.05)-.035; U(max(s,.42-abs(p.x)-.2*(p.y+1.6)),27.,p); U(max(s-.012,abs(abs(p.x)-.80)-.09),18.,p);',
  quilt: 'float s=shoulders(p,W)-.05; U(s+.045*abs(sin(p.y*9.+.6*p.x)),2.,p); float r=length((p.xz+vec2(0,.16))*vec2(1.,.92)); U((max(abs(r-.52-.10*(p.y+1.15))-.09,abs(p.y+1.16)-.24)-.03)*.8,2.,p);',
  gown: 'U(shoulders(p,W)+.012*sin(p.x*13.+p.y*3.),18.,p); U(torz(rx(p-vec3(0,-1.34,.08),1.25),.50,.035),18.,p);',
};
const mask = 'float r=face(q,1.05,.4,.4,0.)-.07; r=smax(r,-(.62-length((q-vec3(0,-.45,.72))*vec3(1.05,1.25,.8))),.05); r=smax(smin(ell(q-vec3(0,-.38,.74),vec3(.36,.37,.30)),r+.05,.1),q.y+.02+.5*abs(q.x),.05); U(r,8.,q); vec3 m=ry(vec3(abs(q.x),q.yz)-vec3(.30,-.52,.88),.55); U(cyz(m,.17,.11)-.02,9.,m); U(cyz(m-vec3(0,0,.13),.12,.02),4.,m); U(max(abs(scalp(q,.03))-.02,abs(q.y+.05-.5*q.z)-.05),3.,q);';
const WALLS = {
  // Lines to measure them by, with a longer one at every foot.
  chart: { mark: '{ float k=q.y*5., f=abs(fract(k)-.5), whole=step(abs(mod(floor(k),5.)-1.),.1); float on=step(.44-.03*whole,f)*step(.35-.75*whole,abs(q.x)-.55); c=mix(c,vec3(.03),on*.85); }' },
  lockers: { glsl: 'vec3 w=p-vec3(-.12,0,-1.5); w.x=mod(w.x+.65,1.3)-.65; U(cb(w,vec3(.61,4.,.10),.04),28.,p);', mark: '{ float x=mod(q.x+.12+.65,1.3)-.65, y=fract(q.y*7.); c=mix(c,vec3(.010),step(abs(x),.34)*step(.62,y)*step(abs(q.y-1.05),.42)); c=mix(c,vec3(.010),step(.605,abs(x))); }' },
  stripes: { mark: '{ float on=step(.5,fract((q.x+q.y)*.95))*step(abs(q.y-.55),.62); c=mix(c,vec3(.34,.20,.045)*(.5+.8*big),step(abs(q.y-.55),.62)); c=mix(c,vec3(.022),on); }' },
  tiles: { mark: '{ vec2 t=abs(fract(q.xy*vec2(1.9,2.6)+vec2(step(1.,mod(q.y*2.6,2.))*.5,0.))-.5); c*=.88+.25*h21(floor(q.xy*vec2(1.9,2.6)+vec2(step(1.,mod(q.y*2.6,2.))*.5,0.))); c=mix(c,vec3(.035),step(.475,max(t.x,t.y))); }' },
  tallies: { mark: '{ vec2 t=vec2(mod(q.x+.2,.86)-.43,mod(q.y+.1,.62)-.31); float x=mod(t.x+.055,.11)-.055, id=floor((t.x+.055)/.11); float on=step(abs(x+.02*sin(t.y*9.+id*3.)),.014)*step(abs(id),1.6)*step(abs(t.y),.20); on=max(on,step(abs(t.y-.55*t.x),.014)*step(abs(t.x),.30)); c=mix(c,vec3(.42,.38,.30),on*.8*step(.36,n2(q.xy*6.))); }' },
  pipes: { glsl: 'for(int i=0;i<3;i++){ float x=i==0?-1.18:i==1?-.86:1.12; U(length(vec2(p.x-x,p.z+1.15))-(i==1?.085:.13),i==1?5.:4.,p); U(cyy(p-vec3(x,.75-.5*float(i),-1.15),i==1?.12:.18,.07),4.,p); }', mark: '' },
};
/** turn: yaw, pitch, roll. face: jaw, nose, jowls, corners of the mouth, eyes open. wide, thick: shoulders and neck. */
const proxy = ({ turn, face, head = 'bare', extra = '', wear, wall, wide = 0.95, thick = 0.32, brow = [0, 0.03], ear = 1, defs, ...light }) => ({ ...amber, keyColour: [1.8, 1.4, 1.0], ...light,
  defs: { ...defs, WALLMARK: WALLS[wall].mark },
  glsl: `${CLOTHES}
#define W ${f(wide)}
void part(vec3 p){ U(p.z+1.42,28.,p); ${WALLS[wall].glsl ?? ''} vec3 q=turned(p,${list(turn)}); person(q,${list(face)}); neck(p,${f(thick)}); brows(q,${list(brow)}); tag(q,${f(ear)}); { ${HEAD[head]} } { ${extra} } { ${WEAR[wear]} } }` });

const caldian = [
  proxy({ turn: [0.10, -0.02, 0.02], face: [0.88, 0.85, 0.0, 0.1, 0.095], head: 'crop', wear: 'crew', wall: 'chart', wide: 0.84, thick: 0.27, defs: { SKIN: [0.60, 0.43, 0.36], HAIR: [0.17, 0.075, 0.03], CLOTH: [0.11, 0.12, 0.10], WALL: [0.22, 0.21, 0.16], IRIS: [0.10, 0.15, 0.13], MARK: 'c=mix(c,vec3(.24,.11,.06),smoothstep(.66,.74,n3(q*21.))*(1.-smoothstep(.1,.35,abs(q.y+.12)))*.6);' } }),
  proxy({ turn: [-0.22, 0.05, -0.05], face: [1.16, 1.18, 0.75, -0.25, 0.050], head: 'knit', wear: 'quilt', wall: 'lockers', wide: 1.08, thick: 0.42, brow: [0.01, 0.045], ear: -1, defs: { SKIN: [0.21, 0.125, 0.085], HAIR: [0.16, 0.15, 0.14], PAINT: [0.25, 0.155, 0.05], CLOTH: [0.09, 0.085, 0.10], WALL: [0.09, 0.13, 0.12], AGE: '.8', IRIS: [0.05, 0.035, 0.025] } }),
  proxy({ turn: [0.26, 0.02, 0.05], face: [0.82, 1.05, -0.3, 0.55, 0.070], head: 'hardhat', wear: 'vest', wall: 'pipes', wide: 0.88, thick: 0.28, defs: { SKIN: [0.40, 0.25, 0.17], HAIR: [0.03, 0.025, 0.02], PAINT: [0.36, 0.135, 0.032], WALL: [0.15, 0.10, 0.075], IRIS: [0.06, 0.04, 0.025] } }),
  proxy({ turn: [-0.12, 0.07, 0.06], face: [0.94, 1.15, 0.45, 0.25, 0.055], head: 'kerchief', wear: 'collar', wall: 'tiles', wide: 0.92, brow: [0.02, 0.022], defs: { SKIN: [0.46, 0.31, 0.21], HAIR: [0.36, 0.34, 0.31], PAINT: [0.075, 0.12, 0.14], CLOTH: [0.12, 0.085, 0.07], WALL: [0.25, 0.25, 0.19], AGE: '1.', IRIS: [0.07, 0.08, 0.05] } }),
  proxy({ turn: [0.16, 0.06, -0.03], face: [1.20, 1.0, 0.2, -0.1, 0.062], head: 'welder', wear: 'straps', wall: 'stripes', wide: 1.10, thick: 0.44, defs: { SKIN: [0.145, 0.088, 0.062], HAIR: [0.02, 0.018, 0.016], PAINT: [0.13, 0.17, 0.18], CLOTH: [0.11, 0.095, 0.085], WALL: [0.12, 0.11, 0.09], IRIS: [0.04, 0.03, 0.02] } }),
  proxy({ turn: [-0.06, -0.03, 0.0], face: [0.80, 0.80, -0.2, -0.45, 0.112], head: 'defenders', wear: 'crew', wall: 'tallies', wide: 0.82, thick: 0.26, brow: [-0.035, 0.020], defs: { SKIN: [0.62, 0.47, 0.41], HAIR: [0.27, 0.20, 0.11], PAINT: [0.52, 0.10, 0.04], CLOTH: [0.075, 0.09, 0.115], WALL: [0.10, 0.085, 0.075], IRIS: [0.16, 0.22, 0.26] } }),
  proxy({ turn: [0.20, 0.02, 0.10], face: [1.05, 1.10, 0.15, -0.3, 0.060], head: 'bandage', wear: 'gown', wall: 'tiles', wide: 1.0, thick: 0.36, defs: { SKIN: [0.37, 0.235, 0.165], HAIR: [0.05, 0.04, 0.03], WALL: [0.20, 0.27, 0.23], AGE: '.4', IRIS: [0.05, 0.04, 0.03] } }),
  proxy({ turn: [-0.34, -0.04, 0.03], face: [0.90, 0.95, 0.05, 0.3, 0.080], head: 'bun', wear: 'straps', wall: 'lockers', wide: 0.86, thick: 0.28, brow: [-0.01, 0.026], ear: 1, defs: { SKIN: [0.29, 0.175, 0.115], HAIR: [0.035, 0.022, 0.018], PAINT: [0.45, 0.11, 0.05], CLOTH: [0.13, 0.11, 0.065], WALL: [0.15, 0.065, 0.045], IRIS: [0.06, 0.035, 0.02] } }),
  proxy({ turn: [0.08, 0.03, -0.02], face: [1.0, 1.0, 0.0, 0.0, 0.085], head: 'crop', extra: mask, wear: 'collar', wall: 'pipes', wide: 0.96, brow: [0.012, 0.035], defs: { SKIN: [0.50, 0.34, 0.25], HAIR: [0.10, 0.055, 0.03], PAINT: [0.30, 0.24, 0.08], CLOTH: [0.10, 0.10, 0.08], WALL: [0.12, 0.13, 0.10], IRIS: [0.09, 0.12, 0.07] } }),
  proxy({ turn: [0.30, 0.09, -0.05], face: [0.96, 1.08, 0.3, -0.15, 0.058], head: 'hood', wear: 'crew', wall: 'chart', wide: 0.98, keyColour: [1.15, 1.35, 1.25], defs: { SKIN: [0.53, 0.38, 0.31], HAIR: [0.12, 0.11, 0.10], PAINT: [0.20, 0.115, 0.045], CLOTH: [0.10, 0.085, 0.06], WALL: [0.13, 0.16, 0.15], AGE: '.6', IRIS: [0.13, 0.15, 0.15] } }),
  proxy({ turn: [-0.18, -0.06, -0.03], face: [1.08, 0.92, 0.55, -0.35, 0.068], head: 'cap', wear: 'collar', wall: 'stripes', wide: 1.02, thick: 0.37, brow: [0.02, 0.034], ear: -1, defs: { SKIN: [0.30, 0.19, 0.13], HAIR: [0.03, 0.025, 0.022], PAINT: [0.085, 0.095, 0.12], CLOTH: [0.085, 0.095, 0.12], WALL: [0.10, 0.10, 0.10], AGE: '.3', IRIS: [0.05, 0.04, 0.03] } }),
  proxy({ turn: [0.04, 0.12, -0.10], face: [0.90, 0.88, 0.05, 0.0, 0.012], head: 'grown', wear: 'gown', wall: 'tallies', wide: 0.88, thick: 0.28, brow: [0, 0.004], keyColour: [1.35, 1.45, 1.35], defs: { SKIN: [0.55, 0.42, 0.37], WALL: [0.13, 0.15, 0.14], VEINS: '1.8' } }),
];

// ---- Imperion's echoes: the same white mask every time, each worn or mended in its own way.

const ECHO = `${BODY}
float shell(vec3 q){ return mask(q,JAW,NOSE); }
/* Below zero inside a broken edge around c. */
float broken(vec3 q,vec3 c,float r){ vec3 v=q-c; float a=atan(v.x,v.y); return length(v*vec3(1.,.95,.8))-r*(.86+.30*abs(fract(a*1.114+.2)-.5)+.22*abs(fract(a*2.387)-.5)); }
/* A line of brass let into the mask, where x follows the given curve. */
void seam(vec3 q,float x,float from,float to){ U(max(max(abs(shell(q))-.014,abs(x)-.020),max(from-q.y,q.y-to))*.6,5.,q); }
`;
const NECK = {
  rings: 'stand(p);',
  bellows: 'U(cyy(p-vec3(0,-1.35,-.26),.30+.045*sin(p.y*42.),.70),8.,p); U(shoulders(p,.95)-.02,10.,p); U(tory(p-vec3(0,-1.42,-.22),.42,.06),5.,p);',
  post: 'U(cyy(p-vec3(0,-1.4,-.22),.060,.9),26.,p); U(cyy(p-vec3(0,-1.02,-.22),.12,.10),5.,p); U(caps(p,vec3(.12,-1.02,-.22),vec3(.34,-1.02,-.12),.030),5.,p); U(length(p-vec3(.36,-1.02,-.11))-.060,5.,p); float y=p.y+1.90; U(max(abs(length((p.xz+vec2(0,.22))*vec2(.60,1.))-(.44-.55*y))-.04,abs(y)-.36)*.7,10.,p);',
  cables: 'for(int i=0;i<5;i++){ float k=float(i), x=-.26+.13*k; U(caps(p,vec3(x*.8,-.55,-.2),vec3(x*1.5+.05*sin(k*4.),-1.25,-.12+.08*sin(k*2.)),.055),i==1?5.:8.,p); U(caps(p,vec3(x*1.5+.05*sin(k*4.),-1.25,-.12+.08*sin(k*2.)),vec3(x*3.2,-2.2,.1),.055),i==1?5.:8.,p); } U(shoulders(p,.90)+.10,10.,p);',
};
const behind = 'behind(q);';
/** turn, shape: jaw and nose. cut: what is broken out of the mask. extra: what is behind it or on it. */
const echo = ({ turn, shape, neck, cut = null, extra = behind, defs, ...light }) => ({ ...cold, ...light, defs: { JAW: f(shape[0]), NOSE: f(shape[1]), ...defs },
  glsl: `${ECHO}
void part(vec3 p){ vec3 q=turned(p,${list(turn)}); U(${cut ? `smax(shell(q),-(${cut}),.01)` : 'shell(q)'},10.,q+SEED); { ${extra} } { ${NECK[neck]} } }` });

const imperion = [
  echo({ turn: [-0.20, -0.12, 0.03], shape: [0.90, 0.90], neck: 'rings' }),
  // A lamp left on behind a hole in the brow.
  echo({ turn: [0.24, 0.04, -0.06], shape: [1.0, 1.0], neck: 'bellows', cut: 'broken(q,vec3(.40,.72,.45),.42)', extra: 'U(smax(ell(q-vec3(0,.12,-.16),vec3(.62,.72,.56)),-broken(q,vec3(.40,.72,.45),.44),.04),8.,q); U(length(q-vec3(.30,.60,.25))-.11,12.,q); U(torz(rx(q-vec3(.30,.50,.25),1.57),.10,.025),5.,q);', lamps: [{ at: [0.30, 0.62, 0.55], colour: [0.35, 0.75, 1.0] }] }),
  // Only half of it was found.
  echo({ turn: [-0.12, 0.06, 0.05], shape: [0.94, 1.05], neck: 'cables', cut: '-(q.x*.9-.25*q.y-.10+.13*abs(fract(q.y*2.3)-.5)+.09*abs(fract(q.y*5.1+.3)-.5))', extra: 'U(ell(q-vec3(-.06,.10,-.10),vec3(.60,.70,.52)),8.,q); for(int i=0;i<5;i++){ float k=float(i); U(caps(q,vec3(.10,.52-.22*k,.42),vec3(.46+.05*sin(k*3.),.46-.24*k,.20),.022),i==2?5.:26.,q); U(length(q-vec3(.46+.05*sin(k*3.),.46-.24*k,.20))-.045,5.,q); }', back: [0.045, 0.085, 0.095] }),
  // A voice for announcements, through a brass grille.
  echo({ turn: [0.16, -0.02, 0.0], shape: [1.04, 0.92], neck: 'rings', cut: '(length(q.xy-vec2(0,-.50))-.27)', extra: `${behind} vec3 g=q-vec3(0,-.50,.70); U(torz(g,.27,.045),5.,g); U(cyz(g+vec3(0,0,.10),.26,.02),11.,g); for(int i=0;i<5;i++) U(max(abs(g.y+.18-.09*float(i))-.020,max(length(g.xy)-.27,abs(g.z)-.02)),5.,g);` }),
  // One eye for the weather.
  echo({ turn: [-0.30, 0.03, -0.04], shape: [0.92, 0.95], neck: 'post', extra: `${behind} vec3 e=q-vec3(.29,.06,.72); U(max(cyz(e,.225,.16),-cyz(e-vec3(0,0,.12),.170,.10)),5.,e); U(ell(e-vec3(0,0,.05),vec3(.175,.175,.09)),8.,e); U(length(e-vec3(0,0,.115))-.035,12.,e); for(int i=0;i<6;i++){ float a=1.047*float(i); U(length(e-vec3(.198*sin(a),.198*cos(a),.16))-.020,26.,e); }` }),
  // Dropped once, and put together again with brass.
  echo({ turn: [0.10, 0.02, 0.07], shape: [0.98, 0.98], neck: 'bellows', extra: `${behind} seam(q,q.x+.16-.35*q.y+.07*sin(q.y*9.),-.95,.96); seam(q,q.x-.46+.50*q.y+.05*sin(q.y*13.),-.62,.55); seam(q,(q.y+.24-.30*q.x+.05*sin(q.x*11.)),-.62,.10); seam(q,q.x+.52+.30*q.y+.05*sin(q.y*15.),-.10,.80);`, defs: { GLAZE: [1.06, 1.0, 0.92] } }),
  // Hanging by its cables.
  echo({ turn: [0.20, 0.22, 0.42], shape: [0.92, 1.0], neck: 'cables', key: [-0.3, 0.9, 0.45], back: [0.040, 0.060, 0.090], defs: { GLAZE: [0.86, 0.92, 0.98] } }),
  // A tide gauge: the marks show how high the water came.
  echo({ turn: [-0.05, -0.04, -0.03], shape: [0.96, 0.88], neck: 'rings', extra: `${behind} float m=abs(shell(q))-.007; for(int i=0;i<9;i++){ float y=-.70+.18*float(i); U(max(m,max(abs(q.y-y)-.016,abs(q.x+.30)-(i==4?.75:mod(float(i),2.)<.5?.26:.15)))*.7,27.,q); } U(max(m-.001,abs(q.y+.02+.02*sin(q.x*7.))-.055)*.7,27.,q);`, defs: { PAINT: [0.05, 0.16, 0.24] } }),
  // It stood in the sea for a long time.
  echo({ turn: [0.28, 0.05, -0.08], shape: [1.02, 1.05], neck: 'post', extra: `${behind} float d=shell(q); for(int j=0;j<2;j++){ vec2 u=q.xy*(j==0?5.2:7.7)+float(j)*3.3, id=floor(u); vec2 h=h22(id+7.); vec2 l=(u-id-.5-.28*(h-.5))/(j==0?5.2:7.7); float R=(.055+.045*h.x)*(j==0?1.:.65), on=step(.42+.55*smoothstep(-.1,.45,q.y-.5*q.x),h21(id+3.)); float b=max(length(l)-R+.55*d,max(d-.075,-d-.02)); b=max(b,-(length(l)-R*.42)); U((on>.5?b:max(d,.10))*.55,15.,q); }`, back: [0.045, 0.095, 0.090], defs: { GLAZE: [0.80, 0.90, 0.82] } }),
  // Cups to count the wind with.
  echo({ turn: [-0.16, 0.04, 0.0], shape: [0.88, 0.85], neck: 'rings', extra: `${behind} vec3 a=q-vec3(0,1.28,-.05); U(caps(a,vec3(0,-.42,0),vec3(0,.06,0),.030),5.,a); U(length(a-vec3(0,.06,0))-.060,5.,a); for(int i=0;i<3;i++){ float t=.45+2.094*float(i); vec3 e=vec3(sin(t)*.62,.06,cos(t)*.62), c=a-e; U(caps(a,vec3(0,.06,0),e,.018),26.,a); vec3 n=vec3(cos(t),0,-sin(t)); U(max(abs(length(c)-.17)-.014,dot(c,n)),i==0?27.:10.,c); }`, defs: { PAINT: [0.50, 0.07, 0.04] } }),
  // From a programme for children.
  echo({ turn: [0.08, 0.02, -0.14], shape: [0.80, 0.55], neck: 'post', extra: `${behind} vec3 a=vec3(abs(q.x),q.yz); float m=abs(shell(q))-.007; U(max(m,length(a.xy-vec2(.41,-.24))-.125)*.7,27.,q); U(max(m,length((a.xy-vec2(.0,-.49))*vec2(.62,1.))-.085)*.7,27.,q); for(int i=0;i<3;i++) U(max(m,caps(vec3(a.xy,0),vec3(.29+.10*(float(i)-1.),-.07,0),vec3(.29+.15*(float(i)-1.),-.15,0),.011))*.7,11.,q); U(max(abs(ell(q-vec3(0,.28,-.12),vec3(.76,.83,.89)))-.02,abs(q.y-.62)-.05),27.,q);`, keyColour: [1.12, 1.08, 1.05], back: [0.075, 0.080, 0.115], defs: { PAINT: [0.46, 0.10, 0.08] } }),
  // Nobody has decided whose face this one gets.
  echo({ turn: [0.14, -0.05, 0.04], shape: [0.96, 0.9], neck: 'bellows', cut: '-1.', extra: `float d=ell(q-vec3(0,.16,-.06),vec3(.74,.90,.86)); d=smin(d,ell(q-vec3(0,-.42,.10),vec3(.47,.50,.60)),.40); vec3 l=q-vec3(0,-.46,.66); d=smin(d,ell(l,vec3(.17,.045,.08)),.05); d=smin(d,ell(l+vec3(0,.10,.01),vec3(.14,.05,.08)),.06); d=smax(d,-(length(vec2(max(abs(l.x)-.16,0.),length(vec2(l.y+.052,min(l.z-.05,0.)))))-.012),.02); U(d,10.,q+SEED); U(max(abs(d)-.010,abs(q.x)-.008+step(q.y,.02)),11.,q); U(max(abs(d)-.010,max(abs(q.y-.06)-.008,abs(q.x)-.40)),11.,q);` }),
];

// ---- The Hiveswarm's rhythms: whatever the body has grown to knock with, or to listen.

const INSECT = `${GROWTH}
/* A wet eye with a lid around it. */
void eye(vec3 p,vec3 at,float r){ vec3 q=p-at; U(length(q)-r,33.,q); U(max(length(q)-r*1.17,q.z-r*.30+.25*r*sin(q.x*9.+at.y*5.)),14.,p); }
void feeler(vec3 p,vec3 a,vec3 k,vec3 b,float r){ U(smin(caps(p,a,k,r),caps(p,k,b,r*.62),.08)+.16*r*sin(length(p-a)*44.),29.,p); }
/* A string of slime with a drop at the end of it. */
void slime(vec3 p,vec3 a,vec3 b,float r){ float t=clamp(dot(p-a,b-a)/dot(b-a,b-a),0.,1.); U((length(p-a-(b-a)*t)-r*(.22+.78*pow(abs(2.*t-1.),3.)))*.8,32.,p); U(ell(p-b,vec3(r*1.25,r*1.9,r*1.25)),32.,p); }
/* One of a pair of jaws that close sideways, with teeth along the inside. */
void jaw(vec3 p,float side,float open,float s){ vec3 q=p; q.x*=side; q=rz(q-vec3(.72,-.10,.25),-open)/s; float d=1e5; vec3 a=vec3(0,.12,0); for(int i=1;i<6;i++){ float t=float(i)/5.; vec3 b=vec3(.34*sin(t*3.0)-.62*t*t,-1.02*t,.42*sin(t*2.2)); d=smin(d,caps(q,a,b,.20-.145*t),.06); if(i>1){ vec3 e=b+vec3(-.20+.06*t,-.03,.05); U(caps(q,b,e,.052*(1.25-.6*t))*s*.9,15.,q); } a=b; } U((d+.010*sin(q.y*26.))*s*.9,29.,q); }
`;
const BEHIND = {
  flesh: 'U(ell(p-vec3(0,-.1,-1.75),vec3(2.3,2.5,.8))+flesh(p)*1.6,14.,p);',
  slates: 'plates(p-vec3(0,.05,-1.0),.95,.0); U(ell(p-vec3(0,0,-2.0),vec3(2.,2.,.6))+flesh(p),14.,p);',
  // Down a gullet with rings in it.
  gullet: '{ float r=length(p.xy*vec2(1.,.86)-vec2(0,.03)); U(max((1.62+.34*p.z+.08*sin(p.z*10.+2.*n3(p*2.))-r)*.7-.05*n3(p*3.),p.z+.45),14.,p); U(p.z+3.2,14.,p); }',
  // Cells, some of them taken.
  comb: '{ vec2 u=p.xy*vec2(1.,1.1547)*1.75; vec2 a=mod(u,vec2(1.,2.))-vec2(.5,1.), b=mod(u-vec2(.5,1.),vec2(1.,2.))-vec2(.5,1.); vec2 c=(dot(a,a)<dot(b,b)?a:b)/1.75; float hole=hexz(vec3(c.yx,0.),.225,9.); U(max(p.z+1.05-.25*n2(p.xy*1.3),-hole)*.7,29.,p); U(p.z+1.42-.55*smoothstep(.5,.9,h21(floor(p.xy*1.9+3.)))*exp(-dot(c,c)*22.),14.,p); }',
};
/** body: the shapes. behind: one of the walls above. */
const rhythm = ({ body, behind = null, ...light }) => ({ ...wet, keyColour: [1.55, 1.3, 1.05], ...light, glsl: `${INSECT}\nvoid part(vec3 p){ ${BEHIND[behind] ?? ''} ${body} }` });

const hive = [
  // Jaws, and too many eyes above them.
  rhythm({ behind: 'slates', defs: { FLESH: [0.85, 0.72, 0.62] }, body: `float d=ell(p-vec3(0,.42,-.25),vec3(1.05,1.0,.85)); d=smin(d,ell(vec3(abs(p.x)-.62,p.y+.05,p.z-.05),vec3(.36,.38,.36)),.25); d=smax(d,-ell(p-vec3(0,-.42,.55),vec3(.44,.40,.6)),.12); U(d+.03*sin(p.y*16.+3.*n3(p*3.))*smoothstep(.3,1.,p.y),29.,p); U(ell(p-vec3(0,-.42,.05),vec3(.45,.42,.2)),17.,p); teeth(p-vec3(0,-.40,0),.36,.38,11.,.20,.3);
    eye(p,vec3(-.40,.52,.42),.235); eye(p,vec3(.40,.52,.42),.235); eye(p,vec3(-.16,.92,.42),.125); eye(p,vec3(.16,.92,.42),.125); eye(p,vec3(-.74,.72,.20),.13); eye(p,vec3(.74,.72,.20),.13); eye(p,vec3(-.10,.30,.60),.075); eye(p,vec3(.12,.27,.60),.075);
    jaw(p,1.,.10,1.15); jaw(p,-1.,.16,1.15); feeler(p,vec3(.35,1.25,.2),vec3(.72,1.75,.5),vec3(1.5,1.55,.7),.075); feeler(p,vec3(-.35,1.25,.2),vec3(-.60,1.80,.5),vec3(-1.35,1.30,.8),.075); slime(p,vec3(-.10,-.70,.62),vec3(-.13,-1.42,.72),.050); slime(p,vec3(.12,-.72,.62),vec3(.13,-1.12,.70),.038);` }),
  // A drum of skin, held tight by the legs around it.
  rhythm({ behind: 'gullet', defs: { FLESH: [0.80, 0.62, 0.66] }, body: `float r=length(p.xy-vec2(0,.05)), a=atan(p.x,p.y-.05); U(max(r-1.0,abs(p.z-.10+.10*exp(-r*r*6.)+.018*sin(a*18.)*smoothstep(.2,.9,r)-.012*sin(r*34.))-.03)*.7,31.,p); U(torz(p-vec3(0,.05,.10),1.03,.115)+.02*sin(a*31.),14.,p); for(int j=0;j<10;j++){ float t=float(j)*.6283+.3; vec2 v=vec2(sin(t),cos(t)); vec3 o=vec3(0,.05,0); leg(p,o+vec3(v*2.1,-.3),o+vec3(v*1.38,.72+.06*sin(t*5.)),o+vec3(v*.86,.24),.085); }
    feeler(p,vec3(.9,2.0,.4),vec3(.55,1.0,1.0),vec3(.16,.25,.62),.085); U(ell(p-vec3(.12,.18,.52),vec3(.19,.17,.17))+.02*n3(p*9.),15.,p); eye(p,vec3(-1.22,-1.22,.35),.17); eye(p,vec3(-.92,-1.42,.42),.11); eye(p,vec3(1.18,-1.34,.35),.14);`, lamps: [{ at: [0, 0, -0.4], colour: [1.6, 0.5, 0.14] }] }),
  // An ear with something living in it.
  rhythm({ behind: 'flesh', defs: { FLESH: [0.95, 0.80, 0.70] }, body: `vec3 q=rz(p-vec3(0,.10,0),.10); vec3 h=q*vec3(1.32,1.,1.); float n=.03*n3(q*5.); float lobe=ell(q-vec3(-.12,-1.05,.12),vec3(.40,.42,.22)); float rim=max(torz(h-vec3(0,.05,.18+.10*q.x),1.02,.155),-.75-q.y-.6*q.x); float d=smin(rim,lobe,.25); d=smin(d,ell(q-vec3(0,.0,-.12),vec3(.82,1.05,.26)),.18); d=smin(d,torz((q-vec3(.06,.05,.18))*vec3(1.35,1.,1.),.60,.115),.12); d=smax(d,-ell(q-vec3(.10,-.12,.34),vec3(.33,.43,.62)),.12); U(d+n,14.,q); U(ell(q-vec3(.10,-.12,-.18),vec3(.42,.52,.2)),11.,q);
    eye(q,vec3(.02,.02,.16),.115); eye(q,vec3(.21,-.10,.14),.10); eye(q,vec3(.05,-.22,.18),.125); eye(q,vec3(.20,-.34,.14),.075); eye(q,vec3(.17,.12,.13),.065); for(int i=0;i<5;i++){ float k=float(i), t=2.0+.42*k; leg(p,vec3(-1.05,.75-.42*k,-.3),vec3(-1.36-.05*k,.85-.52*k,.45),vec3(-.80,.62-.40*k,.42),.062); leg(p,vec3(1.05,.75-.42*k,-.3),vec3(1.38+.04*k,.90-.52*k,.45),vec3(.86,.66-.40*k,.40),.062); } feeler(q,vec3(.12,-.18,.1),vec3(.25,-.62,.80),vec3(.62,-1.35,.72),.042); feeler(q,vec3(.06,-.2,.1),vec3(-.12,-.66,.85),vec3(.10,-1.50,.80),.038);` }),
  // A clutch, about to knock back.
  rhythm({ behind: 'comb', defs: { FLESH: [0.70, 0.62, 0.45] }, body: `for(int i=0;i<8;i++){ float k=float(i), t=k*1.0472+.2; vec3 c=i==0?vec3(-.03,.05,.42):i==7?vec3(1.10,-1.25,.05):vec3(.97*sin(t),.05+1.02*cos(t),.05+.10*sin(k*3.)); float R=i==0?.56:i==7?.40:.47+.05*sin(k*5.); vec3 q=p-c; float d=ell(q,vec3(R,R*1.08,R)); float b=.02*n3(q*8.); U(d+b,30.,rz(q/R,k*2.1)); U(smax(d-.035,.30*R+q.z-.12*n3(p*6.),.06),14.,p); } slime(p,vec3(-.30,-.30,.92),vec3(-.36,-1.05,.85),.055); slime(p,vec3(.42,.40,.72),vec3(.62,-.10,.78),.04); slime(p,vec3(-.72,.62,.42),vec3(-.80,.02,.60),.036); eye(p,vec3(-1.28,-1.35,.10),.13); eye(p,vec3(1.38,.10,.0),.10);`, lamps: [{ at: [0, 0, -0.5], colour: [1.8, 0.6, 0.16] }] }),
  // A mouth that runs the wrong way.
  rhythm({ defs: { FLESH: [0.78, 0.58, 0.55] }, body: `float w=.27+.10*sin(p.y*2.+1.); vec3 q=p; q.x+=.10*sin(p.y*2.3); float d=ell(q-vec3(0,.05,-.45),vec3(1.30,1.95,.95))+flesh(p)*.7; float slit=length(vec2(max(abs(q.x)-.02,0.),max(abs(q.y-.05)-1.12,0.)))-w*(1.-smoothstep(.6,1.2,abs(q.y-.05))*.6); d=smin(d,max(abs(slit-.02)-.10,abs(q.z-.42)-.10)-.04,.16); d=smax(d,-max(slit,-(q.z+.55)),.07); U(d,14.,p); U(max(slit-.05,abs(q.z+.42)-.05),17.,p); float y=mod(q.y+.09,.18)-.09, id=floor((q.y+.09)/.18); for(int j=0;j<2;j++){ float e=j==0?-1.:1.; vec3 a=vec3(e*(w+.08),(j==0?.045:-.045),.44), b=vec3(-e*.05,(j==0?.02:-.02)+.03*sin(id*5.),.58); vec3 t=vec3(q.x,y,q.z); float k=clamp(dot(t-a,b-a)/dot(b-a,b-a),0.,1.); U(max(length(t-a-(b-a)*k)-.052*(1.-.75*k),abs(q.y-.05)-1.05)*.7,15.,q); }
    for(int i=0;i<5;i++){ float k=float(i); eye(p,vec3(-.72-.10*sin(k*1.2),1.05-.48*k,.36-.05*abs(k-2.)),.115-.012*abs(k-1.5)); eye(p,vec3(.76+.08*sin(k*1.4+1.),.98-.48*k,.34-.05*abs(k-2.)),.10+.02*sin(k*2.)); } plates(p-vec3(0,.05,-.7),1.05,.0); slime(p,vec3(-.05,-.75,.62),vec3(-.08,-1.50,.72),.050);` }),
  // A tongue, wound up until something moves.
  rhythm({ behind: 'flesh', defs: { FLESH: [0.62, 0.66, 0.42] }, body: `vec3 q=p-vec3(.05,-.12,.30); float r=length(q.xy), a=atan(q.y,q.x), turns=(r-.10-.0382*a)/.24, id=clamp(floor(turns+.5),0.,4.); float w=id+a/6.28318, mid=.10+.24*w, R=.060+.020*w; float d=length(vec2(r-mid,q.z+.05*w-.15))-R-.012*sin(6.28318*w*(10.+4.*w)); U(d*.8,29.,q); 
    float d2=ell(p-vec3(-.1,1.35,-.15),vec3(1.0,.55,.6)); U(d2+flesh(p)*.6,14.,p); eye(p,vec3(-.55,1.30,.36),.27); eye(p,vec3(.42,1.32,.36),.27); eye(p,vec3(-.08,1.52,.40),.10); eye(p,vec3(-.06,1.26,.45),.075); U(smin(caps(p,vec3(-1.11,-.12,.25),vec3(-1.00,.62,.28),.150),caps(p,vec3(-1.00,.62,.28),vec3(-.25,1.05,.36),.17),.1)+.014*sin(p.y*34.),29.,p); for(int i=0;i<6;i++){ float k=float(i); leg(p,vec3(-1.5+.6*k,-2.2,-.2),vec3(-1.3+.52*k,-1.42+.08*sin(k*3.),.55),vec3(-1.05+.42*k,-1.62,.80),.075); } slime(p,vec3(-.42,.92,.42),vec3(-.50,.30,.62),.036);` }),
  // A bell, hung from hooks, that drips.
  rhythm({ behind: 'slates', defs: { FLESH: [0.52, 0.42, 0.38] }, body: `vec3 q=rz(p-vec3(0,.0,.05),.10); float a=atan(q.x,q.z), y=q.y; float R=.34+.30*(1.-smoothstep(.35,1.05,y))+.12*(1.-smoothstep(-.6,.2,y))+.26*(1.-smoothstep(-.88,-.45,y)); R+=.045*sin(a*13.+2.*n3(q*3.))*(1.-smoothstep(-.2,.9,y))+.05*sin(a*7.)*(1.-smoothstep(-.9,-.5,y)); float r=length(q.xz); float d=max(abs(r-R)-.05,max(y-1.02,-.90-y)); d=smin(d,ell(q-vec3(0,1.02,0),vec3(.38,.20,.38)),.12); U(d*.62-.02-.016*pow(abs(sin(a*6.5+2.*n3(q*2.))),6.),14.,q); U(max(r-.62,abs(y+.60)-.03),17.,q); U(caps(q,vec3(0,-.2,.05),vec3(.10,-1.12,.12),.060),14.,q); U(ell(q-vec3(.11,-1.22,.13),vec3(.20,.24,.20))+.03*n3(q*8.),15.,q);
    for(int i=0;i<4;i++){ float k=float(i), e=mod(k,2.)<.5?-1.:1.; leg(p,vec3(e*(1.1+.3*step(1.5,k)),2.1,-.4),vec3(e*(.78+.32*step(1.5,k)),1.52-.35*step(1.5,k),.55),vec3(e*.26,1.14-.22*step(1.5,k),.40),.085); } for(int i=0;i<9;i++){ float t=-1.4+.35*float(i); vec3 v=vec3(sin(t),0,cos(t)); U(caps(q,v*.90+vec3(0,-.86,0),v*.84+vec3(0,-1.10-.05*sin(t*9.),0),.050),15.,q); } for(int i=0;i<11;i++){ float k=float(i), t=.30+.40*h11(k*2.3)+.25*sin(k*2.), y=.62-.115*k, R2=.38+.30*(1.-smoothstep(.35,1.05,y))+.10*(1.-smoothstep(-.6,.2,y)); eye(q,vec3(sin(t)*R2,y,cos(t)*R2),.055+.085*h11(k*7.+2.)); } slime(p,vec3(-.52,-.90,.72),vec3(-.55,-1.50,.75),.05); slime(p,vec3(.62,-.86,.55),vec3(.66,-1.25,.62),.042);`, lamps: [{ at: [0, -0.7, 0.1], colour: [1.3, 0.35, 0.10] }] }),
  // Two eyes made of eyes.
  rhythm({ behind: 'gullet', defs: { FLESH: [0.75, 0.55, 0.40] }, body: `float d=ell(p-vec3(0,.0,-.30),vec3(.80,1.25,.75)); U(d+.03*sin(p.y*20.),29.,p); for(int j=0;j<2;j++){ float e=j==0?-1.:1.; vec3 q=ry(p-vec3(e*.62,.42,.02),e*-.35); q=rz(q,e*.22); vec3 u=normalize(q/vec3(.62,.80,.55)); vec2 g=vec2(atan(u.x,u.z),asin(u.y))*7.5; g.x*=cos(u.y*.9); g.x+=.5*step(1.,mod(floor(g.y),2.)); vec2 c=fract(g)-.5; U((ell(q,vec3(.60,.78,.52))-.050*(1.-smoothstep(.05,.62,length(c))))*.75,33.,q); U(max(ell(q,vec3(.66,.84,.56)),q.z-.10),14.,q); }
    float m=ell(p-vec3(0,-.85,.35),vec3(.34,.42,.40)); m=smin(m,ell(vec3(abs(p.x)-.20,p.y+1.18,p.z-.52),vec3(.24,.17,.24)),.12); U(m+.016*sin(p.y*42.)+.012*sin(p.x*30.),14.,p); for(int i=0;i<9;i++){ float k=float(i)-4.; U(caps(p,vec3(k*.075,-.35-.02*k*k*.3,.42),vec3(k*.17,-.62+.03*k*k*.3,.95),.013),15.,p); } feeler(p,vec3(-.10,1.05,.3),vec3(-.22,1.35,.8),vec3(-.75,1.80,.9),.052); feeler(p,vec3(.10,1.05,.3),vec3(.24,1.38,.8),vec3(.60,1.85,.9),.052); slime(p,vec3(-.16,-1.30,.70),vec3(-.18,-1.75,.74),.045); slime(p,vec3(.20,-1.30,.70),vec3(.21,-1.55,.74),.036);` }),
  // It sleeps wound around itself.
  rhythm({ behind: 'flesh', defs: { FLESH: [0.55, 0.40, 0.45] }, body: `vec3 q=p-vec3(0,.05,.10); float r=length(q.xy), a=atan(q.y,q.x), pitch=.66; float id=clamp(floor((r-.55)/pitch-a/6.28318+.5),0.,2.); float w=id+a/6.28318, mid=.55+pitch*w, seg=w*26., z=q.z+.10*w; float puff=sqrt(abs(sin(seg*1.5708))); float d=length(vec2(r-mid,z*1.1))-(.120+.065*puff); U(d*.7,29.,q); 
    float s=(fract(seg*.5)-.5), tick=s*12.566*mid/26.; float out_=abs(r-mid); U(max(length(vec2(tick+.05*sin(out_*12.),z-.20+out_*.7))-.034+.06*out_,out_-.33)*.5,15.,q); vec3 h=p-vec3(.10,.10,.42); U(ell(h,vec3(.40,.43,.34)),29.,h); eye(p,vec3(-.08,.24,.70),.125); eye(p,vec3(.28,.24,.70),.125); eye(p,vec3(.04,.42,.62),.06); eye(p,vec3(.17,.42,.62),.06); for(int i=0;i<2;i++){ float e=i==0?-1.:1.; vec3 a=vec3(.10+e*.28,-.14,.60), k=vec3(.10+e*.33,-.42,.86), t=vec3(.10+e*.05,-.52,.92); U(caps(p,a,k,.085),29.,p); U(smin(caps(p,k,t,.040),length(p-k)-.07,.05),15.,p); feeler(p,vec3(.10+e*.16,.42,.55),vec3(.10+e*.42,.72,.95),vec3(.10+e*.95,.62,1.0),.038); }` }),
  // Two legs that it rubs together.
  rhythm({ behind: 'comb', defs: { FLESH: [0.72, 0.60, 0.45] }, body: `vec3 b=p-vec3(0,-1.35,-.05); U(ell(b,vec3(1.15,.75,.70))+.035*sin(b.x*14.),31.,p); for(int j=0;j<2;j++){ float e=j==0?-1.:1.; vec3 a=vec3(e*1.0,-1.55,.15), k=vec3(e*1.12,1.35,.20+.22*float(j)), t=vec3(-e*.72,-.62,.45+.25*float(j)); float u=clamp(dot(p-a,k-a)/dot(k-a,k-a),0.,1.); U(length(p-a-(k-a)*u)-(.26-.13*u)+.012*sin(u*70.),29.,p); U(length(p-k)-.185,14.,p); vec3 g=t-k; float v=clamp(dot(p-k,g)/dot(g,g),0.,1.); vec3 q=p-k-g*v; U(length(q)-(.125-.045*v),29.,p); vec3 n=normalize(vec3(-g.y*-e,g.x*-e,0.)); float c=(fract(v*13.)-.5)*length(g)/13.; float h=dot(q,-n); U((length(vec3(c,q.z,max(abs(h-.16)-.11,0.)))-.045+.10*max(h-.08,0.))*.6+step(v,.03),15.,p); U(caps(p,t,t+vec3(-e*.22,-.10,.10),.045),15.,p); }
    eye(p,vec3(-.34,-.98,.60),.17); eye(p,vec3(.30,-.96,.60),.19); eye(p,vec3(-.02,-.86,.58),.09); eye(p,vec3(-.62,-1.05,.46),.09); eye(p,vec3(.62,-1.06,.48),.08); slime(p,vec3(0,-1.28,.68),vec3(.02,-1.75,.74),.045);` }),
  // It has seen you.
  rhythm({ defs: { FLESH: [0.66, 0.54, 0.60] }, body: `float d=ell(p-vec3(0,.05,-.75),vec3(1.75,2.0,.85))+flesh(p); d=smax(d,-ell(p-vec3(0,.08,.25),vec3(.98,1.12,.72)),.16); U(d,14.,p); U(ell(p-vec3(0,.08,-.45),vec3(1.0,1.15,.35)),14.,p); for(int i=0;i<26;i++){ float k=float(i), a=k*2.39996, R=.198*sqrt(k); float s=(i==0?.31:.115+.115*h11(k*3.7+1.))*(k<7.?1.1:1.); if(i>0) R+=.16; vec3 c=vec3(R*cos(a)*.92,.08+R*sin(a)*1.05,.02+.10*h11(k)-.10*R); vec3 q=p-c; U(length(q)-s,33.,q); }
    for(int i=0;i<14;i++){ float a=float(i)*.4488+.1; vec3 v=vec3(sin(a),cos(a)*1.12,0); U(caps(p,v*1.10+vec3(0,.08,.02),v*(1.42+.14*sin(a*7.))+vec3(0,.08,.62),.026),15.,p); } slime(p,vec3(.10,-.92,.16),vec3(.12,-1.55,.42),.055); slime(p,vec3(-.32,-.86,.16),vec3(-.36,-1.25,.42),.040);` }),
  // Pale, blind and hungry.
  rhythm({ defs: { FLESH: [0.80, 0.60, 0.50] }, body: `vec3 q=p-vec3(0,.12,0); float z=q.z, r=length(q.xy*vec2(1.,1.04)); float R=1.02-.20*smoothstep(-.2,.7,z)+.075*abs(sin(z*6.5+.8)); float d=smax(r-R,z-.62,.22); d=smax(d,-(length(vec3(q.xy,(z-.75)*.8))-.62),.12); U(d*.75+.012*n3(q*8.),31.,q); U(max(r-.62,abs(z+.02)-.04),17.,q); teeth(q,.60,.52,17.,.26,.55); teeth(q,.50,.32,13.,.24,.45); teeth(q,.40,.14,9.,.22,.35); for(int i=0;i<9;i++){ float a=float(i)*.698+.35; vec3 v=vec3(sin(a),cos(a),0); U(length(q-v*.88-vec3(0,0,.50))-.060,33.,q-v*.88-vec3(0,0,.50)); } plates(q-vec3(0,0,-.55),1.12,.0); for(int i=0;i<6;i++){ float k=float(i)-2.5; leg(p,vec3(k*.42,-1.05,.15),vec3(k*.52,-1.30-.05*abs(k),.95),vec3(k*.40,-1.62,.80),.070); } slime(p,vec3(-.12,-.45,.62),vec3(-.14,-1.12,.92),.050); slime(p,vec3(.20,-.42,.62),vec3(.22,-.82,.88),.036);` }),
];

export const ordinary = { ...numbered('caldian', caldian), ...numbered('hive', hive), ...numbered('imperion', imperion) };

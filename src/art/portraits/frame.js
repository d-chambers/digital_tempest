// Draws a portrait of a pilot: a distance function lit like a small stage.
// Those with a name are in caldian.js, hive.js and imperion.js, and those without in ordinary.js. Each gives:
//   glsl    `void part(vec3 p)`, built from the shapes below. The head is about 1 in radius around the origin,
//           x to the right, y up, z toward the viewer; the picture shows about 1.55 to each side and 1.95 up and down.
//   key, keyColour, rim, back   the main light, the light from behind, and the colour of the dark behind
//   lamps   [{ at, colour }], small lights in the picture
//   defs    #define lines: SKIN, HAIR, CLOTH, PAINT, WALL as colours, GLAZE and FLESH to tint those, and marks on the skin and the wall
import { QUAD_VS, drawQuad, program } from '../gl.js';
import { NOISE, SHAPES } from '../glsl.js';

const KIT = `
/* uT is how much of the loop has passed, 0 to 1. At 0 everything is where the still picture has it, and it is there again at 1. */
uniform float uT;
#define TAU 6.28318531
/* Goes round n times, n whole, from phase ph. */
float wave(float n,float ph){ return sin(TAU*(n*uT+ph))-sin(TAU*ph); }
/* Up from 0 at the time at, and back to 0 after len. */
float once(float at,float len,float ramp){ return smoothstep(at,at+ramp,uT)*(1.-smoothstep(at+len-ramp,at+len,uT)); }
/* Two knocks of a heart, n times. */
float beat(float n){ float x=fract(n*uT); return smoothstep(.02,.09,x)*(1.-smoothstep(.09,.28,x))+.6*smoothstep(.24,.31,x)*(1.-smoothstep(.31,.55,x)); }
/* A lamp with a bad contact. */
float falter(){ return -FALTER*max(once(.24,.07,.012),max(once(.34,.03,.010),once(.61,.13,.012))); }
/* A drop that runs down, dries up and comes again: how far it has gone, and its size. */
vec2 trickle(float h){ float x=clamp((uT-.3*h)/(1.-.3*h),0.,1.); return x<.75?vec2(.5*x*x,1.-smoothstep(.55,.75,x)):vec2(0,smoothstep(.75,1.,x)); }
float shut(float at){ return 1.-smoothstep(.35,1.,abs(uT-at)/.026); }
float flicker(){ return .5*wave(5.,PH)+.35*wave(8.,PH+.2)+.3*wave(13.,.6); }
float gD,gM; vec3 gQ;
void U(float d,float m,vec3 q){ if(d<gD){ gD=d; gM=m; gQ=q; } }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float ell(vec3 p,vec3 r){ float a=length(p/r),b=length(p/(r*r)); return a*(a-1.)/max(b,1e-4); }
float torz(vec3 p,float R,float r){ return length(vec2(length(p.xy)-R,p.z))-r; }
float tory(vec3 p,float R,float r){ return length(vec2(length(p.xz)-R,p.y))-r; }
vec3 ry(vec3 p,float a){ float c=cos(a),s=sin(a); return vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z); }
vec3 rz(vec3 p,float a){ float c=cos(a),s=sin(a); return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z); }
/* Turns the head about the top of the neck. */
vec3 turned(vec3 p,float yaw,float pitch,float roll){ yaw+=SWAY.x*(wave(1.,PH)+.4*wave(2.,PH+.3))+GLANCE.z*2.*once(GLANCE.x-.02,GLANCE.y+.12,.07); pitch+=SWAY.y*(wave(1.,PH+.55)+.3*wave(3.,PH))-GLANCE.w*2.*once(GLANCE.x-.02,GLANCE.y+.12,.07); roll+=SWAY.z*wave(1.,PH+.21); p.y+=.7-BREATH*.6*wave(LUNGS,PH); p=rz(rx(ry(p,yaw),pitch),roll); p.y-=.7; return p; }
/* A human face. jaw, nose: width and size, about 1. heavy: jowls. curve: corners of the mouth up. */
float face(vec3 q,float jaw,float nose,float heavy,float curve){ curve+=MOUTH.y*once(MOUTH.x,.18,.04);
  vec3 a=vec3(abs(q.x),q.yz);
  float d=ell(q-vec3(0,.28,-.12),vec3(.73,.80,.86));
  d=smin(d,ell(q-vec3(0,-.34,.08),vec3(.50*jaw,.57,.58)),.34);
  d=smin(d,ell(a-vec3(.36,-.10,.44),vec3(.20,.15,.20)),.18);
  d=smin(d,ell(a-vec3(.38*jaw,-.50,.08),vec3(.15,.20,.28)),.22);
  d=smin(d,length(q-vec3(0,-.78,.44))-.13*jaw,.22);
  d=smin(d,ell(a-vec3(.34*jaw,-.46,.34),vec3(.19,.21,.19)*(.4+heavy)),.24);
  d=smax(d,-ell(a-vec3(.29,.05,.85),vec3(.20,.125,.21)),.15);
  d=smin(d,caps(a,vec3(.09,.20,.76),vec3(.43,.21,.60),.05),.12);
  d=smin(d,caps(q,vec3(0,.12,.75),vec3(0,-.19,.91),.055*nose),.11);
  d=smin(d,length(q-vec3(0,-.225,.90))-.082*nose,.07);
  d=smin(d,length(a-vec3(.092*nose,-.25,.81))-.055*nose,.05);
  d=smax(d,-(length(a-vec3(.05*nose,-.295,.86))-.026),.02);
  float lift=curve*a.x*a.x; vec3 l=q; l.y-=lift;
  d=smin(d,ell(l-vec3(0,-.452,.69),vec3(.20,.045,.10)),.06);
  d=smin(d,ell(l-vec3(0,-.555,.675),vec3(.165,.055,.10)),.07);
  return smax(d,-(length(vec2(max(abs(l.x)-.2,0.),length(vec2(l.y+.50,min(l.z-.80,0.)))))-.013),.03);
}
/* Eyes behind lids; open from 0 to about .1. */
void eyes(vec3 q,float open,float skin){ open+=.08*PEEK.z*once(PEEK.x,PEEK.y,.05); open*=1.-max(shut(BLINK.x),shut(BLINK.y)); vec3 e=vec3(abs(q.x)-.29,q.y-.05,q.z-.545); float w=1.-pow(min(abs(e.x)/.17,1.),2.); vec3 side=vec3(q.x>0.?e.x:-e.x,e.yz); U(length(e)-.150,22.,side); U(max(length(e)-.167,open*w-abs(e.y+.012)),skin,q); }
void ears(vec3 q){ vec3 a=vec3(abs(q.x),q.yz); U(smax(ell(a-vec3(.735,-.02,-.08),vec3(.075,.20,.14)),-ell(a-vec3(.80,-.02,-.02),vec3(.05,.12,.08)),.05),1.,q); }
void person(vec3 q,float jaw,float nose,float heavy,float curve,float open){ U(face(q,jaw,nose,heavy,curve),1.,q); eyes(q,open,1.); ears(q); }
void neck(vec3 p,float r){ U(caps(p,vec3(0,-.45,-.14),vec3(0,-1.6,-.24),r),1.,p); }
float shoulders(vec3 p,float w){ p.y-=BREATH*wave(LUNGS,PH); float d=caps(vec3(abs(p.x),p.yz),vec3(.2,-1.62,-.25),vec3(1.12*w,-1.98,-.3),.42); return smin(d,ell(p-vec3(0,-2.5,-.05),vec3(1.25*w,1.15,.8)),.3); }
/* A ring of tallies behind the head, as saints have. */
void halo(vec3 p){ vec3 h=p-vec3(0,.16,-1.15); float r=length(h.xy); U(max(abs(r-1.27)-.15,abs(h.z)-.03),5.,h); U(torz(h,1.12,.03),5.,h); U(torz(h,1.42,.035),5.,h); }
/* A closed porcelain mask, open behind. Its eyes stay shut. */
float mask(vec3 q,float jaw,float nose){ float d=face(q,jaw,nose,.35,.12); vec3 e=vec3(abs(q.x)-.29,q.y-.05,q.z-.545); d=smin(d,length(e)-.155,.05); float o=once(PEEK.x,PEEK.y,.05)*step(0.,q.x*PEEK.z); d=smax(d,-(length(vec2(max(abs(e.x)-.125+.02*o,0.),length(vec2(e.y+.055-.045*o-.9*e.x*e.x*(1.-1.6*o),min(e.z-.12+.35*o,0.)))))-.010-.048*o),.02); return smax(max(d,-d-.075),.02-q.z,.05); }
`;

const LOOK = `
float cracks(vec3 q,float s){ vec3 w=q*s+.5*vec3(n3(q*3.),n3(q*3.+9.),n3(q*3.+20.)); return abs(n3(w)-.5)+.9*smoothstep(.45,.7,n3(q*1.7+31.)); }
/* What a surface is made of. b: how much light it gives back as gloss; glow: light of its own. */
void surface(float m,vec3 q,inout vec3 n,float ao,out vec3 c,out float gloss,out float metal,out vec3 glow){
  c=vec3(.3); gloss=.25; metal=0.; glow=vec3(0); float blotch=fbm3(q*2.6), fine=n3(q*34.), soot=smoothstep(.42,.72,fbm3(q*3.1+5.)); vec3 bump=vec3(n3(q*22.),n3(q*22.+40.),n3(q*22.+80.))-.5;
  if(m<1.5){ c=SKIN*(.55+.55*blotch); c=mix(c,c*vec3(1.25,.72,.66),(1.-smoothstep(.0,.16,length((q-vec3(0,-.50,.74))*vec3(.7,1.7,1.))))*.7); c=mix(c,c*vec3(1.18,.80,.74),(1.-smoothstep(.05,.34,length(vec3(abs(q.x)-.40,q.y+.14,q.z-.5))))*.5);
    float vein=(1.-smoothstep(.0,.055,cracks(q+3.,2.7))); c=mix(c,vec3(.10,.085,.09),vein*.55*VEINS); c=mix(c,c*.25,soot*.8*GRIME); c=mix(c,vec3(.05,.042,.04),smoothstep(.55,.75,fbm3(q*vec3(5.,2.,5.)+9.))*.55*GRIME); c*=mix(.42,1.,smoothstep(.1,.75,ao)); n=normalize(n+bump*.13+(vec3(fine)-.5)*.05); gloss=.38;
    float line=smoothstep(.5,.9,sin(q.y*46.+3.*n3(q*4.)))*smoothstep(.1,.35,q.y)*(1.-smoothstep(.5,.75,q.y))*AGE; c*=1.-.28*line; c*=1.-.35*AGE*(1.-smoothstep(.0,.10,abs(length((vec2(abs(q.x)-.29,q.y+.06))*vec2(1.,1.5))-.16)))*step(.4,q.z);
    MARK }
  else if(m<2.5){ float weave=.5+.5*sin(q.x*120.)*sin(q.y*120.); c=CLOTH*(.55+.7*blotch)*(.92+.12*weave); c=mix(c,c*.4,soot*.5); gloss=.08; n=normalize(n+bump*.25); }
  else if(m<3.5){ c=vec3(.13,.070,.040)*(.6+.9*blotch); c=mix(c,vec3(.30,.18,.11),smoothstep(.62,.8,n3(q*9.))*.5); gloss=.42; n=normalize(n+bump*.16); }
  else if(m<4.5){ c=vec3(.10,.095,.09)*(.6+.9*blotch); c=mix(c,vec3(.19,.085,.035),smoothstep(.5,.75,fbm3(q*4.+2.))*.7); gloss=.5; metal=.7; n=normalize(n+bump*.14); }
  else if(m<5.5){ c=vec3(.46,.29,.10)*(.5+.8*blotch); c=mix(c,vec3(.07,.09,.07),soot*.55); gloss=.62; metal=.85; n=normalize(n+bump*.08);
    if(q.z>-.1&&q.z<.1&&length(q.xy)>1.05&&length(q.xy)<1.5){ float a=atan(q.x,q.y)*60./6.28318, k=mod(floor(a),6.), f=abs(fract(a)-.5); if(k<4.) c*=mix(.25,1.,smoothstep(.10,.18,f)); } }
  else if(m<7.5){ c=vec3(.9,.5,.15); glow=vec3(3.4,1.55,.36)*(.75+.5*n3(q*6.-vec3(0,1.5*wave(1.,0.),0)))*(1.+FIRE*flicker()); }
  else if(m<8.5){ c=vec3(.012,.014,.017); gloss=.95; }
  else if(m<9.5){ c=PAINT*(.6+.6*blotch); float chip=smoothstep(.60,.66,fbm3(q*4.2)); c=mix(c,vec3(.11,.09,.08),chip); c=mix(c,vec3(.07,.05,.04),soot*.5); gloss=.35; metal=chip*.6; n=normalize(n+bump*.10); }
  else if(m<10.5){ float k=cracks(q,2.1), line=(1.-smoothstep(.006,.030,k)); c=vec3(.56,.575,.59)*GLAZE*(.80+.28*blotch); c=mix(c,vec3(.42,.40,.36),soot*.32); c=mix(c,vec3(.012),line); float at=q.y-mix(-2.7,2.3,clamp((uT-.35*PH)/.65,0.,1.)), pass=SWEEP*exp(-at*at*14.); glow=vec3(.10,.32,.45)*(line*.35*(1.+6.*pass)+.30*pass*(1.-smoothstep(.0,.14,k))); gloss=.72; n=normalize(n+bump*.015); }
  else if(m<11.5){ c=vec3(.008); gloss=.05; }
  else if(m<12.5){ c=vec3(.5,.8,1.); glow=vec3(.42,1.15,1.7)*1.5*(1.+falter()); }
  else if(m<13.5){ float r=(1.-smoothstep(.0,.06,cracks(q,3.2))); c=mix(vec3(.060,.045,.042),vec3(.20,.085,.045),smoothstep(.4,.75,fbm3(q*3.6))); c=mix(c,vec3(.16,.155,.16),smoothstep(.66,.8,n3(q*13.))*.5); c*=1.-.6*r; gloss=.55; n=normalize(n+bump*.55+.25*(vec3(n3(q*8.),n3(q*8.+4.),n3(q*8.+8.))-.5)); }
  else if(m<14.5){ c=mix(vec3(.27,.085,.075),vec3(.46,.25,.20),blotch); c=mix(c,vec3(.24,.045,.045),(1.-smoothstep(.0,.07,cracks(q,3.4)))*.75); c*=FLESH*mix(vec3(.45,.16,.14),vec3(1),smoothstep(.1,.8,ao)); gloss=.82; n=normalize(n+bump*.22); }
  else if(m<15.5){ c=vec3(.62,.54,.38)*(.55+.7*blotch); c=mix(c,vec3(.17,.09,.05),smoothstep(.5,.8,fbm3(q*7.))*.6); gloss=.6; n=normalize(n+bump*.10); }
  else if(m<16.5){ float f=dot(n,normalize(vec3(.2,.3,1.))); vec3 play=.5+.5*cos(6.28318*(f*1.6+.35*blotch+uT+vec3(.0,.33,.62))); c=mix(vec3(.70,.66,.64),play*vec3(.95,.80,.95),.36)*(.42+.45*blotch); c*=mix(.5,1.,ao); gloss=.92; }
  else if(m<17.5){ float k=fbm3(q*4.+.35*vec3(wave(1.,0.),wave(1.,.25),0.)); glow=vec3(1.0,.15,.035)*(1.+FIRE*wave(LUNGS,PH+.4))*(.10+2.2*k*k)*mix(1.,.15,(1.-smoothstep(.0,.09,cracks(q,2.4)))); c=vec3(.25,.03,.015); }
  else if(m<18.5){ c=vec3(.66,.60,.48)*(.75+.4*blotch); c=mix(c,vec3(.25,.18,.11),soot*.45); gloss=.12; n=normalize(n+bump*.12); }
  else if(m<19.5){ float g=n3(vec3(q.x*3.,q.y*26.,q.z*26.)); c=mix(vec3(.13,.075,.04),vec3(.31,.19,.10),g); gloss=.22; n=normalize(n+bump*.15); }
  else if(m<20.5){ c=PAINT*(.5+.8*blotch)*(.85+.25*sin(q.y*90.)); gloss=.08; n=normalize(n+bump*.25); }
  else if(m<21.5){ float s=n3(vec3(q.x*34.,q.y*5.,q.z*34.)); c=HAIR*(.35+1.2*s); gloss=.5; n=normalize(n+(s-.5)*vec3(.7,0,.3)); }
  else if(m<22.5){ vec3 e=normalize(q-LOOKAT-vec3(GLANCE.zw,0.)*once(GLANCE.x,GLANCE.y,.02)); float r=length(e.xy); c=vec3(.52,.49,.44)*(.7+.4*blotch); c=mix(c,IRIS,(1.-smoothstep(.40,.44,r))); c=mix(c,vec3(.004),max((1.-smoothstep(.17,.20,r)),(1.-smoothstep(.0,.06,abs(r-.42)))*.7)); if(e.z<0.) c=vec3(.4); gloss=.97; }
  else if(m<23.5){ float d=length(q), ve=(1.-smoothstep(.0,.075,cracks(q,2.2))); c=mix(vec3(.30,.10,.075),vec3(.15,.02,.02),ve); vec3 h=(q-vec3(.02,-.06,.2))*vec3(1.25,1.,1.); glow=vec3(1.5,.24,.07)*(1.5*(1.-smoothstep(.10,.40,length(h.xy)))+.30*exp(-d*1.7))*(1.-.8*ve)*(1.+4.*FIRE*beat(3.)); gloss=.92; }
  else if(m<24.5){ c=mix(vec3(.07,.13,.045),vec3(.17,.26,.08),blotch); gloss=.42; n=normalize(n+bump*.2); }
  else if(m<25.5){ c=vec3(.62,.045,.030)*(.7+.6*blotch); gloss=.3; }
  else if(m<26.5){ c=vec3(.30,.27,.25)*(.7+.5*blotch); gloss=.72; metal=.9; }
  else if(m<27.5){ c=PAINT*(.7+.5*blotch); gloss=.2; }
  else if(m<28.5){ float big=fbm2(q.xy*1.4+4.+SEED); c=WALL*(.45+.9*big); WALLMARK c=mix(c,vec3(.075,.045,.030),smoothstep(.60,.68,fbm2(q.xy*3.6+9.+SEED))*.85); c*=1.-.35*smoothstep(.5,.8,n2(vec2(q.x*9.,q.y*.8))); gloss=.16; n=normalize(n+bump*.12); }
  else if(m<29.5){ float k=fbm3(q*2.4); c=mix(vec3(.050,.022,.014),vec3(.26,.095,.030),smoothstep(.35,.75,k)); c=mix(c,vec3(.34,.21,.07),smoothstep(.66,.8,n3(q*7.))*.5); c*=mix(.35,1.,smoothstep(.1,.8,ao)); gloss=.88; n=normalize(n+bump*.10); }
  else if(m<30.5){ float r=length(q.xy), t=atan(q.y,q.x)/6.28318+.5, body=min(max(abs(r-.42)-.02-.17*t,(.16-t)*3.),length(q.xy-vec2(-.42,.08))-.24), leg=max(max(abs(r-.17)-.08,.80-abs(sin(t*44.))),.35-t);
    float dark=(1.-smoothstep(-.02,.05,body))*(.90+.10*sin(t*70.))+.7*(1.-smoothstep(.0,.12,leg)), v=1.-smoothstep(.0,.06,cracks(q*.6,3.)), spot=1.-smoothstep(.05,.075,length(q.xy-vec2(-.46,.12))); c=mix(vec3(.38,.23,.10),vec3(.25,.05,.03),v*.8); c=mix(c,vec3(.05,.018,.012),clamp(dark,0.,1.)*.94); glow=vec3(.80,.27,.05)*(1.-smoothstep(.2,1.05,r))*(1.-clamp(dark,0.,1.))*.5+vec3(1.4,.10,.03)*spot; gloss=.95; }
  else if(m<31.5){ float v=1.-smoothstep(.0,.06,cracks(q,2.6)); c=mix(vec3(.20,.14,.085),vec3(.38,.30,.19),blotch); c=mix(c,vec3(.15,.05,.08),v*.75); c=mix(c,vec3(.26,.07,.04),smoothstep(.62,.78,n3(q*5.+3.))*.7); c*=mix(vec3(.42,.20,.14),vec3(1),smoothstep(.1,.8,ao)); gloss=.88; n=normalize(n+bump*.12); }
  else if(m<32.5){ c=vec3(.30,.31,.12)*(.7+.5*blotch); glow=vec3(.04,.036,.008); gloss=.97; }
  else { float up=dot(n,normalize(vec3(-.42+.12*wave(1.,PH),.58+.08*wave(2.,PH),.72))), low=dot(n,normalize(vec3(.45,-.60,.55)+.5*vec3(wave(1.,PH),wave(1.,PH+.2),0.))); c=vec3(.018,.007,.005); glow=vec3(1.5,1.35,1.1)*smoothstep(.950,.975,up)+vec3(.50,.10,.03)*pow(max(low,0.),7.)*.42+vec3(.9,.85,.7)*smoothstep(.992,.997,dot(n,normalize(vec3(.05,.35,.9))))*.6; gloss=.95; }
}`;

const colour = (v) => `vec3(${v.map((x) => x.toFixed(4)).join(',')})`;
const DEFAULTS = { SKIN: colour([0.52, 0.36, 0.28]), HAIR: colour([0.09, 0.06, 0.045]), CLOTH: colour([0.085, 0.075, 0.07]), PAINT: colour([0.55, 0.22, 0.06]), IRIS: colour([0.10, 0.075, 0.05]), LOOKAT: 'vec3(0.)', GLAZE: 'vec3(1.)', FLESH: 'vec3(1.)', WALL: colour([0.13, 0.14, 0.11]), VEINS: '1.', GRIME: '1.', AGE: '0.', MARK: '', WALLMARK: '', SEED: '0.' };
// How it moves, see life.js. These stand still.
const STILL = { PH: 0, SWAY: [0, 0, 0], BREATH: 0, LUNGS: 1, BLINK: [-1, -1], GLANCE: [-1, 0.1, 0, 0], MOUTH: [-1, 0], PEEK: [-1, 0.1, 0], TWITCH: 0, FIRE: 0, KEYFIRE: 0, FALTER: 0, SWEEP: 0, AIR: [0, 0, 0], MOTES: [0, 0, 0], PUFF: [0, 0, 0] };
const constant = (v) => (Array.isArray(v) ? `vec${v.length}(${v.map((x) => x.toFixed(4)).join(',')})` : v.toFixed(4));

const shader = ({ glsl, defs = {}, life = {}, key = [-0.6, 0.62, 0.62], keyColour, rim, back, lamps = [] }) => `#version 300 es
precision highp float;
in vec2 vUv; out vec4 oC; uniform int uZero; uniform float uAspect;
${Object.entries({ ...DEFAULTS, ...defs }).map(([k, v]) => `#define ${k} ${Array.isArray(v) ? colour(v) : v}`).join('\n')}
${Object.entries({ ...STILL, ...life }).map(([k, v]) => `#define ${k} ${constant(v)}`).join('\n')}
${NOISE}${SHAPES}${KIT}${glsl}${LOOK}
float map(vec3 p){ gD=1e5; part(p); return gD; }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec3 ro=vec3(0,.05,9.), rd=normalize(vec3(vUv.x*uAspect*1.95,vUv.y*1.95-.17,-9.)), key=normalize(${colour(key)});
  float t=6.2, hit=0.; vec3 p=ro;
  for(int i=uZero;i<220;i++){ p=ro+rd*t; float d=map(p); if(d<.0012){ hit=1.; break; } t+=d*.72; if(t>13.) break; }
  float r=length((vUv-vec2(0,.12))*vec2(uAspect,1.)), smoke=fbm2(vUv*vec2(1.6,2.2)+vec2(3.,1.)+.22*vec2(sin(TAU*uT),cos(TAU*uT)-1.)), fire=flicker();
  vec3 col=${colour(back)}*(.18+1.35*exp(-r*r*2.2))*(.45+1.1*smoke);
  if(hit>.5){
    float m=gM; vec3 q=gQ, n=vec3(0);
    for(int i=uZero;i<4;i++){ vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=e*map(p+e*.0022); } n=normalize(n);
    float ao=0., fall=1.; for(int i=uZero;i<6;i++){ float h=.015+.07*float(i); ao+=(h-map(p+n*h))*fall; fall*=.72; } ao=clamp(1.-1.5*ao,0.,1.);
    float sun=1., s=.03; for(int i=uZero;i<46;i++){ float d=map(p+n*.012+key*s); sun=min(sun,9.*d/s); s+=clamp(d,.02,.16); if(sun<.005||s>4.) break; } sun=clamp(sun,0.,1.); sun*=sun*(3.-2.*sun);
    vec3 c,glow,g=n; float gloss,metal; surface(m,q,g,ao,c,gloss,metal,glow);
    float flesh=(m<1.5||(m>13.5&&m<14.5)||(m>22.5&&m<23.5)||(m>29.5&&m<31.5))?1.:0.;
    vec3 v=-rd, light=vec3(0), shine=vec3(0); float power=exp2(2.+gloss*7.), strength=mix(.05,1.,gloss*gloss);
    { float d=dot(g,key), wrap=flesh*.28; vec3 k=${colour(keyColour)}*(1.+KEYFIRE*fire)*sun; light+=k*max((d+wrap)/(1.+wrap),0.); light+=k*vec3(.35,.05,.02)*flesh*(1.-smoothstep(.0,.45,abs(d))); vec3 h=normalize(key+v); shine+=k*pow(max(dot(g,h),0.),power)*(power+8.)/60.*step(0.,d); }
    ${lamps.map(({ at, colour: k, by = 'FIRE*fire' }) => `{ vec3 l=${colour(at)}-p; float d2=dot(l,l); l/=sqrt(d2); vec3 k=${colour(k)}*(1.+${by})/(.25+d2); light+=k*max(dot(g,l)*.85+.15,0.)*mix(.5,1.,ao); shine+=k*pow(max(dot(g,normalize(l+v)),0.),power)*(power+8.)/70.; }`).join('\n    ')}
    float edge=pow(1.-max(dot(g,v),0.),3.2); light+=${colour(rim)}*(edge*2.2*smoothstep(-.35,.6,g.x*.9+g.y*.35)+.05)*ao;
    light+=mix(vec3(.020,.017,.016),vec3(.060,.066,.080),g.y*.5+.5)*ao;
    float f=mix(.04,.75,metal)+.35*edge*gloss; col=c*light*(1.-metal*.72)*mix(.35,1.,ao)+shine*mix(vec3(1),c*2.2,metal)*f*strength+glow;
    col+=c*metal*mix(vec3(.05,.04,.03),${colour(rim)}*.6+.05,smoothstep(-.2,.9,g.y+.4*n2(g.xy*4.)))*ao*.8;
    col=mix(col,${colour(back)}*.4,smoothstep(9.6,12.,t)*.55);
  }
  float air=pow(sin(3.14159*uT),2.);
  col+=AIR*air*smoothstep(.46,.80,fbm2(vUv*vec2(1.2,1.6)+vec2(.5*sin(TAU*uT),-1.3*uT)+9.*PH));
  { vec2 w=vUv*vec2(uAspect,1.)*1.95-PUFF.xy; float up=clamp(w.y/1.3,0.,1.), wide=.07+.30*up; w.x+=.10*sin(w.y*4.-TAU*2.*uT)*up; col+=PUFF.z*air*vec3(.9,.95,1.)*exp(-w.x*w.x/(wide*wide))*smoothstep(0.,.10,up)*(1.-up)*smoothstep(.36,.75,fbm2(vec2(w.x*3.2,w.y*2.2-4.*uT)+7.*PH)); }
  for(int i=uZero;i<9;i++){ float k=float(i)+31.*PH; vec2 m=2.*h22(vec2(k,3.))-1.; float at=.62*h11(k+.5); m+=vec2(.05*sin(TAU*(uT+k*.3)),.9*(uT-at)); m-=vUv; m.x*=uAspect; col+=MOTES*once(at,.38,.15)*exp(-dot(m,m)*mix(9000.,30000.,h11(k+4.))); }
  col*=1.-.72*smoothstep(.55,1.5,length(vUv*vec2(.82,.9)+vec2(0,.10)));
  col=pow(aces(col*.92),vec3(1./2.2)); col+=(h21(gl_FragCoord.xy)-.5)*.022;
  oC=vec4(col,1.); }`;

/** Gets a portrait ready to draw on the whole of a canvas that has a WebGL 2 context. `draw(t)` draws it at a moment of its loop, 0 to 1; at 0 it is the still picture. Twice the size it is shown at gives smooth edges. */
export function openPortrait(gl, portrait) {
  const made = program(gl, QUAD_VS, shader(portrait));
  const draw = (t = 0) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.useProgram(made.p);
    gl.uniform1i(made.u('uZero'), 0);
    gl.uniform1f(made.u('uT'), t);
    gl.uniform1f(made.u('uAspect'), gl.drawingBufferWidth / gl.drawingBufferHeight);
    drawQuad(gl);
  };
  return { draw, free: () => gl.deleteProgram(made.p) };
}

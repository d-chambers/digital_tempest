// The Hiveswarm's rhythms are not individuals, so each picture is the thing a rhythm remembers, as the body has regrown it.
export const wet = { keyColour: [1.75, 1.45, 1.2], rim: [0.85, 0.22, 0.10], back: [0.105, 0.035, 0.028] };

export const GROWTH = `
/* It heaves, in a wave that goes along it. */
float heave(float at){ return sin(TAU*LUNGS*uT+at)-sin(at); }
float flesh(vec3 p){ return .05*sin(p.x*7.+2.*sin(p.y*3.))*sin(p.y*6.+p.z*4.)+.04*n3(p*4.)+BREATH*heave(p.y*1.7+p.x*1.1); }
/* Plates of ore around an opening, laid like slates: r is the size of the opening. */
void plates(vec3 p,float r,float z){ for(int j=0;j<3;j++){ float J=float(j), n=9.+2.*J, a=atan(p.x,p.y)/6.28318*n+.37*J, id=floor(a+.5), s=(a-id)*6.28318/n; float R=length(p.xy); vec3 q=vec3(R*sin(s),R*cos(s)-(r+.24+.40*J+.09*h11(id+7.*J)),p.z-z-.34+.30*J-.10*h11(id*3.+J)); q=rx(q,.55+.15*h11(id+J)); U(cb(q,vec3(.30+.09*J,.30,.055),.05)-.01,13.,q+id); } }
/* A leg from a to b, bent out through k. */
void leg(vec3 p,vec3 a,vec3 k,vec3 b,float r){ float h=h11(dot(a,vec3(3.1,7.3,1.7))+dot(k,vec3(1.3,2.9,5.3))); vec3 j=TWITCH*(vec3(wave(2.,h),wave(3.,h+.3),wave(2.,h+.7))+3.*(h11(h*91.)-.3)*vec3(1,-1,1)*once(.05+.7*h,.13,.03)); k+=.5*j; b+=j; float d=smin(caps(p,a,k,r),caps(p,k,b,r*.72),.05); U(d+.012*sin(dot(p,vec3(31.,27.,19.))),13.,p); U(length(p-k)-r*1.25,14.,p); U(caps(p,b,b+normalize(b-k)*r*2.4,r*.34),15.,p); }
void teeth(vec3 p,float R,float z,float n,float len,float lean){ R*=1.+3.*BREATH*heave(z*4.); lean+=6.*BREATH*heave(z*4.+1.); float a=atan(p.x,p.y)/6.28318*n, id=floor(a+.5), s=(a-id)*6.28318/n, r=length(p.xy); vec3 q=vec3(r*sin(s),r*cos(s)-R,p.z-z); float L=len*(.7+.5*h11(id+n)); vec3 e=vec3(0,-L*cos(lean),L*sin(lean)); vec3 d=q-e*clamp(dot(q,e)/dot(e,e),0.,1.); U(length(d)-.075*(1.-.75*clamp(dot(q,e)/dot(e,e),0.,1.))*len*3.2,15.,q+id); }
`;

export const hive = {
  // All the quick legs, and one small shoe.
  skitter: { ...wet, lamps: [{ at: [0, -0.1, -0.1], colour: [1.2, 0.26, 0.10] }], defs: { PAINT: [0.10, 0.055, 0.035] }, glsl: `${GROWTH}
void part(vec3 p){ vec3 w=p-vec3(0,0,-1.0); float d=ell(w,vec3(2.1,2.4,.6))+flesh(p); d=smax(d,-ell(w-vec3(0,-.05,.5),vec3(.40,1.05,.6)),.2); U(d,14.,p); U(ell(w-vec3(0,-.05,.05),vec3(.42,1.0,.25)),17.,p);
  for(int j=0;j<2;j++){ float J=float(j), n=11., a=atan(p.x,p.y+.12)/6.28318*n+.5*J, id=floor(a+.5), s=(a-id)*6.28318/n, r=length(p.xy+vec2(0,.12)); vec3 q=vec3(r*sin(s),r*cos(s),p.z); float h=h11(id+J*13.); leg(q,vec3(0,2.1,-.3),vec3(.10*(h-.5),1.32+.22*h,.62+.25*J),vec3(.05*(h-.5),.74+.12*h+.16*J,.32+.30*J),.072-.012*J); }
  vec3 s=rx(ry(rz(p-vec3(.06,-.10+.010*wave(3.,.1),.60),-.16+.03*wave(2.,.4)),1.22+.05*wave(1.,.2)),.10); s/=1.42; float sole=cb(s-vec3(0,-.21,.02),vec3(.155-.03*(1.-smoothstep(-.3,.0,s.z)),.030,.45),.03)-.012; float up=smin(ell(s-vec3(0,-.10,.27),vec3(.165,.135,.215)),ell(s-vec3(0,.02,-.22),vec3(.145,.25,.215)),.20); up=smin(up,caps(s,vec3(0,.02,-.12),vec3(0,-.09,.22),.125),.12); up=smax(up,-ell(s-vec3(0,.27,-.22),vec3(.105,.20,.165)),.02); up=smax(up,-.2-s.y,.02); U(sole*1.18,19.,s); U(up*1.18,3.,s); U(cb(s-vec3(0,-.25,-.33),vec3(.125,.055,.11),.02)*1.18,19.,s);
  for(int i=0;i<4;i++){ float k=float(i); vec3 a=vec3(-.09,.03+.042*k,.135-.055*k), b=vec3(.09,.05+.042*k,.12-.055*k); U(caps(s,a,b,.013)*1.18,18.,s); } U(caps(s,vec3(.05,.17,-.03),vec3(.27,-.02,.10),.011)*1.18,18.,s); U(caps(s,vec3(-.05,.17,-.03),vec3(-.22,.02,.13),.011)*1.18,18.,s); }` },

  // Under a cot, with boots going by overhead.
  hush: { ...wet, key: [-0.35, 0.8, 0.55], keyColour: [1.5, 1.35, 1.15], defs: {}, glsl: `${GROWTH}
void part(vec3 p){ for(int i=0;i<4;i++){ float k=float(i); vec3 s=p-vec3(0,.52+.17*k-.17,.95-.52*k); U(cb(rz(s,.012*sin(k*4.)),vec3(2.4,.055,.215),.02),19.,s+k*5.); }
  for(int i=0;i<2;i++){ float e=i==0?-1.:1.; float up=once(.14+.40*float(i),.24,.10); vec3 b=ry(p-vec3(e*.52+.12+.10*up,.60+.17*up,.42-.35*float(i)),-.25-.35*e*.5); float d=smin(ell(b-vec3(0,.16,.28),vec3(.235,.20,.38)),cyy(b-vec3(0,.85,-.08),.225,.80)-.03,.16); d=smax(d,.055-b.y,.02); U(d+.010*sin(b.y*22.+3.*sin(b.x*6.))*smoothstep(.2,.5,b.y),3.,b); U(cb(b-vec3(0,.035,.16),vec3(.225,.045,.44),.03)-.012,4.,b); for(int j=0;j<4;j++) U(caps(b,vec3(-.10,.32+.12*float(j),.285-.050*float(j)),vec3(.10,.36+.12*float(j),.275-.050*float(j)),.018),18.,b); }
  vec3 h=p-vec3(0,-.72-.02*once(.14,.7,.10),.12); float d=ell(h,vec3(.80,.98,.66))-BREATH*heave(h.y*2.); d=smin(d,ell(vec3(abs(h.x)-.38,h.y-.36,h.z-.38),vec3(.30,.18,.20)),.25); d=smax(d,-ell(vec3(abs(h.x)-.30,h.y-.10,h.z-.74),vec3(.16,.10,.16)),.16);
  float seam=abs(h.x+.03*sin(h.y*8.)); d=smin(d,ell(vec3(seam-.085,h.y+.34,h.z-.55),vec3(.085,.42,.13)),.10); d=smax(d,-(max(seam-.012,abs(h.y+.34)-.36)),.03); U(d+.012*n3(p*9.)+.03*fbm3(p*3.+2.),14.,h); for(int i=0;i<6;i++){ float y=-.62+.115*float(i); U(caps(h,vec3(-.105,y,.66+.05*sin(float(i)*1.1)),vec3(.105,y+.035,.66+.05*sin(float(i)*1.1)),.017),15.,h); }
  for(int j=0;j<2;j++){ float e=j==0?-1.:1.; for(int i=0;i<4;i++){ float k=float(i); vec3 q=rz(ry(h-vec3(e*(.74+.05*k),.66-.40*k,.40-.05*k),e*-.80),e*(.30+.16*k)); U(cb(q,vec3(.31,.31,.055),.05)-.01,13.,q+k); } } U(ell(p-vec3(0,-2.1,-.3),vec3(2.2,.62,1.0))+.09*fbm3(p*3.),13.,p); }` },

  // One bite in the belly, one kept back. Two bowls.
  second_supper: { ...wet, lamps: [{ at: [-0.45, 0.45, 0.1], colour: [0.7, 0.16, 0.06] }], defs: {}, glsl: `${GROWTH}
void maw(vec3 p,float R){ R*=1.+.11*wave(LUNGS+1.,0.)*(R>.4?1.:-1.); float r=length(p.xy); float d=torz(p*vec3(1.,1.10,1.),R,.17)+.012*sin(atan(p.x,p.y)*23.)+.05*n3(p*4.); U(d+.05*sin(p.x*5.+p.y*3.)*n3(p*2.),14.,p); teeth(p,R-.12,.12,13.,.21,.45); teeth(p,R-.14,-.08,12.,.16,.1); U(max(r-R,abs(p.z+.55)-.05),17.,p); U(max(abs(r-R*.86+.20*p.z)-.05,abs(p.z+.28)-.28),14.,p); }
void part(vec3 p){ float d=ell(p-vec3(0,.1,-.75),vec3(1.75,1.9,.75))+flesh(p); d=smax(d,-ell(p-vec3(-.46,.55,.0),vec3(.50,.50,.95)),.1); d=smax(d,-ell(p-vec3(.52,-.32,.0),vec3(.42,.42,.95)),.1); U(d,14.,p); maw(rx(ry(p-vec3(-.46,.55,.05),-.15),.05),.47); maw(rx(ry(p-vec3(.52,-.32,.10),.12),.0),.37);
  plates(p-vec3(0,.12,-.45),1.02,.0);
  for(int i=0;i<2;i++){ float e=i==0?-1.:1.; vec3 b=rx(p-vec3(e*.62,-1.50+.05*e,.88),.20); float o=max(abs(length(b*vec3(1.,1.12,1.))-.46)-.028,b.y-.10); U(o,19.,b.yxz); if(i==0) U(max(length(b*vec3(1.,1.12,1.))-.44,b.y-.0+.03*n3(b*9.)),14.,b); U(torz(rx(b-vec3(0,.10,0),1.5708),.45,.026),19.,b); }
  vec3 s=rz(p-vec3(-.80,-1.24,1.02),.50); U(caps(s,vec3(0,-.30,0),vec3(0,.56,0),.024),26.,s); U(ell(s-vec3(0,.60,0),vec3(.050,.075,.028)),26.,s); }` },

  // A cry, all the way down.
  long_vowel: { ...wet, defs: {}, lamps: [{ at: [0, 0, -0.35], colour: [1.5, 0.34, 0.11] }], glsl: `${GROWTH}
void part(vec3 p){ vec3 c=p-vec3(0,.02,0); c.y*=.86; float r=length(c.xy), a=atan(c.x,c.y); float bell=.50+3.*BREATH*heave(c.z*4.)*(1.-smoothstep(.0,.6,c.z))+.62*smoothstep(-1.3,.75,c.z)+.045*sin(a*16.)*smoothstep(-.6,.6,c.z); float wall=max(abs(r-bell)-.085,abs(c.z+.35)-1.02); U(wall*.75-.02,14.,c); U(length(vec2(r-1.14-.045*sin(a*16.),c.z-.66))-.115,14.,c);
  for(int i=0;i<4;i++){ float k=float(i); teeth(c,1.05-.155*k,.50-.44*k,24.-4.*k,.26-.025*k,.25); U(length(vec2(r-(1.08-.155*k),c.z-.46+.44*k))-.055,14.,c); } U(max(r-.62,abs(c.z+1.45)-.05),17.,c);
  plates(c,1.12,.0); vec3 u=c-vec3(.09*wave(3.,.0),-.42+.05*wave(2.,.1),-.72); U(ell(u,vec3(.20,.28,.30)),14.,u); }` },

  // Knuckles, on a door that has had nine days of them.
  grudge_beat: { ...wet, key: [-0.55, 0.7, 0.45], defs: { PAINT: [0.20, 0.13, 0.09] }, lamps: [{ at: [0.0, 0.0, 0.15], colour: [0.9, 0.2, 0.08] }], glsl: `${GROWTH}
void part(vec3 p){ float back=once(.10,.16,.05)+once(.28,.15,.05)+once(.46,.20,.06), hit=(once(.245,.05,.02)+once(.415,.05,.02)+once(.645,.06,.02)); float r=length(p.xy-vec2(0,-.05)); vec3 d=p; d.z-=.035*hit; d.z-=.42*exp(-r*r*1.4)+.05*n2(p.xy*3.); float dr=abs(d.z+.62)-.07; float a=atan(p.x,p.y); float tear=.86+.16*sin(a*5.+1.)+.10*sin(a*9.); dr=max(dr,tear-r); U(dr*.7,4.,d); vec2 g=vec2(abs(abs(p.x)-1.34),abs(mod(p.y+.2,.4)-.2)); U((length(vec3(g,d.z+.53))-.062)*.8,4.,d); U(cb(vec3(p.x,abs(p.y-.05)-1.50,d.z+.52),vec3(2.,.13,.05),.03)*.8,4.,d); U(cb(p-vec3(1.16,.05,-.42),vec3(.08,.34,.06),.03),5.,p);
  U(ell(p-vec3(0,0,-1.1),vec3(1.5,1.5,.45)),17.,p);
  vec3 h=rz(p-vec3(0,-.05+.05*back,.05-.42*back+.14*hit),-.10-.05*back); U(caps(h,vec3(.05,-.25,-1.3),vec3(0,-.10,-.25),.52)+flesh(p),14.,h); U(cb(rx(h-vec3(0,.10,.06),-.12),vec3(.60,.44,.26),.16)-.05,13.,h);
  for(int i=0;i<4;i++){ float k=float(i), x=-.51+.34*k, y=.04*sin(k*1.4+.7); vec3 n=h-vec3(x,.42+y,.36); U(length(n*vec3(1.,.95,1.))-.205,13.,n+k); U(ell(n-vec3(0,.02,.13),vec3(.115,.10,.09)),15.,n); U(smin(caps(h,vec3(x,.32+y,.52),vec3(x*.96,-.12+y,.60),.150),caps(h,vec3(x*.96,-.12+y,.60),vec3(x*.92,-.34,.30),.135),.06),13.,h+k*3.); U(torz(rx(h-vec3(x*.98,.06+y,.565),1.45),.150,.028),14.,h); U(length(h-vec3(x*.96,-.14+y,.62))-.165,13.,h+k); }
  U(smin(caps(h,vec3(-.72,-.22,.18),vec3(-.36,-.42,.60),.155),caps(h,vec3(-.36,-.42,.60),vec3(.10,-.46,.66),.135),.06),13.,h); U(ell(h-vec3(.17,-.46,.76),vec3(.12,.09,.05)),15.,h); }` },

  // A miner, rolled smooth. She left a slit for the air.
  mother_of_pearl: { ...wet, keyColour: [1.75, 1.65, 1.6], rim: [0.75, 0.40, 0.42], defs: {}, glsl: `${GROWTH}
void part(vec3 p){ vec3 q=turned(p-vec3(0,.02,.05),.16,-.03,.05); float f=face(q,1.0,.80,.5,.0)-.035; f=smin(f,length(vec3(abs(q.x)-.29,q.y-.05,q.z-.54))-.21,.12); f=smin(f,ell(q-vec3(0,-.50,.72),vec3(.20,.13,.09)),.12); f=smax(f,-(length(vec2(max(abs(q.x)-.13,0.),length(vec2(q.y+.50,min(q.z-.72,0.)))))-.020),.03); f=smin(f,caps(q,vec3(0,-.6,-.1),vec3(0,-1.6,-.2),.40),.35); f=smin(f,ell(p-vec3(0,-2.0,-.1),vec3(1.2,.75,.6)),.4); U(f,16.,q);
  for(int i=0;i<2;i++){ float e=i==0?-1.:1.; vec3 s=ry(p-vec3(e*.42,-.10,-.42),e*(.62+.085*wave(1.,.0))); s.x*=e; float a=atan(s.x+.55,s.y+1.55), r=length(vec2(s.x+.55,s.y+1.55)); float rib=.040*sin(a*42.)*smoothstep(.4,1.6,r); float o=ell(s,vec3(1.22,1.62,.60)); float shell=max(abs(o+rib)-.055,s.z-.16); U(shell*.8,s.z>.10?14.:(o+rib>0.?13.:16.),s); U(length(vec2(length(s.xy*vec2(1.32,1.))-1.58,s.z-.15))-.075+.05*sin(a*42.),14.,s); }
  for(int i=0;i<9;i++){ float k=float(i); vec3 c=vec3(-.98+.245*k,-1.30-.34*sin(k*.393)+.03*sin(k*5.),.42+.16*sin(k*.393)); U(length(p-c)-(.075+.055*h11(k+3.)),16.,p+k); } U(length(q-vec3(.47,-.24,.60))-.065,16.,q); }` },

  // The smallest heart under the floor, kept slow till morning.
  lull: { ...wet, keyColour: [0.95, 0.85, 0.80], lamps: [{ at: [0, -0.2, 1.1], colour: [0.75, 0.16, 0.05] }], defs: {}, glsl: `${GROWTH}
void part(vec3 p){ vec3 h=rz(p-vec3(0,.10,.10),.18); float d=smin(ell(h-vec3(.05,.20,0),vec3(.62,.58,.52)),ell(h-vec3(-.04,-.30,.04),vec3(.52,.55,.48)),.30); d=smin(d,ell(h-vec3(-.30,.10,.30),vec3(.22,.36,.22)),.18); d+=.022*sin(h.y*13.+4.*n3(h*3.))-.055*beat(3.); U(d,23.,h*vec3(1.,.9,1.)-vec3(0,0,.25)); U(caps(h,vec3(.12,.66,-.05),vec3(.55,1.35,-.4),.12)+.02*sin(h.y*26.),14.,h); U(caps(h,vec3(-.22,.62,-.05),vec3(-.62,1.5,-.5),.10)+.02*sin(h.y*26.),14.,h);
  for(int j=0;j<2;j++){ float e=j==0?-1.:1.; for(int i=0;i<5;i++){ float k=float(i); leg(p,vec3(e*(1.55+.05*k),-1.6+.36*k,-.55),vec3(e*(1.13-.05*k+.07*sin(k*2.)),-.98+.50*k,.42+.05*sin(k*3.)),vec3(e*(.34+.05*k),-.66+.34*k,.62-.02*k),.085); } }
  U(ell(p-vec3(0,-1.75,-.25),vec3(1.9,.95,.85))+flesh(p),14.,p); U(ell(p-vec3(0,-1.12,.08),vec3(.86,.30,.55))+flesh(p)*.6,14.,p); plates(p-vec3(0,.05,-.85),1.12,.0); }` },

  // Thirty-one picks in a fallen shaft. The lamps still burn.
  the_miners: { ...wet, keyColour: [1.5, 1.3, 1.15], lamps: [{ at: [0.05, 0.80, 1.3], colour: [1.0, 0.52, 0.16] }, { at: [-0.75, -0.25, 1.2], colour: [0.8, 0.42, 0.13] }, { at: [0.75, -0.55, 1.2], colour: [0.8, 0.42, 0.13] }], defs: { PAINT: [0.34, 0.26, 0.14] }, glsl: `${GROWTH}
void miner(vec3 p,float s,float yaw,float roll,float lit){ vec3 q=turned(p/s,yaw+.07*wave(1.,s*7.),.12+.05*wave(2.,s*11.),roll+.05*wave(1.,s*17.)); float f=smax(face(q,1.0,1.05,.1,-.2),-.62-q.y,.2); U((f+.03*fbm3(q*7.))*s*.9,13.,q); U((length(vec3(abs(q.x)-.29,q.y-.03,q.z-.60))-.115)*s,lit>.5?17.:11.,q); U(ell(q-vec3(0,-.50,.70),vec3(.16,.075,.09))*s,11.,q);
  vec3 h=q-vec3(0,.40,-.08); float d=max(ell(h,vec3(.86,.66,.98)),-h.y); U((d-.02)*s,9.,h); U((max(ell(h-vec3(0,.02,.12),vec3(1.0,.09,1.16)),-h.y-.05))*s,9.,h); U(cb(vec3(h.x,h.y-.42,h.z),vec3(.06,.26,.80),.03)*s,9.,h); vec3 l=h-vec3(0,.32,.90); U(cyz(l,.20,.12)*s,5.,l); U(cyz(l-vec3(0,0,.09),.155,.05)*s,7.,l); }
void part(vec3 p){ U(ell(p-vec3(0,-.3,-.85),vec3(2.1,2.0,.85))+.30*fbm3(p*2.2)-.12,13.,p); miner(p-vec3(.04,.62,.10),.60,.12,-.10,1.); miner(p-vec3(-.78,-.42,.08),.52,-.35,.22,0.); miner(p-vec3(.80,-.70,.10),.50,.45,-.28,0.); miner(p-vec3(-.20,-1.45,.35),.46,.10,.35,1.); miner(p-vec3(1.12,.42,-.42),.40,.55,.12,0.); miner(p-vec3(-1.10,.62,-.40),.40,-.6,-.2,0.);
  for(int i=0;i<4;i++){ float k=float(i); vec3 b=vec3(-1.15+.78*k,-.95+.25*sin(k*2.),.30), q=rz(p-b,-.55+.42*k+.045*wave(2.,k*.3)); U(caps(q,vec3(0,-.6,0),vec3(0,1.15+.2*sin(k*3.),0),.036),19.,q.yxz+k); vec3 e=q-vec3(0,1.12+.2*sin(k*3.),0); e.y+=.55*e.x*e.x; U(cb(e,vec3(.36,.050,.040),.02)*.8,4.,e); }
  for(int i=0;i<5;i++){ float k=float(i); leg(p,vec3(-1.5+.75*k,-2.1,.3),vec3(-1.25+.62*k,-1.62+.1*sin(k*4.),.85),vec3(-1.0+.52*k,-1.40+.2*sin(k*4.),.72),.075); } }` },
};

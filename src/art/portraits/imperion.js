// Imperion's echoes: one mind wearing the voices of people it could not save. Each is a porcelain mask around what the voice was about.
export const cold = { key: [-0.55, 0.72, 0.60], keyColour: [0.98, 1.06, 1.18], rim: [0.28, 0.62, 0.85], back: [0.055, 0.080, 0.105] };

export const BODY = `
void stand(vec3 p){ U(cyy(p-vec3(0,-1.35,-.28),.23,.62),8.,p); for(int i=0;i<4;i++) U(tory(p-vec3(0,-.92-.17*float(i),-.28),.255,.038),10.,p); float y=p.y+1.85; U(max(abs(length((p.xz+vec2(0,.25))*vec2(.72,1.))-(.42-.62*min(y,.35)))-.045,abs(p.y+1.88)-.42)*.7,10.,p); }
void behind(vec3 q){ float o=once(PEEK.x,PEEK.y,.05); if(o>0.) U(max(length(vec3(abs(q.x)-.29,q.y-.02,q.z-.52))-.055*o,-q.x*PEEK.z),12.,q); U(ell(q-vec3(0,.12,-.16),vec3(.64,.74,.60)),8.,q); }
`;

export const imperion = {
  // Eight pennants went out: seven are back on the rail, each in its colour. The blue one is overdue.
  light_airs: { ...cold, glsl: `${BODY}
void part(vec3 p){ vec3 q=turned(p,.22,-.05,.10); U(mask(q,.88,.85),10.,q); behind(q); stand(p);
  for(int j=0;j<2;j++){ float e=j==0?1.:-1.; for(int i=0;i<5;i++){ float k=float(i); float x=-1.62+.78*k, y=(j==0?1.02:-.78)+e*(.22*sin(k*.8+.5))-.10*k*e+.10, z=j==0?-.72:.55; if(i==1||(j==1&&i==2)) continue; float turn=mod(k+2.*float(j),4.); vec3 f=p-vec3(x+.18,y-.30,z); f.z+=.10*sin(f.x*5.+k*2.+f.y*3.+TAU*3.*uT); f.x+=.12*(f.y-.3)*wave(1.,k*.2+.4*float(j)); float w=.29*clamp((f.y+.42)/.72,0.,1.); float d=max(max(abs(f.x)-w,abs(f.y)-.31),abs(f.z)-.012)*.7; U(d,18.,f+k); U(max(max(abs(f.x)-w*.62,abs(f.y-.07)-.045),abs(f.z)-.018)*.7,turn<.5?25.:turn<1.5?5.:turn<2.5?24.:8.,f); }
    float X=p.x, yy=(j==0?1.02:-.78)+e*(.22*sin((X+1.62)/.78*.8+.5))-.10*(X+1.62)/.78*e+.10; U(length(vec2(p.y-yy-.02,p.z-(j==0?-.72:.55)))-.014,2.,p); }
  U(caps(p,vec3(-.16,-1.02,.55),vec3(-.10,-1.42,.60),.010),2.,p); }` },

  // Cut off on a vowel. The rest of it is on the spool.
  sudden_squall: { ...cold, life: { FALTER: 0.85 }, lamps: [{ at: [0.25, -0.45, 0.35], colour: [0.30, 0.75, 1.05], by: 'falter()' }], defs: {}, glsl: `${BODY}
void part(vec3 p){ vec3 q=turned(p,-.28,.0,-.08); float cut=length((q-vec3(.38,-.62,.55))*vec3(1.,.92,.8))-.66+.16*(abs(fract(q.y*3.1+q.x*2.)-.5))+.14*abs(fract(q.x*3.7-q.y*1.6)-.5); U(smax(mask(q,.92,.95),-cut,.01),10.,q); stand(p); U(smax(ell(q-vec3(0,.12,-.16),vec3(.62,.72,.56)),-ell(q-vec3(.30,-.50,.35),vec3(.62,.52,.55)),.05),8.,q);
  vec3 s=rz(q-vec3(.30,-.44,.28),.12); U(cyx(s,.205+.007*sin(s.x*150.+TAU*9.*uT),.30),3.,s); U(cyx(vec3(abs(s.x)-.33,s.yz),.255,.028),5.,s); U(cyx(s,.05,.52),26.,s); vec3 a=vec3(.10+.14*wave(1.,.0),.24,.30); U(caps(s,vec3(.62,.36,.10),a,.026),5.,s); U(cyy(s-a+vec3(0,.03,0),.060,.045),5.,s); U(caps(s,a,a-vec3(.02,.04,.20),.010),26.,s);
  for(int i=0;i<7;i++){ float k=float(i); vec3 c=vec3(.62+.13*k+.1*sin(k*5.),-.55-.20*k+.25*sin(k*2.3),.62+.12*sin(k*3.))+.06*vec3(wave(1.,k*.21),wave(1.,k*.37+.1),0); vec3 f=rx(ry(rz(q-c,k*1.7+.5*wave(1.,k*.3)),k+.6*wave(1.,k*.43)),k*2.1); U(cb(f,vec3(.11-.008*k,.075,.018),.02),10.,f+k); } }` },

  // The porter's coat, buttoned over nobody, and the odds.
  chance_of_rain: { ...cold, life: { PEEK: [-1, 0.1, 0] }, defs: { CLOTH: [0.050, 0.062, 0.085], PAINT: [0.55, 0.05, 0.03] }, glsl: `${BODY}
void part(vec3 p){ vec3 q=turned(p-vec3(0,.10,0),.14,.06,-.03); U(mask(q,.96,1.0),10.,q); behind(q); U(cyy(p-vec3(0,-1.0,-.28),.20,.5),8.,p);
  vec3 g=rx(q-vec3(0,.60,.735),.42); U(cyz(g,.265,.045),5.,g); U(cyz(g-vec3(0,0,.03),.225,.03),18.,g); for(int i=0;i<11;i++){ float a=-2.0+.4*float(i); vec2 v=vec2(sin(a),cos(a)); U(caps(g,vec3(v*.165,.062),vec3(v*(i==5?.215:.200),.062),.0085),11.,g); } float at=.40-.55*wave(1.,.0)+.12*wave(6.,.1); vec2 v=vec2(sin(at),cos(at)); U(caps(g,vec3(-v*.05,.075),vec3(v*.185,.075),.013),27.,g); U(length(g-vec3(0,0,.07))-.028,5.,g);
  float c=shoulders(p,1.04)-.03; U(c+.02*sin(p.x*5.+p.y*4.),2.,p); vec3 a=vec3(abs(p.x),p.yz); float col=max(abs(length((p.xz+vec2(0,.22))*vec2(1.,.92))-(.56+.20*(p.y+1.15)))-.055,abs(p.y+1.02+.30*smoothstep(-.1,.6,p.z))-.34); col=max(col,.10-abs(p.x)*1.0+.0*p.z-step(p.z,.0)); U(col*.75,2.,p); U(cb(rz(rx(a-vec3(.34,-1.58,.60),-.20),-.42),vec3(.17,.42,.030),.03),2.,p); for(int i=0;i<3;i++) U(ell(p-vec3(-.03,-1.50-.26*float(i),.80+.03*float(i)),vec3(.060,.060,.028)),5.,p); U(max(abs(p.x)-.012,max(abs(c)-.03,-p.z)),11.,p);
  for(int i=0;i<8;i++){ float k=float(i); if(i>4) break; vec3 d=q-(i<3?vec3(.31-.62*mod(k,2.)+.03*k,-.12-.13*k,.735-.03*k):vec3(.02-.05*(k-3.),-1.02-.17*(k-3.),.55)); vec2 run=trickle(fract(k*.37)); d.y+=.7*run.x; d.y*=.55; U((length(d)-.034*run.y+.016*clamp(d.y*20.,-1.,1.))*.6,12.,d); } }` },

  // The bell on the sea bed, and somebody still counting breaths in it.
  pressure_drop: { ...cold, life: { SWAY: [0.03, 0.03, 0.02], PEEK: [0.42, 0.30, 0] }, keyColour: [0.85, 1.0, 1.15], lamps: [{ at: [0, 0.05, 0.62], colour: [0.40, 0.85, 1.05] }], defs: {}, glsl: `${BODY}
void part(vec3 p){ vec3 q=turned(p,.20,.03,.0); vec3 c=q-vec3(0,.10,-.10); float s=max(abs(length(c)-1.10)-.05,-(length(c.xy-vec2(0,-.04))-.60+step(c.z,0.)*9.)); s=max(s,-1.02-q.y); U(s,10.,c); vec3 f=c-vec3(0,-.04,.92); U(torz(f,.64,.085),5.,f); U(torz(f-vec3(0,0,.07),.70,.035),10.,f); float a=atan(f.x,f.y)*12./6.28318, r=length(f.xy); vec3 b=vec3(r*sin((fract(a)-.5)*.5236),r*cos((fract(a)-.5)*.5236)-.66,f.z-.09); U(hexz(b,.050,.035),5.,b); for(int i=0;i<2;i++) U(caps(f,vec3(i==0?-.22:.22,-.62,.03),vec3(i==0?-.22:.22,.62,.03),.026),5.,f);
  U(mask(rz(ry(q-vec3(0,.05+.03*wave(2.,.1),.10),.22*wave(1.,.0)),.07*wave(1.,.3))/.66,.92,.9)*.66,10.,q+4.); U(length(c)-.70,11.,c);
  vec3 e=vec3(abs(c.x),c.yz); vec3 o=ry(e-vec3(.93,.02,.52),1.05); U(torz(o,.24,.055),5.,o); U(cyz(o,.22,.02),8.,o); vec3 t=rx(c-vec3(0,.86,.62),-.95); U(torz(t,.20,.05),5.,t); U(cyz(t,.18,.02),8.,t);
  vec3 k=p-vec3(0,-1.12,-.10); U(tory(k,.86,.10),5.,k); U(shoulders(p,1.0)-.10,10.,p); float an=atan(p.x,p.z+.1)*8./6.28318; vec3 n=vec3((fract(an)-.5)*.7,p.y+1.34,length(p.xz+vec2(0,.1))-.98); U(length(n)-.065,5.,n); for(int i=0;i<2;i++){ float g=i==0?-1.:1.; U(caps(p,vec3(g*.80,-.55,-.65),vec3(g*1.45,-1.5,-.2),.13)+.025*sin(p.y*42.),8.,p); }
  for(int i=-1;i<6;i++){ float j=float(i), up=j+uT, grown=smoothstep(-1.,-.3,up); if(grown>0.) U(length(p-vec3(1.12+.10*sin(up*4.),.10+.30*up,.35+.1*sin(up*2.)))-(.030+.022*mix(h11(j),h11(j+1.),uT))*grown,12.,p); } }` },

  // Clear to the sea. The sky is where its eyes should be.
  clear_skies: { ...cold, life: { PEEK: [-1, 0.1, 0], FALTER: 0.45 }, key: [-0.4, 0.78, 0.55], keyColour: [1.3, 1.25, 1.15], back: [0.075, 0.125, 0.165], lamps: [{ at: [0, 0.05, 1.5], colour: [0.18, 0.42, 0.62] }], defs: {}, glsl: `${BODY}
void part(vec3 p){ vec3 q=turned(p,-.10,-.10,.0); vec3 a=vec3(abs(q.x),q.yz); float hole=ell(a-vec3(.29,.045,.70),vec3(.150,.080,.25)); U(smax(mask(q,.94,.85),-hole,.02),10.,q); U(ell(a-vec3(.29,.045,.50),vec3(.19,.13,.10)),12.,q); U(ell(q-vec3(0,.12,-.20),vec3(.62,.72,.50)),8.,q); stand(p);
  vec3 h=p-vec3(0,.16,-.75); float r=length(h.xy), an=atan(h.x,h.y)+TAU/12.*uT; U(max(abs(r-1.10)-.045,abs(h.z)-.04),5.,h+3.); float n=24., id=floor(an/6.28318*n+.5), s=an-id*6.28318/n; vec3 y=vec3(r*sin(s),r*cos(s),h.z); float L=mod(id,2.)<.5?1.62:1.40; U(max(max(abs(y.x)-.060*(L+.06-y.y)/(L-1.1),1.14-y.y),max(y.y-L,abs(y.z)-.022))*.7,10.,y); U(torz(h,1.24,.014),5.,h+3.);
  for(int i=0;i<3;i++) U(max(abs(q.y-.62-.10*float(i))-.012,abs(mask(q,.94,.85))-.006)*1.,5.,q+3.); }` },

  // Six drops before tea. The bean has taken.
  steady_drizzle: { ...cold, keyColour: [1.05, 1.12, 1.08], defs: { PAINT: [0.34, 0.13, 0.07] }, glsl: `${BODY}
void leaf(vec3 p,vec3 at,float a,float b,float s){ a+=.05*wave(1.,at.x); b+=.10*wave(1.,at.y)+.05*wave(3.,at.x+at.y); vec3 q=rx(rz(p-at,a),b)/s; q.z+=.9*q.x*q.x-.25*q.y*q.y; float v=clamp((q.y+.24)/.54,0.,1.), w=.235*pow(v,.42)*pow(1.-v,.85)*1.65; float vein=.010*(1.-smoothstep(.0,.02,min(abs(q.x),abs(fract((q.y-abs(q.x)*.9)*9.)-.5)*.11))); U((length(vec3(max(abs(q.x)-w,0.),max(abs(q.y-.03)-.27,0.),q.z))-.016+vein)*s*.5,24.,q*2.); }
void bloom(vec3 p,vec3 at,float s){ s*=1.+.07*wave(1.,at.x); vec3 q=(p-at)/s; float a=atan(q.x,q.y); U((ell(q-vec3(0,.02,0),vec3(.12+.022*sin(a*5.),.12,.06)))*s*.8,25.,q); U((ell(q-vec3(0,-.04,.06),vec3(.055,.07,.05)))*s,25.,q+2.); }
void part(vec3 p){ vec3 q=turned(p,.18,.05,-.10); U(mask(q,.98,.95),10.,q); behind(q); stand(p);
  for(int i=0;i<2;i++){ float e=i==0?1.:-1.; vec3 a=vec3(e*.25,-1.9,.45); for(int j=1;j<13;j++){ float t=float(j)/12., g=-2.75+t*4.3; vec3 b=vec3(e*(-.80*sin(g)+.10*sin(t*17.)),-.02-.92*cos(g)*-1.*-1.+.04*sin(t*23.),.38+.16*sin(t*14.)); if(j==1) b=vec3(e*.42,-1.05,.55); U(caps(q,a,b,.026-.010*t),24.,q); a=b; } }
  leaf(q,vec3(-.86,.10,.44),.9,-.3,1.25); leaf(q,vec3(-.70,.66,.42),.35,-.4,1.1); leaf(q,vec3(-.30,.98,.40),-.5,-.5,1.0); leaf(q,vec3(.84,.30,.42),-.8,-.3,1.25); leaf(q,vec3(.58,.82,.42),-.2,-.4,1.05); leaf(q,vec3(.90,-.28,.44),-1.6,-.2,1.2); leaf(q,vec3(-.80,-.46,.46),1.9,-.2,1.2); leaf(q,vec3(.42,-.98,.62),-2.2,-.1,1.15); leaf(q,vec3(-.44,-1.02,.60),2.5,-.1,1.25); leaf(q,vec3(.16,.42,.86),-2.0,-.35,.62);
  bloom(q,vec3(-.60,.90,.56),1.25); bloom(q,vec3(.90,.02,.56),1.15); bloom(q,vec3(.76,.62,.55),1.0); U(caps(q,vec3(-.92,-.12,.50),vec3(-1.02,-.70,.56),.042)+.012*sin(q.y*34.),24.,q);
  vec3 c=p-vec3(0,-1.86,.32); U(max(abs(length(c.xz)-(.60+.22*c.y))-.04,abs(c.y)-.30)*.9,20.,c); U(tory(c-vec3(0,.30,0),.67,.07),20.,c); U(max(length(c.xz)-.60,abs(c.y-.16)-.05)+.05*n3(p*9.),3.,c);
  for(int i=0;i<4;i++){ float k=float(i); vec3 d=q-vec3(-.36+.26*k,-.20-.20*k+.32*h11(k+2.),.80-.09*abs(k-1.2)); vec2 run=trickle(fract(k*.41)); d.y+=.7*run.x; d.y*=.6; U((length(d)-.026*run.y)*.6,12.,d); } }` },

  // A shepherd's saying, still listening for one cracked bell.
  red_sky: { ...cold, life: { KEYFIRE: 0.05 }, key: [0.70, 0.42, 0.55], keyColour: [2.1, 0.62, 0.30], rim: [0.85, 0.20, 0.10], back: [0.27, 0.055, 0.035], defs: { CLOTH: [0.19, 0.175, 0.16] }, lamps: [{ at: [-1.6, 0.9, 1.6], colour: [0.35, 0.48, 0.62] }], glsl: `${BODY}
void part(vec3 p){ vec3 q=turned(p,-.30,.08,.05); U(mask(q,.90,1.08),10.,q); behind(q);
  float h=ell(q-vec3(0,.16,-.22),vec3(1.02,1.16,1.0)); h=smin(h,ell(q-vec3(0,-.80,-.22),vec3(1.0,.62,.74)),.35); h=smax(h,-ell(q-vec3(0,-.06,.80),vec3(.70,.90,.95)),.10); float wool=.05*fbm3(q*9.)+.02*sin(atan(q.x,q.y)*17.); U(h+wool-.02,2.,q); U(shoulders(p,1.0)-.05+.06*fbm3(p*8.)+.02*sin(p.x*8.),2.,p);
  U(caps(p,vec3(-.42,-.88,.55),vec3(0,-1.16,.80),.018),3.,p); U(caps(p,vec3(.42,-.88,.55),vec3(0,-1.16,.80),.018),3.,p);
  vec3 b=p-vec3(0,-1.17,.84); b=rz(b,.15*wave(1.,.0)); b.y+=.33; b=rz(b,.10); float r=length(b.xz), R=.16+.13*(1.-smoothstep(-.32,.25,b.y))+.05*(1.-smoothstep(-.32,-.18,b.y)); float d=max(r-R,abs(b.y)-.29); d=smax(d,b.y-.24+.5*r*r,.05); float gap=max(abs(b.x-.045-.035*sin(b.y*24.))-.012,max(b.y-.06,-b.z)); d=max(d,-gap); U(d*.75,5.,b); U(torz(b-vec3(0,.31,0),.065,.022),5.,b); U(tory(b+vec3(0,.27,0),.325,.022),5.,b); U(length(b+vec3(0,.36,0))-.065,4.,b);
  U(caps(p,vec3(1.28,-2.2,.30),vec3(1.18,.70,.20),.045),19.,p.yxz); vec3 k=p-vec3(.93,.72,.19); U(max(torz(k,.25,.045),-k.y-.02),19.,k); U(caps(p,vec3(.68,.72,.19),vec3(.72,.55,.20),.045),19.,p); }` },

  // The first reading. She left tea for whoever came next.
  the_first_bulletin: { ...cold, life: { PEEK: [-1, 0.1, 0], MOUTH: [0.30, 0.45], PUFF: [-0.72, -1.05, 0.16] }, keyColour: [1.12, 1.08, 1.02], lamps: [{ at: [-0.75, -1.15, 1.5], colour: [0.75, 0.42, 0.18] }], defs: { PAINT: [0.36, 0.045, 0.035] }, glsl: `${BODY}
void part(vec3 p){ vec3 q=turned(p,-.20,.03,-.04); U(mask(q,.90,.82),10.,q); stand(p);
  float a=atan(q.x,q.y), hr=ell(q-vec3(0,.24,-.22),vec3(.84,.90,.86)); float wave=.030*sin(q.y*13.+2.*sin(q.x*3.)); hr=smax(hr+wave,-ell(q-vec3(0,-.10,.62),vec3(.60,.82,.62)),.06); hr=smin(hr,ell(vec3(abs(q.x)-.66,q.y+.42,q.z+.10),vec3(.24,.34,.34))+wave,.12); U(hr,10.,q+6.);
  vec3 e=vec3(abs(q.x),q.yz); vec3 c=e-vec3(.86,.02,-.02); U(cyx(c,.26,.085)-.02,8.,c); U(cyx(c-vec3(.10,0,0),.17,.03),5.,c); vec3 b=q-vec3(0,.10,-.06); U(max(length(vec2(length(b.xy*vec2(1.06,1.))-1.0,b.z))-.045,-b.y+.10),5.,b); U(caps(e,vec3(.92,.16,-.06),vec3(.92,.02,-.02),.03),5.,q);
  vec3 m=rx(rz(p-vec3(.56,-.98,1.02),.12),-.12); float body=max(cb(m,vec3(.25,.36,.17),.09)-.03,-1.); float slat=.020*sin(m.y*52.); U(body+slat*step(abs(m.y),.30),26.,m); U(cb(m,vec3(.295,.045,.20),.03),5.,m); U(max(abs(cb(m,vec3(.27,.38,.10),.09)-.045)-.02,abs(m.x)-.035),5.,m); U(caps(p,vec3(.60,-1.36,1.0),vec3(.66,-2.2,.9),.050),26.,p); U(cb(m+vec3(0,.46,0),vec3(.10,.07,.09),.02),5.,m);
  vec3 t=p-vec3(-.74,-1.46,.98); float r=length(t.xz); U(max(abs(r-(.225+.075*smoothstep(-.2,.2,t.y)))-.016,abs(t.y)-.185)*.85,10.,t+2.); U(max(r-.27,abs(t.y-.11)-.012),3.,t); U(torz(t-vec3(-.34,-.01,0),.095,.024),10.,t+2.); U(cyy(t+vec3(0,.215,0),.43,.016)-.012,10.,t+2.); U(max(abs(r-.285)-.022,abs(t.y-.165)-.010),27.,t); }` },
};

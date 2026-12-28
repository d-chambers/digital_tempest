// Caldian proxies: grown in ore, short-lived, numbered. Each stands before a ring of their own debts.
export const amber = { keyColour: [2.0, 1.55, 1.1], rim: [1.0, 0.42, 0.13], back: [0.16, 0.085, 0.045] };

export const caldian = {
  // Leather cap, goggles pushed up, and the letter gone soft at the corners.
  orsolya: { ...amber, life: { LUNGS: 1 }, defs: { SKIN: [0.50, 0.33, 0.245], PAINT: [0.50, 0.17, 0.045], IRIS: [0.07, 0.10, 0.07], LOOKAT: 'vec3(-.03,.01,0.)' }, glsl: `
void part(vec3 p){ halo(p); vec3 q=turned(p,.36,-.02,.04); person(q,.90,.88,.05,.35,.075); neck(p,.30);
  float cap=ell(q-vec3(0,.31,-.13),vec3(.80,.86,.93)); cap=smax(cap,.36-q.y-.12*abs(q.x)+.75*smoothstep(.45,.75,abs(q.x))*step(q.z,.35),.04); U(cap,3.,q); U(max(abs(cap)-.022,abs(q.y-.36+.12*abs(q.x))-.035),3.,q);
  for(int i=0;i<2;i++){ vec3 g=rx(q-vec3(i==0?-.25:.25,.68,.70),.52); U(cyz(g,.215,.075),5.,g); U(cyz(g-vec3(0,0,.05),.165,.045),8.,g); } U(caps(q,vec3(-.10,.71,.76),vec3(.10,.71,.76),.035),5.,q); U(max(abs(ell(q-vec3(0,.31,-.13),vec3(.82,.88,.95)))-.02,abs(q.y-.62-.18*q.z)-.055),3.,q);
  for(int i=0;i<9;i++){ float k=float(i); vec3 b=vec3(.62+.05*sin(k*3.14159)+.02*k,-.42-.165*k,-.02+.055*k-.0035*k*k); U(ell(turned(p,.36,-.02,.04)-b,vec3(.095,.115,.085)),21.,p-b); }
  U(tory(rx(p-vec3(0,-1.02,-.12),.12),.40,.15+.02*sin(atan(p.x,p.z)*9.)),20.,p); U(tory(rx(p-vec3(0,-1.22,-.08),-.1),.50,.13),20.,p); U(shoulders(p,.86),3.,p); U(max(abs(shoulders(p,.86)-.03)-.02,abs(p.x*.8+p.y+1.75)-.10),3.,p+3.);
  vec3 l=rz(rx(p-vec3(-.42,-1.38+.02*wave(1.,.1),.86),-.18+.05*wave(1.,.0)),.16+.03*wave(2.,.3)); float c=.012*n2(l.xy*6.); U(bx(l,vec3(.55,.355,.014))-.03-c,18.,l); U(max(max(abs(l.z)-.052,min(abs(l.x+.12),abs(l.y-.02))-.010),max(abs(l.x)-.585,abs(l.y)-.39)),2.,l); U(cb(l-vec3(.37,.20,.035),vec3(.10,.12,.012),.01),9.,l);
  for(int i=0;i<4;i++){ float k=float(i)*.125; U(caps(l,vec3(-.62,-.30+k,-.10),vec3(-.36,-.24+k,.095),.062),3.,l+k); } }` },

  // A cowl, and the lamp that has to last till morning.
  wick: { ...amber, life: { FIRE: 0.34 }, keyColour: [0.75, 0.70, 0.70], lamps: [{ at: [0.72, -1.0, 1.35], colour: [2.9, 1.3, 0.36] }], defs: { SKIN: [0.46, 0.32, 0.25], CLOTH: [0.115, 0.082, 0.058], AGE: '.9', IRIS: [0.12, 0.13, 0.13], LOOKAT: 'vec3(.03,-.02,0.)' }, glsl: `
void part(vec3 p){ halo(p); vec3 q=turned(p,-.24,.10,-.05); person(q,.80,1.08,-.2,.10,.055); neck(p,.27);
  float h=ell(q-vec3(0,.20,-.18),vec3(1.0,1.13,1.05)); h=smin(h,ell(q-vec3(0,-.75,-.25),vec3(.95,.60,.72)),.35); h=smax(h,-ell(q-vec3(0,-.02,.80),vec3(.62,.86,.95)),.12); h+=.022*sin(atan(q.x,q.y+.3)*13.+q.z*5.); U(h,2.,q); U(shoulders(p,.95)-.03+.03*sin(p.x*9.+p.y*3.),2.,p);
  U(caps(vec3(abs(q.x),q.yz),vec3(.10,.23,.80),vec3(.40,.25,.66),.035),21.,q);
  vec3 l=p-vec3(.72,-.68,.95); l=rz(rx(l,.05*wave(2.,.1)),.10*wave(1.,.0)); l.y+=.6; U(cyy(l,.165,.27),7.,l); U(cyy(l+vec3(0,.33,0),.26,.055),5.,l); U(cyy(l-vec3(0,.32,0),.25,.045),5.,l); U(max(cyy(l-vec3(0,.43,0),.16,.09),length(l-vec3(0,.33,0))-.21),5.,l); U(torz(l-vec3(0,.60,0),.115,.022),5.,l);
  for(int i=0;i<5;i++){ float a=float(i)*1.2566+.3; U(caps(l,vec3(.225*cos(a),-.3,.225*sin(a)),vec3(.225*cos(a),.3,.225*sin(a)),.017),5.,l); }
  for(int i=0;i<4;i++){ float k=float(i)*.10; U(caps(p,vec3(.58+k*.7,-.60-k*.04,.92),vec3(.62+k*.75,-.70-k*.02,1.08),.058),1.,p+k); } U(caps(p,vec3(1.55,-1.5,.35),vec3(.86,-.62,.88),.17),2.,p); }` },

  // The hat, the whiskers, and one of the horse's oats.
  tolliver: { ...amber, defs: { SKIN: [0.55, 0.345, 0.25], HAIR: [0.30, 0.26, 0.21], CLOTH: [0.10, 0.075, 0.05], AGE: '.8', IRIS: [0.08, 0.12, 0.15], LOOKAT: 'vec3(.03,0.,0.)' }, glsl: `
void part(vec3 p){ halo(p); vec3 q=turned(p,-.34,.03,.07); person(q,1.04,1.22,.55,.55,.050); neck(p,.36);
  vec3 h=q-vec3(0,.56,-.06); float bend=.15*h.x*h.x-.05*h.z; vec3 b=vec3(h.x,h.y-bend,h.z*.92); U(cyy(b,1.27,.022)-.025,3.,h); float crown=smax(ell(h-vec3(0,.18,-.04),vec3(.76,.62,.80)),h.y-.60+.22*exp(-h.x*h.x*14.),.10); crown=max(crown,-h.y); U(crown,3.,h); U(max(crown-.022,abs(h.y-.13)-.075),20.,h);
  vec3 a=vec3(abs(q.x),q.yz); float w=smin(caps(a,vec3(.04,-.36,.86),vec3(.27,-.45,.78),.095),caps(a,vec3(.27,-.45,.78),vec3(.52,-.33,.62),.060),.09); U(w+.012*sin(q.x*70.+q.y*30.),21.,q); U(ell(a-vec3(.62,-.24,.22),vec3(.13,.30,.20))+.012*sin(q.y*60.),21.,q); U(caps(a,vec3(.10,.23,.80),vec3(.42,.22,.66),.045),21.,q);
  vec3 o=q; o.y+=.13*(wave(2.,.0)+.5*wave(5.,.2))*clamp(-q.x-.12,0.,1.); U(caps(o,vec3(-.12,-.51,.80),vec3(-.62,-.66,1.22),.014),18.,o); for(int i=0;i<5;i++){ float k=float(i); U(ell(o-vec3(-.50-.055*k,-.62-.012*k+.045*(mod(k,2.)-.5),1.10+.045*k),vec3(.052,.030,.028)),15.,o+k); }
  U(shoulders(p,1.02),2.,p); vec3 c=vec3(abs(p.x),p.yz); U(cb(rz(rx(c-vec3(.46,-1.18,.10),-.25),.42),vec3(.14,.42,.38),.05),2.,p); U(max(abs(shoulders(p,1.02)-.045)-.03,abs(p.x-.75*p.y-1.35)-.11),3.,p); vec3 r=p-vec3(-.20,-1.72,.56); U(torz(r,.17,.032),5.,r); }` },

  // A loupe, a needle held in the teeth, and somebody's stitching down the cheek.
  mercy: { ...amber, defs: { SKIN: [0.44, 0.285, 0.21], PAINT: [0.20, 0.19, 0.155], CLOTH: [0.09, 0.08, 0.075], AGE: '.35', IRIS: [0.09, 0.07, 0.045], LOOKAT: 'vec3(0.,-.02,0.)', MARK: `{ vec2 s=q.xy-vec2(-.42,-.20); s=mat2(.90,.436,-.436,.90)*s; float on=step(.3,q.z)*step(abs(s.y),.30); float x=s.x+.025*sin(s.y*14.); c=mix(c,vec3(.20,.045,.035),on*(1.-smoothstep(.006,.022,abs(x)))); float k=fract(s.y*13.)-.5; c=mix(c,vec3(.012),on*(1.-smoothstep(.05,.10,abs(k)))*(1.-smoothstep(.058,.066,abs(x)))); }` }, glsl: `
void part(vec3 p){ halo(p); vec3 q=turned(p,.18,.05,-.09); person(q,1.0,1.0,.35,-.1,.065); neck(p,.32);
  float k=ell(q-vec3(0,.29,-.15),vec3(.80,.86,.94)); k=smax(k,.40-q.y+.9*smoothstep(.45,.75,abs(q.x))*step(q.z,.45)*-1.,.04); U(k+.010*sin(q.x*17.+q.y*9.),20.,q); U(max(abs(k)-.028,abs(q.y-.42)-.045),20.,q); U(ell(q-vec3(-.70,-.62,-.38),vec3(.16,.36,.12)),20.,q);
  vec3 g=q-vec3(.29,.055,.80+.05*once(.44,.30,.10)); U(max(cyz(g,.205,.13),-cyz(g-vec3(0,0,.1),.155,.12)),5.,g); U(cyz(g-vec3(0,0,-.02),.17,.06),8.,g); U(torz(g-vec3(0,0,.13),.18,.028),5.,g); U(max(abs(face(q,1.0,.6,.35,0.)-.022)-.014,abs(q.y-.10+.10*q.x)-.032),3.,q); vec3 g2=rz(rx(q-vec3(.52-.05*once(.40,.45,.08),.22+.05*once(.40,.45,.08),.90),.2),.9); U(cyz(g2,.12,.018),5.,g2); U(cyz(g2,.095,.026),8.,g2);
  vec3 dip=vec3(0,.05*(wave(2.,.0)+.4*wave(5.,.1)),0); U(caps(q,vec3(-.06,-.505,.80),vec3(-.62,-.60,1.10)+dip,.013),26.,q); vec3 a=vec3(-.61,-.60,1.10)+dip; for(int i=0;i<7;i++){ float t=float(i+1)/7.; vec3 b=vec3(-.61+.42*t,-.60-1.25*t+.35*t*t,1.10-.28*t)+(1.-t)*dip+vec3(.06*sin(3.14159*t)*wave(1.,.2),0,0); U(caps(q,a,b,.0085),2.,q); a=b; }
  U(shoulders(p,.93),2.,p); vec3 c=vec3(abs(p.x),p.yz); U(max(abs(shoulders(p,.93)-.04)-.028,abs(c.x-.46-.06*p.y)-.13),3.,p); for(int i=0;i<4;i++){ float x=float(i)*.15; U(caps(p,vec3(-.28+x,-1.72,.62),vec3(-.27+x,-1.42-.05*sin(x*30.),.66),.022),26.,p); } }` },

  // What is left of a door, five strokes on it, and the hands that knocked.
  ram: { ...amber, life: { BREATH: 0.024 }, key: [-0.7, 0.55, 0.5], defs: { SKIN: [0.50, 0.315, 0.235], PAINT: [0.50, 0.19, 0.05], AGE: '.45', IRIS: [0.06, 0.05, 0.04], MARK: '{ float s=(1.-smoothstep(.010,.030,abs(q.x-.20-.35*(q.y-.3)))); c=mix(c,c*vec3(1.4,.75,.70),s*step(.2,q.z)*step(.02,q.y)*step(q.y,.62)*.9); c*=1.-.35*smoothstep(.45,.75,n3(q*60.))*(1.-smoothstep(-.45,-.25,q.y)); }' }, glsl: `
void part(vec3 p){ halo(p); vec3 q=turned(p-vec3(0,.12,0),.10,.13,.03); vec3 f=q; f.x+=.045*exp(-49.*(q.y+.02)*(q.y+.02))*smoothstep(.6,.8,q.z); U(face(f,1.20,1.22,.35,-.55),1.,q); eyes(q,.045,1.); ears(q); U(caps(vec3(abs(q.x),q.yz),vec3(.08,.19,.79),vec3(.44,.23,.62),.058),1.,q); U(smin(caps(p,vec3(0,-.35,-.14),vec3(0,-1.6,-.24),.47),caps(vec3(abs(p.x),p.yz),vec3(.25,-.75,-.25),vec3(1.0,-1.35,-.35),.26),.3),1.,p);
  vec3 s=vec3(abs(p.x)-1.22,p.y+1.18,p.z+.2); U(max(ell(s,vec3(.55,.50,.55)),-ell(s+vec3(.1,.14,0),vec3(.50,.45,.50))),9.,s); U(torz(ry(s-vec3(0,-.10,.1),.3),.50,.035),4.,s);
  vec3 d=rz(rx(p-vec3(0,-1.52,.80),-.10),-.03); float w=cb(d,vec3(1.30,.60,.075),.04); U(w,9.,d); U(cb(vec3(d.x,abs(d.y)-.54,d.z-.07),vec3(1.32,.07,.035),.02),4.,d); vec2 r=vec2(abs(mod(d.x+.13,.26)-.13),abs(abs(d.y)-.54)); U(length(vec3(r,d.z-.115))-.030,4.,d);
  for(int i=0;i<4;i++) U(caps(d,vec3(-.42+.16*float(i),-.24,.085),vec3(-.40+.16*float(i),.28,.085),.021),18.,d); U(caps(d,vec3(-.60,-.12,.09),vec3(.26,.14,.09),.021),18.,d);
  for(int j=0;j<2;j++){ float e=j==0?-1.:1.; for(int i=0;i<4;i++){ float k=float(i)*.135; vec3 a=vec3(e*(.62+k),-.84+.02*sin(k*9.),.82); if(j==0) a.y+=.10*(once(.30+.045*float(3-i),.10,.04)+once(.47+.045*float(3-i),.10,.04)); U(caps(p,a+vec3(0,-.02,-.12),a+vec3(0,-.12,.17),.075),i==1||i==2?18.:1.,p+k); } U(caps(p,vec3(e*.80,-.98,.50),vec3(e*1.0,-1.6,.2),.20),18.,p); } }` },

  // One eye to the glass. He gives the view from left to right.
  ansgar: { ...amber, life: { SWAY: [0.10, 0.018, 0.014], GLANCE: [0.55, 0.16, 0.03, 0.01] }, keyColour: [2.1, 1.95, 1.75], defs: { SKIN: [0.53, 0.37, 0.30], PAINT: [0.17, 0.20, 0.20], CLOTH: [0.12, 0.10, 0.08], AGE: '.3', IRIS: [0.16, 0.19, 0.20], LOOKAT: 'vec3(-.02,0.,0.)' }, glsl: `
void part(vec3 p){ halo(p); vec3 q=turned(p,.24,-.03,-.03); person(q,.94,1.05,-.1,0.,.07); neck(p,.30);
  float c=ell(q-vec3(0,.38,-.13),vec3(.77,.78,.90)); float rib=.016*sin(atan(q.x,q.z+.14)*34.); U(smax(c+rib,.50-q.y,.03),20.,q); U(max(abs(c+.03)-.055+rib,abs(q.y-.53)-.10)-.02,20.,q);
  float s=face(q,1.05,1.0,.3,0.)-.055; s=smax(s,q.y+.62+.10*abs(q.x),.05); s=smin(s,tory(rx(q-vec3(0,-1.02,.0),.1),.46,.17),.15); U(s+.013*sin(q.y*38.+3.*sin(q.x*5.)),2.,q);
  vec3 g=q-vec3(-.29,.05,.72); g=ry(g,.10); float far=.10*once(.26,.50,.12); U(cyz(g-vec3(0,0,.12),.135,.12),3.,g); U(cyz(g-vec3(0,0,.42),.115,.26),5.,g); U(cyz(g-vec3(0,0,.82+far),.150,.20),5.,g); U(torz(g-vec3(0,0,1.02+far),.150,.028),5.,g); U(torz(g-vec3(0,0,.62),.135,.024),5.,g); U(cyz(g-vec3(0,0,1.0+far),.13,.02),8.,g);
  for(int i=0;i<4;i++){ float k=float(i)*.115; U(caps(g,vec3(-.17,-.10,.34+k),vec3(.02,-.205,.36+k),.055),3.,g+k); } U(smin(caps(g,vec3(-.06,-.24,.50),vec3(-.62,-1.02,.55),.13),caps(g,vec3(-.62,-1.02,.55),vec3(-.85,-1.9,-.2),.20),.12)+.012*sin(g.y*22.+g.x*9.),2.,g); U(ell(q-vec3(.42,.16,.60),vec3(.15,.035,.06)),21.,q);
  U(shoulders(p,.92),2.,p); for(int i=0;i<4;i++){ float k=float(i); vec3 r=rx(rz(p-vec3(.92,-1.62+.03*k,.04),-.55),1.25-.05*k); U(torz(r-vec3(0,0,.085*k-.1),.52-.02*k,.052)+.008*sin(atan(r.x,r.y)*60.),18.,r); } }` },

  // Broth, soot, and light from the stove.
  dorcas: { ...amber, life: { FIRE: 0.30, PUFF: [0.95, -0.25, 0.13] }, keyColour: [1.5, 1.2, 0.95], lamps: [{ at: [0.1, -1.75, 1.7], colour: [2.7, 1.05, 0.26] }], defs: { SKIN: [0.56, 0.35, 0.265], PAINT: [0.26, 0.055, 0.035], CLOTH: [0.12, 0.085, 0.06], HAIR: [0.34, 0.31, 0.28], AGE: '.7', IRIS: [0.09, 0.075, 0.05] }, glsl: `
void part(vec3 p){ halo(p); vec3 q=turned(p,-.16,.04,.06); vec3 f=q*vec3(.90,1.,1.); U(face(f,1.22,1.12,1.0,.75)*.9,1.,q); eyes(f,.045,1.); neck(p,.42);
  float a=atan(q.x,q.y-.05), c=ell(q-vec3(0,.36,-.22),vec3(.98,.92,.94)); c=smax(c,.10-q.y*.55-.42*(.35-q.z)*1.0,.05); c=smax(c,-ell(q-vec3(0,.0,.75),vec3(.80,.62,.75)),.05); U(c+.022*sin(q.x*9.+q.y*5.+3.*n3(q*3.)),20.,q); U(ell(rz(q-vec3(.10,1.22,.18),.4),vec3(.24,.13,.16)),20.,q); U(caps(q,vec3(.16,1.22,.2),vec3(.46,1.40,.25),.065),20.,q); U(caps(q,vec3(.05,1.22,.2),vec3(-.24,1.42,.2),.060),20.,q); U(caps(vec3(abs(q.x),q.yz),vec3(.13,.235,.77),vec3(.42,.225,.64),.028),21.,q); U(caps(q,vec3(-.30,.56,.70),vec3(-.62,.10,.60),.022),21.,q); U(caps(q,vec3(.34,.56,.69),vec3(.58,.24,.62),.018),21.,q);
  U(shoulders(p,1.10)-.04+.025*sin(p.x*7.-p.y*6.),2.,p); vec3 k=p-vec3(0,-1.25,.42); U(ell(k,vec3(.24,.15,.14)),2.,k); U(caps(k,vec3(.1,-.05,0),vec3(.30,-.62,.22),.10),2.,k); U(caps(k,vec3(-.1,-.05,0),vec3(-.26,-.56,.22),.10),2.,k); U(max(abs(shoulders(p,1.10)-.05)-.035,abs(p.x)-.52+.25*(p.y+1.6)),18.,p);
  vec3 l=rz(p-vec3(.98,-.66+.03*wave(2.,.1),.72),-.16+.05*wave(1.,.0)); U(caps(l,vec3(0,-1.3,0),vec3(0,.10,0),.036),26.,l); vec3 b=l-vec3(-.03,.34,.05); float bowl=max(abs(length(b)-.27)-.022,b.y-.06); U(bowl,26.,b); U(max(length(b)-.255,b.y-.02),5.,b);
  for(int i=0;i<4;i++){ float t=float(i)*.12; U(caps(l,vec3(-.09,-.78+t,.02),vec3(.07,-.76+t,.09),.062),1.,l+t); } }` },

  // Two centuries on ice. The iron collar came later; the pencil was always there.
  number_one: { ...amber, life: { SWAY: [0.02, 0.012, 0.008], FIRE: 0.35, BLINK: [0.46, -1], MOTES: [0.10, 0.13, 0.16], PUFF: [0.02, -0.62, 0.10] }, keyColour: [1.0, 1.18, 1.35], rim: [0.40, 0.70, 0.95], back: [0.085, 0.085, 0.085], lamps: [{ at: [0.9, -1.5, 1.2], colour: [1.3, 0.62, 0.2] }], defs: { SKIN: [0.47, 0.42, 0.40], VEINS: '1.7', GRIME: '.35', AGE: '1.', IRIS: [0.22, 0.26, 0.28], LOOKAT: 'vec3(0.,-.01,0.)', MARK: '{ float frost=smoothstep(.52,.74,fbm3(q*5.)+.25*n.y); c=mix(c,vec3(.46,.54,.60),frost*.65); }' }, glsl: `
void part(vec3 p){ halo(p); vec3 q=turned(p-vec3(0,.05,0),.14,.02,0.); vec3 f=q; float sag=.012*sin(q.y*30.+2.*sin(q.x*7.))*(1.-smoothstep(-.4,-.1,q.y)); U(face(f,.90,1.18,.30,-.35)+sag,1.,q); eyes(q,.062,1.); ears(q); U(caps(p,vec3(0,-.45,-.14),vec3(0,-1.6,-.24),.27)+.02*sin(atan(p.x,p.z)*9.),1.,p);
  U(caps(q,vec3(.78,.24,.42),vec3(.80,.07,-.42),.036),9.,q); U(caps(q,vec3(.775,.27,.50),vec3(.78,.24,.42),.022),18.,q);
  vec3 c=p-vec3(0,-1.28,-.10); float r=length(c.xz*vec2(.92,1.)); float flare=.66+.24*smoothstep(-.3,.45,c.y); U(max(abs(r-flare)-.045,abs(c.y-.04+.10*c.z)-.40),4.,c); U(length(vec2(r-.90,c.y-.44+.10*c.z))-.05,5.,c); U(length(vec2(r-.68,c.y+.34+.10*c.z))-.06,5.,c); float an=atan(c.x,c.z)*12./6.28318; vec3 b=vec3((fract(an)-.5)*.42,c.y-.18+.1*c.z,r-.80); U(length(b)-.045,5.,b);
  U(shoulders(p,.98)-.02,4.,p); vec3 t=p-vec3(0,-1.60,.88); t.y-=.24; t=rz(t,.05*wave(2.,.0)); t.y+=.24; t=rz(t,.05); U(cb(t,vec3(.30,.215,.025),.05),5.,t); U(caps(t,vec3(.02,-.12,.03),vec3(.02,.12,.03),.030),11.,t); U(caps(t,vec3(.02,.12,.03),vec3(-.06,.06,.03),.026),11.,t); U(caps(t,vec3(-.06,-.125,.03),vec3(.10,-.125,.03),.024),11.,t); vec3 h=vec3(abs(t.x)-.22,t.y-.24,t.z); U(torz(h,.055,.016),4.,h);
  for(int i=0;i<2;i++){ float e=i==0?-1.:1.; float x=.03*wave(3.,.25+.25*e); U(caps(p,vec3(e*.78,-1.05,-.1),vec3(e*1.25,-.72+x,-.55),.075)+.012*sin(p.y*60.),4.,p); U(caps(p,vec3(e*1.25,-.72+x,-.55),vec3(e*1.6,-1.6,-.6),.075)+.012*sin(p.y*60.),4.,p); } }` },
};

// The plain the three stand on: cracked rock with ore burning under it, and what each side has built far behind.
// It has the form of a machine's model, so that the painter can draw it in the same way.
export const land = {
  careful: 0.62,
  uniformGlsl: 'uniform float uBuilt; /* 0 leaves out what the sides have built */',
  uniforms(gl, prog, { built }) { gl.uniform1f(prog.u('uBuilt'), built ? 1 : 0); },
  parts: { land: { centre: 0, half: 600, glsl: `
vec2 cracksAt(vec2 x){ vec2 n=floor(x),f=fract(x),mg,mr; float md=8.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j),r=g+.12+.76*h22(n+g)-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } }
  md=8.; for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(i,j),r=g+.12+.76*h22(n+g)-f; if(dot(mr-r,mr-r)>.00001) md=min(md,dot(.5*(mr+r),normalize(r-mr))); }
  return vec2(md,h21(n+mg)); }
/* How much ore is near the surface: a pool under the beast, veins from it, and a stream toward the viewer. */
float ore(vec2 p){ float pool=1.-smoothstep(5.,34.,length((p-vec2(0,4))*vec2(.72,1.))); float bend=5.*sin(p.y*.11+.6)+2.*sin(p.y*.27); float stream=(1.-smoothstep(1.5,11.,abs(p.x-bend)))*smoothstep(2.,14.,p.y); float far=smoothstep(.56,.70,fbm2(p*.035+4.))*.55*smoothstep(-160.,-20.,p.y); return clamp(max(pool,max(stream,far))-.35*n2(p*.16),0.,1.); }
float swell(vec2 p){ float near=smoothstep(70.,20.,length(p-vec2(0,2))); float h=(fbm2(p*.055+9.)-.5)*mix(5.,1.2,near)+(fbm2(p*.31)-.5)*.75;
  float back=smoothstep(-80.,-330.,p.y); float ridge=1.-abs(2.*fbm2(p*.0085+vec2(3.7,1.))-1.); return h+back*(ridge*ridge*30.*smoothstep(30.,220.,abs(p.x))+3.*ridge); }
void part(vec3 p){
  float h=swell(p.xz), d=p.y-h;
  if(d<2.5&&p.z>-190.){ vec2 q=p.xz+1.1*(vec2(n2(p.xz*.45),n2(p.xz*.45+7.))-.5); vec2 v=cracksAt(q*.23); float o=ore(p.xz), w=.012+.10*o*o; float cut=smoothstep(w+.05,w*.55,v.x); h+=(v.y-.5)*.75*(.4+.6*o)+.22*fbm2(p.xz*1.7)-.20*(1.-smoothstep(0.,.16,v.x)); h-=cut*(.35+1.25*o); d=p.y-h;
    float w2=smoothstep(.05,.0,cracksAt(q*.71+3.).x-.012); d+=w2*.10; U(d,cut*o>.33?2.:1.,vec3(v.x-w,o,v.y)); }
  else U(d,1.,vec3(1,0,.5));
  if(uBuilt>.5&&p.z<-70.){
    /* Caldian headframes: four legs, cross ties, a winding wheel, a lamp on top */
    for(int i=0;i<4;i++){ float k=float(i); vec3 b=k<.5?vec3(-27.,-2.,-96.):k<1.5?vec3(-112.,-2.,-120.):k<2.5?vec3(-172.,-2.,-190.):vec3(-62.,-2.,-230.); float s=k<.5?.62:k<1.5?1.:1.15; vec3 q=(p-b)/s; float lim=length(q.xz)-14.; if(lim>6.){ U(lim*s,1.,q); continue; }
      float u=clamp(q.y/38.,0.,1.), r=mix(7.,2.2,u); vec2 a=abs(q.xz); float leg=max(max(abs(a.x-r),abs(a.y-r))-.55,q.y-38.); float seg=(fract(q.y/6.3)-.5)*6.3; float tie=max(max(abs(seg)-.32,max(a.x,a.y)-r-.3),-(max(a.x,a.y)-r+.5)); tie=max(tie,q.y-38.); float x=max(abs(a.x-r)-.2,abs(abs(q.z*1.-seg*r/3.1))-.35); x=max(x,max(a.y-r,q.y-38.)); float c=min(leg,min(tie,x)); vec3 w=q-vec3(0,41.,0); c=min(c,max(abs(length(w.xy)-4.2)-.45,abs(w.z)-.5)); c=min(c,max(min(abs(w.x),abs(w.y))-.22,max(length(w.xy)-4.2,abs(w.z)-.3))); c=min(c,bx(q-vec3(9.,4.,0),vec3(6.,5.,6.)));
      U(c*s*.75,3.,q); U((length(q-vec3(0,46.6,0))-.55)*s,4.,q); U((bx(q-vec3(9.,5.5,6.),vec3(3.6,.5,.2)))*s,4.,q); }
    /* Imperion's markers hang in the air and are perfectly still */
    for(int i=0;i<4;i++){ float k=float(i); vec3 b=k<.5?vec3(25.,20.,-96.):k<1.5?vec3(104.,27.,-120.):k<2.5?vec3(168.,34.,-190.):vec3(66.,30.,-230.); vec3 q=p-b; float l=k<.5?9.:k<2.5?15.:18.; float t=clamp(-q.y/l,-1.,1.), w=mix(3.4,1.,t*.5+.5); vec3 a=abs(q); float c=max(max(a.x-w,a.z-w*.6),a.y-l); c=max(c,(a.x+a.z-w*1.25)*.7071); U(c*.8,5.,q); U(max(max(a.x-.13,abs(q.z-w*.6)-.12),abs(q.y-1.)-l*.6),6.,q); }
  }
}` } },
  surface: `
void surface(float m,vec3 p,vec3 q,vec3 n,float convex,float broad,float ao,inout vec3 c,inout float gloss,inout float glow){
  float blotch=fbm2(p.xz*.8), fine=n3(p*5.);
  if(m<1.5){ c=mix(vec3(.034,.031,.034),vec3(.085,.066,.055),smoothstep(.35,.7,blotch)); c=mix(c,vec3(.125,.10,.082),smoothstep(.6,.95,n.y)*smoothstep(.45,.7,fbm2(p.xz*2.3))*.6); c*=.7+.6*fine; gloss=.32+.5*smoothstep(.55,.7,n2(p.xz*.33+3.))*smoothstep(.8,.98,n.y);
    float hot=(1.-smoothstep(.0,.10,q.x))*q.y*q.y; c=mix(c,vec3(.9,.17,.022),hot*.55); glow=hot*.40; }
  else if(m<2.5){ float crust=smoothstep(.42,.66,fbm2(p.xz*2.6+p.y)); c=mix(vec3(1.,.36,.055),vec3(.30,.035,.008),crust); glow=mix(1.5,.45,crust)*(.35+.65*q.y); gloss=.2; }
  else if(m<3.5){ c=vec3(.03,.028,.027); gloss=.3; }
  else if(m<4.5){ c=vec3(1.,.50,.13); glow=2.; }
  else if(m<5.5){ c=vec3(.23,.24,.245)*(.8+.4*fbm3(p*.4)); gloss=.4; }
  else { c=vec3(.40,.92,1.); glow=1.3; }
}`,
};

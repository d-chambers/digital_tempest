// Puts prepared ground and sprites together and lights them, then adds effects, glow and film response.
import { QUAD_VS, bindTextures, drawQuad, program, target, texture } from './gl.js';
import { NOISE } from './glsl.js';
import { CELL_GLSL, HEX_GLSL } from './ground.js';
import { DEPTH_RANGE, SHADOW_SPAN } from './sprites.js';
import { CAMERA, HEX, SUN, SUN_VIEW, dot } from './view.js';

const MAX_LIGHTS = 14;

const SPRITE_VS = `#version 300 es
uniform vec4 uRect; uniform vec2 uSize; void main(){ vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1)); vec2 s=uRect.xy+p*uRect.zw; gl_Position=vec4(s/uSize*2.-1.,0.,1.); }`;
// Drawn twice: the colour, and then the data. Each writes to a target with only its own pictures, because
// some graphics drivers crash when a picture is skipped with drawBuffers([NONE, ...]).
const COPY_FS = (data) => `#version 300 es
precision highp float; uniform sampler2D uA,uN,uM; uniform vec2 uOrg; uniform float uDepth,uCut,uGlow,uStep,uShow; uniform vec3 uTeam,uTint;
${data ? 'layout(location=0) out vec4 oN; layout(location=1) out vec4 oM;' : 'layout(location=0) out vec4 oA;'}
${NOISE}
void main(){
  if(uShow<1.&&h21(gl_FragCoord.xy)>uShow) discard;
  /* average the texels under this pixel, so a sprite can be shown smaller than it was drawn */
  int taps=uStep>1.02?int(ceil(uStep)):1; ivec2 size=textureSize(uA,0); vec2 g=(gl_FragCoord.xy-uOrg)*uStep; float cover=0.,two=0.,d=0.,gloss=0.; vec3 c=vec3(0),n=vec3(0); vec2 sa=vec2(0);
  for(int j=0;j<taps;j++) for(int i=0;i<taps;i++){ ivec2 t=ivec2(floor(g+((vec2(i,j)+.5)/float(taps)-.5)*uStep)); if(any(lessThan(t,ivec2(0)))||any(greaterThanEqual(t,size))) continue;
    vec4 A=texelFetch(uA,t,0); if(A.a<=0.) continue; vec4 N=texelFetch(uN,t,0), M=texelFetch(uM,t,0); float w=A.a; cover+=w;
    float b=M.y*255., k=b>127.5?(b-128.)/127.:0.; two+=w*(b>127.5?0.:b/127.); c+=w*A.rgb*A.rgb*mix(vec3(1.),uTeam,k);
    vec2 e=N.xy*2.-1.; vec3 v=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y); if(v.y<0.) v.xz=(1.-abs(v.zx))*vec2(v.x>=0.?1.:-1.,v.z>=0.?1.:-1.); n+=w*normalize(v);
    sa+=w*N.zw; gloss+=w*M.x; d+=w*((M.z*255.*256.+M.w*255.)/65535.-.5); }
  float all=float(taps*taps); if(cover/all<uCut) discard; float k=1./cover; d=d*k*${(DEPTH_RANGE * 2).toFixed(1)}+uDepth;
  ${data ? 'oN=vec4(normalize(n)*.5+.5,sa.x*k); oM=vec4(sa.y*k,gloss*k,two*k*uGlow,d);' : 'oA=vec4(sqrt(c*k*uTint),cover/all);'} gl_FragDepth=.5+d/600.; }`;

const WORLD = `
uniform vec3 uR,uU,uF; uniform vec2 uEye,uSize; uniform float uPpu;
vec3 worldAt(vec2 frag,float d){ vec2 s=(frag-uSize*.5)/uPpu+uEye; return uR*s.x+uU*s.y+uF*d; }`;

const SHADOW_FS = `#version 300 es
precision highp float; uniform sampler2D uM,uS; uniform vec3 uSR,uSU,uSF,uAt; uniform float uHalf,uLift,uShow; out vec4 o;
${WORLD}
void main(){ float d=texelFetch(uM,ivec2(gl_FragCoord.xy),0).w; vec3 p=worldAt(gl_FragCoord.xy,d)-uAt; p.y-=uLift; float z=dot(p,uSF)/(uHalf*${SHADOW_SPAN.toFixed(1)})+.5, bias=.45/(uHalf*${SHADOW_SPAN.toFixed(1)}); vec2 q=vec2(dot(p,uSR),dot(p,uSU))/uHalf;
  if(max(abs(q.x),abs(q.y))>.97) discard;
  float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283, s=0.; 
  for(int i=0;i<10;i++){ float r=sqrt((float(i)+.5)/10.)*.028, t=a+float(i)*2.4; float v=texture(uS,(q+r*vec2(cos(t),sin(t)))*.5+.5).x; s+=v>0.&&z>v+bias?1.:0.; }
  o=vec4(1.-s/10.*uShow); }`;

const LIGHT_FS = `#version 300 es
precision highp float; uniform sampler2D uA,uN,uM,uShade; uniform vec3 uSun; uniform vec4 uLP[${MAX_LIGHTS}]; uniform vec3 uLC[${MAX_LIGHTS}]; uniform int uLights; uniform sampler2D uBurnt,uMarks; uniform vec4 uArea; out vec4 o;
${WORLD}${NOISE}${HEX_GLSL}${CELL_GLSL}
float spec(vec3 n,vec3 l,vec3 v,float g){ vec3 h=normalize(l+v); float a=mix(6.,90.,g*g); return pow(max(dot(n,h),0.),a)*(a+8.)*.024*g; }
void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 A=texelFetch(uA,i,0), N=texelFetch(uN,i,0), M=texelFetch(uM,i,0); vec3 c=A.rgb*A.rgb, n=normalize(N.xyz*2.-1.), p=worldAt(gl_FragCoord.xy,M.w), v=-uF;
  float ao=M.x,g=M.y,glow=M.z, sun=min(N.w,texelFetch(uShade,i,0).x);
  /* sprites clear the first picture's fourth number, so this is bare ground */
  bool bare=A.a>.5; if(bare){ float burnt=texture(uBurnt,(p.xz-uArea.xy)/uArea.zw).x; burnt=smoothstep(.12,.85,burnt+(fbm2(p.xz*.9)-.5)*1.1*smoothstep(0.,.25,burnt)); c*=mix(vec3(1.),vec3(.27,.24,.24),burnt); g*=1.-.5*burnt; }
  vec3 key=vec3(3.5,2.95,2.35), rim=vec3(.27,.46,.82), sky=vec3(.17,.27,.46), bounce=vec3(.16,.085,.05); vec3 rl=normalize(vec3(.72,.34,-.60));
  float nl=max(dot(n,uSun),0.);
  vec3 L=key*nl*sun+(sky*(.55+.45*n.y)+bounce*(.5-.5*n.y))*ao+rim*max(dot(n,rl),0.)*ao;
  vec3 S=key*spec(n,uSun,v,g)*sun+rim*spec(n,rl,v,g)*ao+sky*pow(1.-max(dot(n,v),0.),4.)*g*ao;
  for(int k=0;k<uLights;k++){ vec3 d=uLP[k].xyz-p; float r=length(d); float f=max(0.,1.-r/uLP[k].w); if(f<=0.) continue; d/=r; f=f*f/(.22+r*r*.09); L+=uLC[k]*f*(max(dot(n,d),0.)*.92+.08)*(.35+.65*ao); S+=uLC[k]*f*spec(n,d,v,g); }
  vec3 col=c*L*max(0.,1.-.85*glow)+S*mix(.35,1.,g)*.5+c*glow*3.4;
  if(bare){ /* marks painted on hexes by the battle: a wash and an inner outline */
    vec2 cr=cellAt(p.xz); ivec2 at=ivec2(cr-uFirst); if(at.x>=0&&at.y>=0&&at.x<int(uGrid.x)&&at.y<int(uGrid.y)){ at.y*=2; vec4 wash=texelFetch(uMarks,at,0), edge=texelFetch(uMarks,at+ivec2(0,1),0);
      if(wash.a+edge.a>0.){ float sd=sideDist(p.xz,cr), px=1./uPpu, w=max(.10,.9*px); float level=smoothstep(.5,.8,n.y); col=mix(col,col*.55+wash.rgb*wash.rgb*.55,wash.a*level); float line=smoothstep(w+px,w,abs(sd-.10-w)); col=mix(col,edge.rgb*edge.rgb*.95,line*edge.a); } } }
  /* thin dust in the air settles in low ground */
  float haze=smoothstep(3.5,-1.5,p.y)*.22; col=mix(col,vec3(.10,.085,.095),haze);
  o=vec4(col,1.); }`;

const FX_VS = `#version 300 es
uniform vec2 uC,uX,uY,uSize; out vec2 vP; void main(){ vP=vec2(float((gl_VertexID&1)*2-1),float((gl_VertexID>>1)*2-1)); gl_Position=vec4((uC+uX*vP.x+uY*vP.y)/uSize*2.-1.,0.,1.); }`;
const FX_FS = `#version 300 es
precision highp float; in vec2 vP; uniform sampler2D uM; uniform int uKind; uniform vec3 uCol; uniform vec4 uP; uniform float uDepth,uSlope; uniform vec3 uHit,uRad,uAt; uniform vec4 uExtra; uniform float uArc[6]; out vec4 o;
${WORLD}${NOISE}
float hexd(vec2 p){ p=abs(p); return max(dot(p,vec2(.5,.866025)),p.x); }
vec2 hexc(vec2 p){ vec2 r=vec2(1.,1.7320508),h=r*.5; vec2 a=mod(p,r)-h,b=mod(p-h,r)-h; return dot(a,a)<dot(b,b)?a:b; }
void main(){ float sd=texelFetch(uM,ivec2(gl_FragCoord.xy),0).w; float soft=clamp((sd-uDepth-uSlope*vP.x)*.8+.6,0.,1.); float t=uP.x, seed=uP.y;
  if(uKind==0){ /* muzzle flash: tongue along +x with side jets */
    vec2 q=vP; q.x=(q.x+1.)*.5; float n=fbm2(vec2(q.x*4.-t*9.+seed,q.y*3.+seed)); float w=mix(.10,.42,sqrt(q.x))*(1.-q.x*.75)+.05; float f=smoothstep(w+.18*n,w*.15,abs(q.y))*smoothstep(1.,.35,q.x+.55*n)*smoothstep(0.,.09,q.x+.10*(1.-abs(q.y)*3.));
    float j=smoothstep(.12,.0,abs(q.x-.13)+.05*n)*smoothstep(.55,.05,abs(q.y)); f=max(f,j*.8); float hot=smoothstep(.35,1.,f*(1.25-q.x)); o=vec4(mix(uCol,vec3(1.,.93,.75),hot)*f*uP.z,f*.35)*soft; }
  else if(uKind==1){ /* bolt or tracer along x */ float f=exp(-vP.y*vP.y*9.)*smoothstep(-1.,.5,vP.x)*smoothstep(1.,.94,vP.x); float core=exp(-vP.y*vP.y*90.)*smoothstep(-.8,.7,vP.x)*smoothstep(1.,.96,vP.x); o=vec4(uCol*f*uP.z+vec3(1.,.95,.85)*core*uP.z*1.6,0.)*soft; }
  else if(uKind==2){ /* smoke or dust */ float r=length(vP); if(r>1.) discard; float n=fbm2(vP*1.7+seed+vec2(0,-t*.5)), n2v=fbm2(vP*1.7+seed+vec2(.18,.2)); float d=smoothstep(1.,.1,r+.75*(n-.42)); float lit=clamp(.55+(n-n2v)*4.+(vP.y-vP.x)*.22,.15,1.2); float a=d*uP.z*soft*.85; o=vec4(uCol*lit*a+uExtra.rgb*a*uExtra.w,a); }
  else if(uKind==3){ /* soft glow */ float r=length(vP); float f=pow(max(0.,1.-r),2.6); o=vec4(uCol*f*uP.z,0.)*soft; }
  else if(uKind==4){ /* shield, lit where it was struck */
    vec3 ro=worldAt(gl_FragCoord.xy,uDepth-30.)-uAt, a=ro/uRad, b=uF/uRad; float A=dot(b,b),B=dot(a,b),C=dot(a,a)-1.,D=B*B-A*C; if(D<0.) discard; D=sqrt(D); vec3 sum=vec3(0);
    for(int k=0;k<2;k++){ float T=(-B+(k==0?-D:D))/A; vec3 n=normalize((ro+uF*T)/uRad); float wd=uDepth-30.+T; float vis=smoothstep(-.25,.25,sd-wd); 
      float an=acos(clamp(dot(n,uHit),-1.,1.)); vec3 flat3=normalize(vec3(uHit.x,0,uHit.z)), side=normalize(cross(vec3(0,1,0),flat3)); float az=atan(dot(n,side),dot(n,flat3));
      float whole=uExtra.x; float face=whole>.5?.55:smoothstep(.66,.42,abs(az))*smoothstep(1.02,.7,abs(asin(clamp(n.y,-1.,1.))-.1)); float edge=whole>.5?0.:smoothstep(.09,.0,abs(abs(az)-.5))*smoothstep(1.02,.7,abs(asin(clamp(n.y,-1.,1.))-.1));
      vec2 uv=vec2(az,asin(clamp(n.y,-1.,1.)))*4.6; vec2 hc=hexc(uv); float cellr=h21(floor((uv-hc)*7.+.5)+seed); float hl=smoothstep(.36,.5,hexd(hc));
      float ring=exp(-pow((an-t*2.6)*4.2,2.)); float core=exp(-an*an*9.); float fade=exp(-t*3.6);
      float rim=pow(1.-abs(dot(n,uF)),2.);
      float i=(face*(.05+.62*hl+.22*cellr*hl)*(.25+1.8*ring+.6*exp(-an*1.7))+edge*.16+core*2.3*exp(-t*7.)+rim*face*.7)*fade*(k==0?1.:.38)*vis; sum+=mix(uCol,vec3(.92,.98,1.),clamp(core*1.4*exp(-t*7.)+ring*hl*.45,0.,1.))*i; }
    o=vec4(sum*uP.z,0.); }
  else if(uKind==6){ /* steady beam along x */ float f=exp(-vP.y*vP.y*7.), core=exp(-vP.y*vP.y*120.); float k=.85+.3*n2(vec2(vP.x*9.-t*40.,seed)); o=vec4((uCol*f*.55+vec3(.9,.98,1.)*core*2.2)*uP.z*k,0.)*soft; }
  else if(uKind==7){ /* marks on the ground under a machine: ring, facing chevron, shield arcs */
    vec2 s=(gl_FragCoord.xy-uSize*.5)/uPpu+uEye; vec3 ro=uR*s.x+uU*s.y; float T=(uAt.y+.12-ro.y)/uF.y; vec2 q=(ro+uF*T).xz-uAt.xz; vec2 h=abs(q); float sideD=${(HEX / 2).toFixed(2)}-max(h.x,h.x*.5+h.y*.866025); if(sideD<0.) discard;
    float seen=sd>T-.7?1.:0., px=1./uPpu; vec4 r=vec4(0);
    float az=atan(q.x,q.y); float off=az-uHit.x; off=atan(sin(off),cos(off));
    float w=uExtra.x+uExtra.y>.5?max(.075,1.5*px):max(.045,.9*px); float line=smoothstep(w+px,w,abs(sideD-.42)), dark=smoothstep(w+px*3.,w+px,abs(sideD-.42)); float notch=uExtra.y>.5?smoothstep(.0,.06,abs(sin(az*3.))-.30):1.; r=mix(r,vec4(.01,.012,.016,1.),dark*.6*notch); r=mix(r,vec4(uCol,1.),line*notch*(uExtra.x>.5?1.:.8));
    /* shield strength by side, read clockwise from the front; one unbroken band for an undivided shield */
    if(uExtra.z>0.){ float at=(uHit.x-az)/1.0471976; float id=mod(floor(at+.5),6.), in6=abs(fract(at+.5)-.5); float share=uArc[int(id)]; float bw=max(.12,1.2*px), band=smoothstep(bw+px,bw,abs(sideD-1.05)); float gap=uExtra.z>5.?smoothstep(.46,.43,in6):1.; float lit=share>.01?.22+.78*min(share,1.):0.;
      vec3 bc=share>.01?mix(vec3(.02,.08,.18),uExtra.y>.5?vec3(.05,.24,.58):vec3(.09,.48,1.15),lit):vec3(.75,.05,.08); float thin=share>.01?1.:smoothstep(bw*.35+px,bw*.35,abs(sideD-1.05)); r=mix(r,vec4(bc,1.),band*gap*thin*.92); }
    vec2 f=vec2(sin(uHit.x),cos(uHit.x)); vec2 c=vec2(dot(q,vec2(f.y,-f.x)),dot(q,f)-4.25); float ch=abs(c.y+abs(c.x)*.75)-.24; float cd=max(ch,abs(c.x)-.95); r=mix(r,vec4(.01,.012,.016,1.),smoothstep(.12+px,.12,cd)*.8); r=mix(r,vec4(uCol,1.),smoothstep(px,0.,cd));
    o=r*seen*uP.z; o.rgb*=r.a; }
  else if(uKind==8){ /* a jagged discharge along x */ float y=vP.y, amp=.55*(1.-abs(vP.x)*.6); float path=(n2(vec2(vP.x*5.+seed,floor(t*24.)+seed))-.5)*2.*amp+(n2(vec2(vP.x*17.+seed,floor(t*24.)*3.))-.5)*.5*amp; float e=abs(y-path); o=vec4((uCol*exp(-e*7.)*.8+vec3(.9,.97,1.)*exp(-e*55.)*2.2)*uP.z,0.)*soft; }
  else if(uKind==9){ /* a ring running out over the ground */ vec2 s=(gl_FragCoord.xy-uSize*.5)/uPpu+uEye; vec3 ro=uR*s.x+uU*s.y; float T=(uAt.y+.2-ro.y)/uF.y; float r=length((ro+uF*T).xz-uAt.xz); float w=.35+.10*uExtra.x; float f=exp(-pow((r-uExtra.x)/w,2.)); o=vec4(uCol*f*uP.z,f*uExtra.y*uP.z)*(sd>T-1.2?1.:.0); }
  else if(uKind==10){ /* how much body is left */ float at=vP.x*.5+.5; vec3 c=abs(vP.y)>.55||abs(vP.x)>.96?vec3(.004):(at<uP.z?uCol:vec3(.02,.018,.018)); o=vec4(c,1.); }
  else { /* spark */ float r=length(vP*vec2(1.,1.)); o=vec4(uCol*exp(-r*r*5.)*uP.z,0.)*soft; }
}`;

const BLUR_FS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uT; uniform vec2 uD; uniform float uCut; out vec4 o;
void main(){ vec2 u=vUv*.5+.5; vec3 s=vec3(0); float w=0.; for(int i=-6;i<=6;i++){ float k=exp(-float(i*i)*.075); vec3 c=min(texture(uT,u+uD*float(i)).rgb,vec3(14.)); if(uCut>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uCut,uCut*2.2,l); } s+=c*k; w+=k; } o=vec4(s/w,1.); }`;
const FINAL_FS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uT,uB1,uB2; out vec4 o; ${NOISE}
vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 u=vUv*.5+.5; vec3 c=texture(uT,u).rgb+texture(uB1,u).rgb*.30+texture(uB2,u).rgb*.26; vec2 q=vUv*vec2(1.,.92); c*=1.-.42*pow(dot(q,q)*.5,1.6); c=film(c*.95); c=pow(c,vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.30); c+=(h21(gl_FragCoord.xy)-.5)*.012; o=vec4(c,1.); }`;

const BURN_FS = `#version 300 es
precision highp float; in vec2 vP; uniform float uPower; out vec4 o; void main(){ float r=length(vP); if(r>1.) discard; o=vec4(uPower*(1.-r*r)); }`;

/** A second way into a target that writes only some of its pictures, in this order, with the same depth. */
function part(gl, whole, numbers) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, whole.fb);
  const depth = gl.getFramebufferAttachmentParameter(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME), fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  numbers.forEach((n, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, whole.tex[n], 0));
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
  gl.drawBuffers(numbers.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
  return { fb, free() { gl.deleteFramebuffer(fb); } };
}

/** `dense`: how many of these pixels make one CSS pixel, for the few things that keep their size on the screen. */
export function createScene(gl, width, height, dense = 1) {
  const copies = [false, true].map((data) => program(gl, SPRITE_VS, COPY_FS(data))), shade = program(gl, SPRITE_VS, SHADOW_FS), light = program(gl, QUAD_VS, LIGHT_FS);
  const fx = program(gl, FX_VS, FX_FS), blur = program(gl, QUAD_VS, BLUR_FS), final = program(gl, QUAD_VS, FINAL_FS);
  const geo = target(gl, width, height, ['rgba8', 'rgba8', 'rgba16f'], { depth: true }), halves = [part(gl, geo, [0]), part(gl, geo, [1, 2])];
  const shadeT = target(gl, width, height, ['rgba8']), hdr = target(gl, width, height, ['rgba16f'], { filter: 'LINEAR' });
  const w4 = width >> 2, h4 = height >> 2, w16 = width >> 4, h16 = height >> 4;
  const b1 = target(gl, w4, h4, ['rgba16f'], { filter: 'LINEAR' }), b2 = target(gl, w4, h4, ['rgba16f'], { filter: 'LINEAR' });
  const c1 = target(gl, w16, h16, ['rgba16f'], { filter: 'LINEAR' }), c2 = target(gl, w16, h16, ['rgba16f'], { filter: 'LINEAR' });
  const burn = program(gl, FX_VS, BURN_FS), burnt = target(gl, 1024, 1024, ['r8'], { filter: 'LINEAR' });
  let view = null, ground = null, marks = null;

  function camera(p) {
    gl.uniform3fv(p.u('uR'), CAMERA.r);
    gl.uniform3fv(p.u('uU'), CAMERA.u);
    gl.uniform3fv(p.u('uF'), CAMERA.f);
    gl.uniform2fv(p.u('uEye'), view.eye);
    gl.uniform2f(p.u('uSize'), width, height);
    gl.uniform1f(p.u('uPpu'), view.ppu);
  }
  const screen = (p) => [(dot(CAMERA.r, p) - view.eye[0]) * view.ppu + width / 2, (dot(CAMERA.u, p) - view.eye[1]) * view.ppu + height / 2];
  const pass = (t) => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : width, t ? t.h : height); };

  const KINDS = { flash: 0, bolt: 1, smoke: 2, glow: 3, shield: 4, spark: 5, beam: 6, ring: 7, lightning: 8, wave: 9, bar: 10 };
  function effect(e) {
    const c = screen(e.at);
    let x = [e.size * view.ppu, 0], y = [0, e.size * view.ppu];
    if (e.kind === 'bar') { x = [Math.max(9 * dense, 2.6 * view.ppu * 0.55), 0]; y = [0, 3.5 * dense]; }
    if (e.to) { // stretched along a line in the world
      const b = screen(e.to), dx = b[0] - c[0], dy = b[1] - c[1], l = Math.hypot(dx, dy) || 1;
      x = [dx / 2, dy / 2];
      y = [(-dy / l) * e.size * view.ppu, (dx / l) * e.size * view.ppu];
      c[0] += dx / 2; c[1] += dy / 2;
    }
    const far = Math.hypot(...x) + Math.hypot(...y);
    if (c[0] < -far || c[1] < -far || c[0] > width + far || c[1] > height + far) return;
    gl.uniform2fv(fx.u('uC'), c);
    gl.uniform2fv(fx.u('uX'), x);
    gl.uniform2fv(fx.u('uY'), y);
    gl.uniform1i(fx.u('uKind'), KINDS[e.kind]);
    gl.uniform3fv(fx.u('uCol'), e.colour);
    gl.uniform4f(fx.u('uP'), e.age ?? 0, e.seed ?? 0, e.power ?? 1, 0);
    gl.uniform4fv(fx.u('uExtra'), e.lit ?? [0, 0, 0, 0]);
    // Something long is nearer the viewer at one end than at the other.
    const near = dot(CAMERA.f, e.at), slope = e.to ? (dot(CAMERA.f, e.to) - near) / 2 : 0;
    gl.uniform1f(fx.u('uDepth'), near + slope);
    gl.uniform1f(fx.u('uSlope'), slope);
    if (e.hit) gl.uniform3fv(fx.u('uHit'), e.hit);
    if (e.arcs) gl.uniform1fv(fx.u('uArc'), e.arcs);
    if (e.radius) gl.uniform3fv(fx.u('uRad'), e.radius);
    gl.uniform3fv(fx.u('uAt'), e.at);
    drawQuad(gl);
  }

  return {
    /** @param v { ppu, eye }: pixels per unit, and the middle of the picture on the camera's plane, snapped by snap() */
    setView(v) { view = v; },
    /** Move an eye position to where ground tiles line up with whole pixels. */
    snap: ([x, y], ppu) => [(Math.round(x * ppu - width / 2) + width / 2) / ppu, (Math.round(y * ppu - height / 2) + height / 2) / ppu],
    screen,
    setGround(g) {
      ground = g;
      if (marks) gl.deleteTexture(marks);
      marks = texture(gl, g.cols, g.rows * 2, 'rgba8', { data: new Uint8Array(g.cols * g.rows * 8) });
      gl.bindFramebuffer(gl.FRAMEBUFFER, burnt.fb);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    /** @param list [{ col, row, wash: [r, g, b, a], edge: [r, g, b, a] }], colours 0 to 1 */
    setMarks(list) {
      const px = new Uint8Array(ground.cols * ground.rows * 8), put = (x, y, c) => px.set(c.map((v) => Math.round(v * 255)), (y * ground.cols + x) * 4);
      for (const m of list) {
        const x = m.col - ground.first[0], y = (m.row - ground.first[1]) * 2;
        if (m.wash) put(x, y, m.wash);
        if (m.edge) put(x, y + 1, m.edge);
      }
      gl.bindTexture(gl.TEXTURE_2D, marks);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ground.cols, ground.rows * 2, gl.RGBA, gl.UNSIGNED_BYTE, px);
    },
    /** Blacken the ground for good. */
    scorch([x, , z], radius, power = 1) {
      const { area } = ground, k = [burnt.w / area[2], burnt.h / area[3]];
      gl.bindFramebuffer(gl.FRAMEBUFFER, burnt.fb);
      gl.viewport(0, 0, burnt.w, burnt.h);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
      gl.useProgram(burn.p);
      gl.uniform2f(burn.u('uSize'), burnt.w, burnt.h);
      gl.uniform2f(burn.u('uC'), (x - area[0]) * k[0], (z - area[1]) * k[1]);
      gl.uniform2f(burn.u('uX'), radius * k[0], 0);
      gl.uniform2f(burn.u('uY'), 0, radius * k[1]);
      gl.uniform1f(burn.u('uPower'), power);
      drawQuad(gl);
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
    },
    /**
     * @param units [{ sprites, at, state, team, tint, show }] state is what the model's assemble() expects;
     *   team is a colour, tint multiplies, show is 0 to 1 for something fading in or out
     * @param lights [{ at, colour, reach }] @param effects drawn in order, see KINDS
     */
    render({ units, lights, effects }) {
      ground.compose(geo, view);
      const parts = units.flatMap((u) => u.sprites.model.assemble(u.state).map((x) => ({
        at: [u.at[0] + x.offset[0], u.at[1] + x.offset[1], u.at[2] + x.offset[2]],
        glow: x.glow ?? 1,
        sprite: u.sprites.get(x.part, x.turn, x.pose), team: u.team ?? [1, 1, 1], tint: u.tint ?? [1, 1, 1], show: u.show ?? 1,
      }))).filter((p) => p.sprite && p.show > 0.02);
      gl.viewport(0, 0, width, height);
      gl.enable(gl.DEPTH_TEST);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ZERO);
      for (const p of parts) {
        const { x, y, w, h, centre } = p.sprite, s = screen([p.at[0], p.at[1] + centre, p.at[2]]);
        // One texel to a pixel when it can be: then nothing is resampled.
        const k = view.ppu / p.sprite.ppu, org = Math.abs(k - 1) < 0.01 ? [Math.round(s[0]) + x, Math.round(s[1]) + y] : [s[0] + x * k, s[1] + y * k];
        if (org[0] > width || org[1] > height || org[0] + w * k < 0 || org[1] + h * k < 0) continue;
        // Colour first, with soft edges. Then the data pictures, which must not be blended.
        copies.forEach((copy, data) => {
          gl.bindFramebuffer(gl.FRAMEBUFFER, halves[data].fb);
          gl[data ? 'disable' : 'enable'](gl.BLEND);
          gl.depthMask(Boolean(data));
          gl.useProgram(copy.p);
          gl.uniform2f(copy.u('uSize'), width, height);
          gl.uniform4f(copy.u('uRect'), org[0], org[1], w * k, h * k);
          gl.uniform1f(copy.u('uStep'), 1 / k);
          gl.uniform1f(copy.u('uShow'), p.show);
          gl.uniform3fv(copy.u('uTeam'), p.team);
          gl.uniform3fv(copy.u('uTint'), p.tint);
          gl.uniform2fv(copy.u('uOrg'), org);
          gl.uniform1f(copy.u('uDepth'), dot(CAMERA.f, p.at));
          gl.uniform1f(copy.u('uGlow'), p.glow);
          gl.uniform1f(copy.u('uCut'), data ? 0.5 : 0.03);
          bindTextures(gl, copy, [['uA', p.sprite.tex[0]], ['uN', p.sprite.tex[1]], ['uM', p.sprite.tex[2]]]);
          drawQuad(gl);
        });
      }
      gl.disable(gl.DEPTH_TEST);

      pass(shadeT);
      gl.enable(gl.BLEND);
      gl.clearColor(1, 1, 1, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendEquation(gl.MIN);
      gl.useProgram(shade.p);
      camera(shade);
      gl.uniform3fv(shade.u('uSR'), SUN_VIEW.r);
      gl.uniform3fv(shade.u('uSU'), SUN_VIEW.u);
      gl.uniform3fv(shade.u('uSF'), SUN_VIEW.f);
      for (const p of parts) {
        const s = screen(p.at), reach = 17 * view.ppu;
        if (s[0] < -reach || s[1] < -reach || s[0] > width + reach || s[1] > height + reach) continue;
        gl.uniform1f(shade.u('uShow'), p.show);
        gl.uniform4f(shade.u('uRect'), s[0] - reach, s[1] - reach, reach * 2, reach * 2);
        gl.uniform3fv(shade.u('uAt'), p.at);
        gl.uniform1f(shade.u('uLift'), p.sprite.centre);
        gl.uniform1f(shade.u('uHalf'), p.sprite.half);
        bindTextures(gl, shade, [['uM', geo.tex[2]], ['uS', p.sprite.shadow]]);
        drawQuad(gl);
      }
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);

      pass(hdr);
      gl.useProgram(light.p);
      camera(light);
      // Strongest first, so a flash is never dropped for a cockpit lamp.
      const lit = lights.toSorted((a, b) => Math.max(...b.colour) - Math.max(...a.colour)).slice(0, MAX_LIGHTS);
      gl.uniform1i(light.u('uLights'), lit.length);
      if (lit.length) {
        gl.uniform4fv(light.u('uLP'), lit.flatMap((l) => [...l.at, l.reach]));
        gl.uniform3fv(light.u('uLC'), lit.flatMap((l) => l.colour));
      }
      gl.uniform2f(light.u('uGrid'), ground.cols, ground.rows);
      gl.uniform2fv(light.u('uFirst'), ground.first);
      gl.uniform4fv(light.u('uArea'), ground.area);
      gl.uniform3fv(light.u('uSun'), SUN);
      bindTextures(gl, light, [['uA', geo.tex[0]], ['uN', geo.tex[1]], ['uM', geo.tex[2]], ['uShade', shadeT.tex[0]], ['uBurnt', burnt.tex[0]], ['uMarks', marks]]);
      drawQuad(gl);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(fx.p);
      camera(fx);
      bindTextures(gl, fx, [['uM', geo.tex[2]]]);
      effects.forEach(effect);
      gl.disable(gl.BLEND);

      gl.useProgram(blur.p);
      const step = (from, to, dx, dy, cut) => { pass(to); gl.uniform2f(blur.u('uD'), dx / to.w, dy / to.h); gl.uniform1f(blur.u('uCut'), cut); bindTextures(gl, blur, [['uT', from.tex[0]]]); drawQuad(gl); };
      step(hdr, b1, 1, 0, 1.15); step(b1, b2, 0, 1, 0);
      step(b2, c1, 1, 0, 0); step(c1, c2, 0, 1, 0); step(c2, c1, 1.7, 0, 0); step(c1, c2, 0, 1.7, 0);
      pass(null);
      gl.useProgram(final.p);
      bindTextures(gl, final, [['uT', hdr.tex[0]], ['uB1', b2.tex[0]], ['uB2', c2.tex[0]]]);
      drawQuad(gl);
    },
    free() {
      [...halves, geo, shadeT, hdr, b1, b2, c1, c2, burnt].forEach((t) => t.free());
      if (marks) gl.deleteTexture(marks);
      [...copies, shade, light, fx, blur, final, burn].forEach((p) => gl.deleteProgram(p.p));
    },
  };
}

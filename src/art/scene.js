// Puts prepared ground and sprites together and lights them, then adds effects, glow and film response.
import { QUAD_VS, bindTextures, drawQuad, program, target } from './gl.js';
import { NOISE } from './glsl.js';
import { HEX_GLSL } from './ground.js';
import { DEPTH_RANGE } from './sprites.js';
import { CAMERA, HEX, SUN, SUN_VIEW, dot } from './view.js';

const MAX_LIGHTS = 14;

const SPRITE_VS = `#version 300 es
uniform vec4 uRect; uniform vec2 uSize; void main(){ vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1)); vec2 s=uRect.xy+p*uRect.zw; gl_Position=vec4(s/uSize*2.-1.,0.,1.); }`;
const COPY_FS = `#version 300 es
precision highp float; uniform sampler2D uA,uN,uM; uniform vec2 uOrg; uniform float uDepth,uCut,uGlow;
layout(location=0) out vec4 oA; layout(location=1) out vec4 oN; layout(location=2) out vec4 oM;
void main(){ ivec2 i=ivec2(gl_FragCoord.xy-uOrg); vec4 a=texelFetch(uA,i,0); if(a.a<uCut) discard; vec4 n=texelFetch(uN,i,0), m=texelFetch(uM,i,0);
  vec2 e=n.xy*2.-1.; vec3 N=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y); if(N.y<0.) N.xz=(1.-abs(N.zx))*vec2(N.x>=0.?1.:-1.,N.z>=0.?1.:-1.);
  float d=((m.z*255.*256.+m.w*255.)/65535.-.5)*${(DEPTH_RANGE * 2).toFixed(1)}+uDepth; oA=a; oN=vec4(normalize(N)*.5+.5,n.z); oM=vec4(n.w,m.x,m.y*uGlow,d); gl_FragDepth=.5+d/600.; }`;

const WORLD = `
uniform vec3 uR,uU,uF; uniform vec2 uEye,uSize; uniform float uPpu;
vec3 worldAt(vec2 frag,float d){ vec2 s=(frag-uSize*.5)/uPpu+uEye; return uR*s.x+uU*s.y+uF*d; }`;

const SHADOW_FS = `#version 300 es
precision highp float; uniform sampler2D uM,uS; uniform vec3 uSR,uSU,uSF,uAt; uniform float uHalf,uLift; out vec4 o;
${WORLD}
void main(){ float d=texelFetch(uM,ivec2(gl_FragCoord.xy),0).w; vec3 p=worldAt(gl_FragCoord.xy,d)-uAt; float z=dot(p,uSF); p.y-=uLift; vec2 q=vec2(dot(p,uSR),dot(p,uSU))/uHalf;
  if(max(abs(q.x),abs(q.y))>.97) discard;
  float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283, s=0.; 
  for(int i=0;i<10;i++){ float r=sqrt((float(i)+.5)/10.)*.028, t=a+float(i)*2.4; s+=z>texture(uS,(q+r*vec2(cos(t),sin(t)))*.5+.5).x+.45?1.:0.; }
  o=vec4(1.-s/10.); }`;

const LIGHT_FS = `#version 300 es
precision highp float; uniform sampler2D uA,uN,uM,uShade; uniform vec3 uSun; uniform vec4 uLP[${MAX_LIGHTS}]; uniform vec3 uLC[${MAX_LIGHTS}]; uniform int uLights; 
uniform vec4 uScorch[6]; out vec4 o;
${WORLD}${NOISE}${HEX_GLSL}
float spec(vec3 n,vec3 l,vec3 v,float g){ vec3 h=normalize(l+v); float a=mix(6.,90.,g*g); return pow(max(dot(n,h),0.),a)*(a+8.)*.024*g; }
void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 A=texelFetch(uA,i,0), N=texelFetch(uN,i,0), M=texelFetch(uM,i,0); vec3 c=A.rgb*A.rgb, n=normalize(N.xyz*2.-1.), p=worldAt(gl_FragCoord.xy,M.w), v=-uF;
  float ao=M.x,g=M.y,glow=M.z, sun=min(N.w,texelFetch(uShade,i,0).x);
  for(int k=0;k<6;k++){ if(uScorch[k].w<=0.) continue; vec2 e=p.xz-uScorch[k].xz; float r=length(e)/uScorch[k].w; r+=.35*(fbm2(p.xz*1.7)-.5); c*=mix(.16,1.,smoothstep(.25,1.,r)); }
  vec3 key=vec3(3.5,2.95,2.35), rim=vec3(.27,.46,.82), sky=vec3(.17,.27,.46), bounce=vec3(.16,.085,.05); vec3 rl=normalize(vec3(.72,.34,-.60));
  float nl=max(dot(n,uSun),0.);
  vec3 L=key*nl*sun+(sky*(.55+.45*n.y)+bounce*(.5-.5*n.y))*ao+rim*max(dot(n,rl),0.)*ao;
  vec3 S=key*spec(n,uSun,v,g)*sun+rim*spec(n,rl,v,g)*ao+sky*pow(1.-max(dot(n,v),0.),4.)*g*ao;
  for(int k=0;k<uLights;k++){ vec3 d=uLP[k].xyz-p; float r=length(d); float f=max(0.,1.-r/uLP[k].w); if(f<=0.) continue; d/=r; f=f*f/(.22+r*r*.09); L+=uLC[k]*f*(max(dot(n,d),0.)*.92+.08)*(.35+.65*ao); S+=uLC[k]*f*spec(n,d,v,g); }
  vec3 col=c*L*max(0.,1.-.85*glow)+S*mix(.35,1.,g)*.5+c*glow*3.4;
  /* thin dust in the air settles in low ground */
  float haze=smoothstep(3.5,-1.5,p.y)*.22; col=mix(col,vec3(.10,.085,.095),haze);
  o=vec4(col,1.); }`;

const FX_VS = `#version 300 es
uniform vec2 uC,uX,uY,uSize; out vec2 vP; void main(){ vP=vec2(float((gl_VertexID&1)*2-1),float((gl_VertexID>>1)*2-1)); gl_Position=vec4((uC+uX*vP.x+uY*vP.y)/uSize*2.-1.,0.,1.); }`;
const FX_FS = `#version 300 es
precision highp float; in vec2 vP; uniform sampler2D uM; uniform int uKind; uniform vec3 uCol; uniform vec4 uP; uniform float uDepth; uniform vec3 uHit,uRad,uAt; uniform vec4 uExtra; out vec4 o;
${WORLD}${NOISE}
float hexd(vec2 p){ p=abs(p); return max(dot(p,vec2(.5,.866025)),p.x); }
vec2 hexc(vec2 p){ vec2 r=vec2(1.,1.7320508),h=r*.5; vec2 a=mod(p,r)-h,b=mod(p-h,r)-h; return dot(a,a)<dot(b,b)?a:b; }
void main(){ float sd=texelFetch(uM,ivec2(gl_FragCoord.xy),0).w; float soft=clamp((sd-uDepth)*.8+.6,0.,1.); float t=uP.x, seed=uP.y;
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
    float w=uExtra.x>.5?max(.075,1.5*px):max(.045,.9*px); float line=smoothstep(w+px,w,abs(sideD-.42)), dark=smoothstep(w+px*3.,w+px,abs(sideD-.42)); float notch=uExtra.y>.5?smoothstep(.0,.06,abs(sin(az*3.))-.30):1.; r=mix(r,vec4(.01,.012,.016,1.),dark*.6*notch); r=mix(r,vec4(uCol,1.),line*notch*(uExtra.x>.5?1.:.8));
    vec2 f=vec2(sin(uHit.x),cos(uHit.x)); vec2 c=vec2(dot(q,vec2(f.y,-f.x)),dot(q,f)-4.25); float ch=abs(c.y+abs(c.x)*.75)-.24; float cd=max(ch,abs(c.x)-.95); r=mix(r,vec4(.01,.012,.016,1.),smoothstep(.12+px,.12,cd)*.8); r=mix(r,vec4(uCol,1.),smoothstep(px,0.,cd));
    o=r*vec4(vec3(1.),1.)*seen*uP.z; o.rgb*=r.a; }
  else { /* spark */ float r=length(vP*vec2(1.,1.)); o=vec4(uCol*exp(-r*r*5.)*uP.z,0.)*soft; }
}`;

const BLUR_FS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uT; uniform vec2 uD; uniform float uCut; out vec4 o;
void main(){ vec2 u=vUv*.5+.5; vec3 s=vec3(0); float w=0.; for(int i=-6;i<=6;i++){ float k=exp(-float(i*i)*.075); vec3 c=min(texture(uT,u+uD*float(i)).rgb,vec3(14.)); if(uCut>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uCut,uCut*2.2,l); } s+=c*k; w+=k; } o=vec4(s/w,1.); }`;
const FINAL_FS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uT,uB1,uB2; out vec4 o; ${NOISE}
vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 u=vUv*.5+.5; vec3 c=texture(uT,u).rgb+texture(uB1,u).rgb*.30+texture(uB2,u).rgb*.26; vec2 q=vUv*vec2(1.,.92); c*=1.-.42*pow(dot(q,q)*.5,1.6); c=film(c*.95); c=pow(c,vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.30); c+=(h21(gl_FragCoord.xy)-.5)*.012; o=vec4(c,1.); }`;

export function createScene(gl, width, height) {
  const copy = program(gl, SPRITE_VS, COPY_FS), shade = program(gl, SPRITE_VS, SHADOW_FS), light = program(gl, QUAD_VS, LIGHT_FS);
  const fx = program(gl, FX_VS, FX_FS), blur = program(gl, QUAD_VS, BLUR_FS), final = program(gl, QUAD_VS, FINAL_FS);
  const geo = target(gl, width, height, ['rgba8', 'rgba8', 'rgba16f'], { depth: true });
  const shadeT = target(gl, width, height, ['rgba8']), hdr = target(gl, width, height, ['rgba16f'], { filter: 'LINEAR' });
  const w4 = width >> 2, h4 = height >> 2, w16 = width >> 4, h16 = height >> 4;
  const b1 = target(gl, w4, h4, ['rgba16f'], { filter: 'LINEAR' }), b2 = target(gl, w4, h4, ['rgba16f'], { filter: 'LINEAR' });
  const c1 = target(gl, w16, h16, ['rgba16f'], { filter: 'LINEAR' }), c2 = target(gl, w16, h16, ['rgba16f'], { filter: 'LINEAR' });
  let view = null;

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

  const KINDS = { flash: 0, bolt: 1, smoke: 2, glow: 3, shield: 4, spark: 5, beam: 6, ring: 7 };
  function effect(e) {
    const c = screen(e.at);
    let x = [e.size * view.ppu, 0], y = [0, e.size * view.ppu];
    if (e.to) { // stretched along a line in the world
      const b = screen(e.to), dx = b[0] - c[0], dy = b[1] - c[1], l = Math.hypot(dx, dy) || 1;
      x = [dx / 2, dy / 2];
      y = [(-dy / l) * e.size * view.ppu, (dx / l) * e.size * view.ppu];
      c[0] += dx / 2; c[1] += dy / 2;
    }
    gl.uniform2fv(fx.u('uC'), c);
    gl.uniform2fv(fx.u('uX'), x);
    gl.uniform2fv(fx.u('uY'), y);
    gl.uniform1i(fx.u('uKind'), KINDS[e.kind]);
    gl.uniform3fv(fx.u('uCol'), e.colour);
    gl.uniform4f(fx.u('uP'), e.age ?? 0, e.seed ?? 0, e.power ?? 1, 0);
    gl.uniform4fv(fx.u('uExtra'), e.lit ?? [0, 0, 0, 0]);
    gl.uniform1f(fx.u('uDepth'), dot(CAMERA.f, e.at));
    if (e.hit) gl.uniform3fv(fx.u('uHit'), e.hit);
    if (e.radius) gl.uniform3fv(fx.u('uRad'), e.radius);
    gl.uniform3fv(fx.u('uAt'), e.at);
    drawQuad(gl);
  }

  return {
    setView(v) { view = v; },
    screen,
    /**
     * @param units [{ sprites, at, state }] state is what the model's assemble() expects
     * @param lights [{ at, colour, reach }] @param effects drawn in order, see KINDS
     */
    render({ units, lights, effects, scorch = [] }) {
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, view.ground.fb);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, geo.fb);
      for (let i = 0; i < 3; i++) {
        gl.readBuffer(gl.COLOR_ATTACHMENT0 + i);
        gl.drawBuffers([0, 1, 2].map((j) => (i === j ? gl.COLOR_ATTACHMENT0 + j : gl.NONE)));
        gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      }
      gl.drawBuffers([0, 1, 2].map((j) => gl.COLOR_ATTACHMENT0 + j));
      pass(geo);
      gl.clear(gl.DEPTH_BUFFER_BIT);

      const parts = units.flatMap((u) => u.sprites.model.assemble(u.state).map((x) => ({
        at: [u.at[0] + x.offset[0], u.at[1] + x.offset[1], u.at[2] + x.offset[2]],
        glow: x.glow ?? 1,
        sprite: u.sprites.get(x.part, x.turn, x.pose),
      })));
      pass(geo);
      gl.useProgram(copy.p);
      gl.enable(gl.DEPTH_TEST);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ZERO);
      gl.uniform2f(copy.u('uSize'), width, height);
      // Terrain hides sprites by comparing depth in the shader's own units, so lay its depth down first.
      groundDepth();
      gl.useProgram(copy.p);
      for (const p of parts) {
        const { x, y, w, h, centre } = p.sprite, s = screen([p.at[0], p.at[1] + centre, p.at[2]]);
        const org = [Math.round(s[0]) + x, Math.round(s[1]) + y];
        gl.uniform4f(copy.u('uRect'), org[0], org[1], w, h);
        gl.uniform2fv(copy.u('uOrg'), org);
        gl.uniform1f(copy.u('uDepth'), dot(CAMERA.f, p.at));
        gl.uniform1f(copy.u('uGlow'), p.glow);
        bindTextures(gl, copy, [['uA', p.sprite.tex[0]], ['uN', p.sprite.tex[1]], ['uM', p.sprite.tex[2]]]);
        // Colour first, with soft edges. Then the data pictures, which must not be blended.
        gl.enable(gl.BLEND);
        gl.depthMask(false);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE, gl.NONE]);
        gl.uniform1f(copy.u('uCut'), 0.03);
        drawQuad(gl);
        gl.disable(gl.BLEND);
        gl.depthMask(true);
        gl.drawBuffers([gl.NONE, gl.COLOR_ATTACHMENT0 + 1, gl.COLOR_ATTACHMENT0 + 2]);
        gl.uniform1f(copy.u('uCut'), 0.5);
        drawQuad(gl);
      }
      gl.drawBuffers([0, 1, 2].map((j) => gl.COLOR_ATTACHMENT0 + j));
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
      const marks = new Float32Array(24);
      scorch.slice(-6).forEach((s, i) => marks.set([...s.at, s.radius], i * 4));
      gl.uniform4fv(light.u('uScorch'), marks);
      gl.uniform3fv(light.u('uSun'), SUN);
      bindTextures(gl, light, [['uA', geo.tex[0]], ['uN', geo.tex[1]], ['uM', geo.tex[2]], ['uShade', shadeT.tex[0]]]);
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
  };

  function groundDepth() {
    // Written once per view: the terrain's depth goes into the depth buffer with colour writes off.
    depthOnly ??= program(gl, QUAD_VS, `#version 300 es
precision highp float; uniform sampler2D uM; out vec4 o; void main(){ gl_FragDepth=.5+texelFetch(uM,ivec2(gl_FragCoord.xy),0).w/600.; o=vec4(0); }`);
    gl.useProgram(depthOnly.p);
    gl.colorMask(false, false, false, false);
    gl.depthFunc(gl.ALWAYS);
    bindTextures(gl, depthOnly, [['uM', view.ground.tex[2]]]);
    drawQuad(gl);
    gl.depthFunc(gl.LEQUAL);
    gl.colorMask(true, true, true, true);
  }
}
let depthOnly = null;

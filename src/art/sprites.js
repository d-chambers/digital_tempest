// Renders the parts of a machine, ahead of time, to sprites that carry colour, surface direction and
// depth. The scene can therefore light them, shade them and hide them behind terrain during play.
//
// A model gives:
//   parts      { name: { centre, half, glsl } }: height of the middle, half the size, and `void part(vec3 p)`
//   surface    shader code for its materials, see materials.js
//   poses      { name: numbers }, sent to the shader by `uniforms(gl, prog, pose)`
//   prepare()  the [part, turn, pose] pictures play needs; any other is drawn when first used
//   assemble(state) the pieces to draw now: [{ part, turn, pose, offset, glow }]
import { QUAD_VS, bindTextures, drawQuad, program, target } from './gl.js';
import { NOISE, SHAPES } from './glsl.js';
import { CAMERA, SUN, SUN_VIEW, toLocal } from './view.js';

/** Directions a sprite can be turned. */
export const TURNS = 48;
export const turnAngle = (turn) => (turn / TURNS) * 2 * Math.PI;
/** Sprite depth is stored in 16 bits, over this many units either side of the part's origin. */
export const DEPTH_RANGE = 16;
export const SHADOW_SIZE = 128;
/** Shadow depth is stored in 8 bits over this many half-sizes; 0 means nothing there. */
export const SHADOW_SPAN = 3.2;

const shader = (model, part) => `#version 300 es
precision highp float;
#define PART ${Object.keys(model.parts).indexOf(part)}
in vec2 vUv;
uniform vec3 uR,uU,uF,uSun; uniform vec3 uCentre; uniform float uHalf,uYaw; uniform int uZero; uniform bool uShadow;
layout(location=0) out vec4 oA; layout(location=1) out vec4 oN; layout(location=2) out vec4 oM;
${NOISE}${SHAPES}
float gD,gM; vec3 gQ;
float gTeam=0.; /* set by surface(): how much of the paint is the owner's colour */
void U(float d,float m,vec3 q){ if(d<gD){ gD=d; gM=m; gQ=q; } }
${model.uniformGlsl ?? ''}
${model.parts[part].glsl}
${model.surface}
vec3 corner(int i){ return .5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); }
/* One loop with one call to the model does every job in turn: find the surface, its direction, how
   shut in it is, whether the sun reaches it, and how sharp its edges are. The compiler copies the model
   in at each place it is called, so a call per job took fifteen times as long to build. */
void main(){
  vec3 ro=uCentre+uR*vUv.x*uHalf+uU*vUv.y*uHalf-uF*uHalf*2., at=ro, p=ro, n=vec3(0), q=ro;
  float t=0., m=0., depth=0., ao=0., fall=1., h=0., sun=1., edge[2]; int job=0, k=0;
  for(int i=uZero;i<200;i++){
    gD=1e5; part(at); float d=gD;
    if(job==0){
      if(d<.0025){ p=at; m=gM; q=gQ; depth=dot(uF,p); if(uShadow){ oA=vec4(clamp((depth-dot(uF,uCentre))/(uHalf*${SHADOW_SPAN.toFixed(1)})+.5,.004,1.),0.,0.,1.); oN=oM=vec4(0.); return; } job=1; at=p+corner(0)*.028; }
      else { t+=d*${(model.careful ?? 0.92).toFixed(2)}; if(t>uHalf*4.||i>148) discard; at=ro+uF*t; }
    } else if(job==1){
      n+=corner(k)*d; k++;
      if(k<4) at=p+corner(k)*.028; else { n=normalize(n); job=2; k=1; h=.1015; at=p+n*h; }
    } else if(job==2){
      ao+=(h-d)*fall; fall*=.62; k++;
      if(k<6){ h=.0715*float(k*k)+.03; at=p+n*h; } else { ao=clamp(1.-1.1*ao,0.,1.); job=3; at=p-n*.09; }
    } else if(job==3){ edge[0]=clamp((d+.09)/.09,0.,1.); job=4; at=p-n*.28; }
    else if(job==4){ edge[1]=clamp((d+.28)/.28,0.,1.); job=5; k=0; t=.05; at=p+n*.04+uSun*t; if(dot(n,uSun)<0.){ sun=0.; break; } }
    else { sun=min(sun,14.*d/t); t+=clamp(d,.04,.6); k++; if(sun<.01||t>11.||k>35) break; at=p+n*.04+uSun*t; }
  }
  if(job<5) discard;
  sun=clamp(sun,0.,1.);
  vec3 c=vec3(.5); float gloss=.35, glow=0.;
  surface(m,p,q,n,edge[0],edge[1],ao,c,gloss,glow);
  c*=mix(.5+.5*ao,1.,min(glow,1.));
  float cy=cos(uYaw), sy=sin(uYaw); n=vec3(cy*n.x+sy*n.z,n.y,cy*n.z-sy*n.x);
  oA=vec4(sqrt(clamp(c,0.,1.)),1.); oN=vec4(n,sun); oM=vec4(ao,gloss,gTeam>.02?-gTeam:glow,depth); }`;

// Averages the double-size picture down for smooth edges and packs it into 12 bytes a pixel.
const RESOLVE_FS = `#version 300 es
precision highp float; uniform sampler2D uA,uN,uM; uniform ivec2 uFrom;
layout(location=0) out vec4 oA; layout(location=1) out vec4 oN; layout(location=2) out vec4 oM;
void main(){ ivec2 b=(ivec2(gl_FragCoord.xy)+uFrom)*2; vec4 A=vec4(0),N=vec4(0),M=vec4(0);
  for(int i=0;i<4;i++){ ivec2 j=b+ivec2(i&1,i>>1); vec4 a=texelFetch(uA,j,0); if(a.a<.5) continue; A+=a; N+=texelFetch(uN,j,0); M+=texelFetch(uM,j,0); }
  if(A.a<.5) discard; float k=1./A.a; vec3 n=normalize(N.xyz); n/=abs(n.x)+abs(n.y)+abs(n.z); vec2 e=n.y>=0.?n.xz:(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);
  /* one byte holds either glow (0 to 127) or owner's paint (128 to 255) */
  float g=M.z*k, two=g<0.?(128.+127.*min(-g,1.))/255.:min(g,1.)*127./255.;
  float d=clamp(M.w*k/${(DEPTH_RANGE * 2).toFixed(1)}+.5,0.,1.)*65535.; float hi=floor(d/256.);
  oA=vec4(A.rgb*k,A.a*.25); oN=vec4(e*.5+.5,N.w*k,M.x*k); oM=vec4(M.y*k,two,hi/255.,(d-hi*256.)/255.); }`;

/** @param model one of src/art/models @param ppu screen pixels per world unit */
export function createSprites(gl, model, { ppu }) {
  const names = Object.keys(model.parts);
  const progs = Object.fromEntries(names.map((n) => [n, program(gl, QUAD_VS, shader(model, n))]));
  const resolve = program(gl, QUAD_VS, RESOLVE_FS);
  const cache = new Map(), scratch = new Map();
  const stats = { count: 0, bytes: 0 };

  function draw(part, turn, pose, view, size) {
    const prog = progs[part], { centre, half } = model.parts[part], yaw = turnAngle(turn);
    gl.useProgram(prog.p);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.viewport(0, 0, size, size);
    gl.uniform3fv(prog.u('uR'), toLocal(view.r, yaw));
    gl.uniform3fv(prog.u('uU'), toLocal(view.u, yaw));
    gl.uniform3fv(prog.u('uF'), toLocal(view.f, yaw));
    gl.uniform3fv(prog.u('uSun'), toLocal(SUN, yaw));
    gl.uniform3f(prog.u('uCentre'), 0, centre, 0);
    gl.uniform1f(prog.u('uHalf'), half);
    gl.uniform1f(prog.u('uYaw'), yaw);
    gl.uniform1i(prog.u('uZero'), 0);
    gl.uniform1i(prog.u('uShadow'), view === SUN_VIEW ? 1 : 0);
    model.uniforms(gl, prog, model.poses[pose]);
    drawQuad(gl);
  }

  /** The part of the picture that is not empty, in final pixels. */
  function bounds(fb, size) {
    // Read a small copy: an eighth of the size, grown by a cell on each side.
    const n = Math.ceil(size / 4), small = scratch.get('small') ?? target(gl, 256, 256, ['rgba8'], { filter: 'LINEAR' });
    scratch.set('small', small);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, small.fb);
    const s = Math.min(n, 256);
    gl.blitFramebuffer(0, 0, size * 2, size * 2, 0, 0, s, s, gl.COLOR_BUFFER_BIT, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, small.fb);
    const px = new Uint8Array(s * s * 4);
    gl.readPixels(0, 0, s, s, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let x0 = s, y0 = s, x1 = -1, y1 = -1;
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) if (px[(y * s + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const k = size / s, lo = (v) => Math.max(0, Math.floor((v - 1) * k)), hi = (v) => Math.min(size, Math.ceil((v + 2) * k));
    return x1 < 0 ? [0, 0, 1, 1] : [lo(x0), lo(y0), hi(x1), hi(y1)];
  }

  /** The sprite for one part, turn and pose, rendered on first use. */
  function get(part, turn, pose) {
    const key = `${part}|${turn}|${pose}`;
    let s = cache.get(key);
    if (s) return s;
    const { half } = model.parts[part], size = 2 * Math.ceil(half * ppu);
    if (!scratch.has(size)) scratch.set(size, target(gl, size * 2, size * 2, ['rgba8', 'rgba16f', 'rgba16f']));
    const big = scratch.get(size);
    gl.bindFramebuffer(gl.FRAMEBUFFER, big.fb);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    draw(part, turn, pose, CAMERA, size * 2);
    const [x0, y0, x1, y1] = bounds(big.fb, size), w = x1 - x0, h = y1 - y0;
    const out = target(gl, w, h, ['rgba8', 'rgba8', 'rgba8']);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(resolve.p);
    gl.uniform2i(resolve.u('uFrom'), x0, y0);
    bindTextures(gl, resolve, [['uA', big.tex[0]], ['uN', big.tex[1]], ['uM', big.tex[2]]]);
    drawQuad(gl);
    const shadow = target(gl, SHADOW_SIZE, SHADOW_SIZE, ['r8']);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    draw(part, turn, pose, SUN_VIEW, SHADOW_SIZE);
    s = { ppu, x: x0 - size / 2, y: y0 - size / 2, w, h, half, centre: model.parts[part].centre, tex: out.tex, shadow: shadow.tex[0], targets: [out, shadow], free() { out.free(); shadow.free(); } };
    cache.set(key, s);
    stats.count++;
    stats.bytes += w * h * 12 + SHADOW_SIZE * SHADOW_SIZE;
    return s;
  }

  return {
    model, stats, get,
    /** Drawn on demand, so everything is always ready. */
    ready: () => true,
    free() { for (const s of cache.values()) s.free(); for (const s of scratch.values()) s.free(); cache.clear(); [...Object.values(progs), resolve].forEach((p) => gl.deleteProgram(p.p)); },
  };
}

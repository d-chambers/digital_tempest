// Paints the title picture for tools/title.js: the scene once under each of its lights, so that the
// page can mix them as the storm goes, and the name as a relief the page lights itself.
import { PAINT } from '../battleview.js';
import { QUAD_VS, bindTextures, drawQuad, program, target } from '../gl.js';
import { NOISE, SHAPES } from '../glsl.js';
import { models } from '../models/index.js';
import { cross, toLocal } from '../view.js';
import { turnAngle } from '../sprites.js';
import { land } from './land.js';
import { BOX, OUTLINES, SCARS } from './name.js';
import { APART, EYE, FADE, LAYERS, NEAR, RANGE, WINDOW } from './stage.js';

const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const FAR = 700;

// The cast. `turn` is in 48ths and 0 faces the viewer; `act` picks another pose for a part, and `change` alters it.
const CAST = [
  { id: 'foreman', at: [-APART, 0, 0], turn: 4, state: { aim: 2, travelled: 2.2 } },
  { id: 'dirge', at: [0, -0.3, 6], turn: 0, act: { beast: 'spit' }, change: { gape: 0.62 } },
  { id: 'arcus', at: [APART, 0.8, 0], turn: 45 },
  { id: 'drover', at: [-30, 0, -15], turn: 6, state: { aim: 5 } },
  { id: 'lampman', at: [-12, 0, -32], turn: 4, state: { aim: 2, travelled: 1 } },
  { id: 'gnash', at: [-7, -0.2, -13], turn: 46, act: { beast: 'spit' } },
  { id: 'retch', at: [9.5, -0.2, -20], turn: 2 },
  { id: 'tick', at: [4.5, -0.1, -34], turn: 2 },
  { id: 'tick', at: [-3.5, -0.1, -40], turn: 46 },
  { id: 'virga', at: [30, 0.6, -15], turn: 43 },
  { id: 'scud', at: [27, 11, -34], turn: 44 },
  { id: 'scud', at: [38, 15, -46], turn: 45 },
  { id: 'cirrus', at: [15, 1, -46], turn: 46 },
];

const LIGHTS = {
  left: { to: norm([-0.62, 0.62, -0.5]) },
  right: { to: norm([0.62, 0.62, -0.5]) },
  front: { to: norm([-0.42, 0.62, 0.72]) },
};

const shader = (model, part) => `#version 300 es
precision highp float;
#define PART ${Object.keys(model.parts).indexOf(part)}
in vec2 vUv;
uniform vec3 uO,uR,uU,uF; uniform vec4 uWin; uniform bool uFlat; uniform float uPix,uHalf,uYaw,uCentre,uFar; uniform vec3 uTeam; uniform int uZero;
layout(location=0) out vec4 oA; layout(location=1) out vec4 oN; layout(location=2) out vec4 oM; layout(location=3) out float oZ;
${NOISE}${SHAPES}
float gD,gM; vec3 gQ; float gTeam=0.;
void U(float d,float m,vec3 q){ if(d<gD){ gD=d; gM=m; gQ=q; } }
${model.uniformGlsl ?? ''}
${model.parts[part].glsl}
${model.surface}
vec3 corner(int i){ return .5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); }
/* One loop with one call to the model does every job in turn, as in sprites.js. */
void main(){
  vec2 s=mix(uWin.xy,uWin.zw,vUv*.5+.5); vec3 ro=uO, rd=uF; if(uFlat) ro+=uR*s.x+uU*s.y; else rd=normalize(uF+uR*s.x+uU*s.y);
  vec3 oc=ro-vec3(0,uCentre,0); float b=dot(oc,rd), rad=uHalf*1.45, q2=b*b-dot(oc,oc)+rad*rad; if(q2<0.) discard; q2=sqrt(q2); float t=max(-b-q2,0.), end=-b+q2; if(end<0.) discard;
  vec3 at=ro+rd*t, p=at, n=vec3(0), q=ro; float m=0., ao=0., fall=1., h=0., e=.02, edge[2]; int job=0, k=0;
  for(int i=uZero;i<900;i++){
    gD=1e5; part(at); float d=gD;
    if(job==0){
      if(d<max(.0025,uPix*t*.12)){ p=at; m=gM; q=gQ; if(uFlat) break; e=max(.02,uPix*t*.6); job=1; at=p+corner(0)*e; }
      else { t+=d*${(model.careful ?? 0.86).toFixed(2)}; if(t>end||i>860) discard; at=ro+rd*t; }
    } else if(job==1){ n+=corner(k)*d; k++; if(k<4) at=p+corner(k)*e; else { n=normalize(n); job=2; k=1; h=.1015; at=p+n*h; } }
    else if(job==2){ ao+=(h-d)*fall; fall*=.62; k++; if(k<6){ h=.0715*float(k*k)+.03; at=p+n*h; } else { ao=clamp(1.-1.1*ao,0.,1.); job=3; at=p-n*.09; } }
    else if(job==3){ edge[0]=clamp((d+.09)/.09,0.,1.); job=4; at=p-n*.28; }
    else { edge[1]=clamp((d+.28)/.28,0.,1.); job=5; break; }
  }
  float z=t*(uFlat?1.:dot(rd,uF)); gl_FragDepth=clamp(z/uFar,0.,1.);
  if(uFlat){ oA=vec4(z); oN=oM=vec4(0); oZ=0.; return; }
  if(job<5) discard;
  vec3 c=vec3(.5); float gloss=.35, glow=0.; surface(m,p,q,n,edge[0],edge[1],ao,c,gloss,glow);
  c*=mix(.5+.5*ao,1.,min(glow,1.)); c*=mix(vec3(1),uTeam,gTeam);
  float cy=cos(uYaw), sy=sin(uYaw); n=vec3(cy*n.x+sy*n.z,n.y,cy*n.z-sy*n.x);
  oA=vec4(c,gloss); oN=vec4(n,ao); oZ=z; oM=vec4(gTeam>.02?0.:glow,0.,${model === land ? "9." : "1."},1.); }`;

const LIGHT_FS = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uA,uN,uM,uZ,uS; uniform int uMode; uniform vec3 uO,uR,uU,uF,uTo,uSR,uSU,uSF,uSO; uniform vec4 uWin,uSWin; uniform float uTurn; uniform vec4 uLP[24]; uniform vec3 uLC[24]; uniform int uLights; uniform vec4 uFeet[13];
${NOISE}
float spec(vec3 n,vec3 l,vec3 v,float g){ vec3 h=normalize(l+v); float a=mix(6.,110.,g*g); return pow(max(dot(n,h),0.),a)*(a+8.)*.03*g; }
void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 A=texelFetch(uA,i,0), N=texelFetch(uN,i,0), M=texelFetch(uM,i,0); M.y=texelFetch(uZ,i,0).x; if(M.w<.5){ o=vec4(0); return; }
  vec2 s=mix(uWin.xy,uWin.zw,vUv*.5+.5); vec3 p=uO+(uF+uR*s.x+uU*s.y)*M.y, n=normalize(N.xyz), v=normalize(uO-p), c=A.rgb; float g=A.a, ao=N.w, glow=M.x, fres=pow(1.-max(dot(n,v),0.),4.);
  bool ground=M.z>8.; /* land has its own number */
  if(ground) for(int k=0;k<13;k++){ vec2 d=(p.xz-uFeet[k].xy)/uFeet[k].z; ao*=1.-uFeet[k].w*exp(-dot(d,d)*1.6); }
  if(uMode==5){ o=vec4(1.-exp(-max(M.y-${NEAR.toFixed(1)},0.)/${FADE.toFixed(1)}),1.,0.,1.); return; }
  vec3 L=vec3(0), S=vec3(0), E=vec3(0); float calm=max(0.,1.-.85*min(glow,1.));
  if(uMode==0){ vec3 bl=normalize(vec3(0.,.42,-1.)); L=vec3(.105,.155,.215)*(.35+.65*(n.y*.5+.5))*ao*1.25+vec3(.30,.46,.60)*max(dot(n,bl),0.)*ao*.8; S=vec3(.30,.50,.66)*(spec(n,bl,v,g)*.8+fres*.75*smoothstep(-.35,.5,n.y+.35)*(.25+g))*ao; if(!ground) E=c*glow*2.1; }
  else if(uMode==1){ if(ground) E=c*glow*3.4; float low=exp(-max(p.y,0.)*.16); L=vec3(1.,.34,.07)*(.5-.5*n.y)*low*.10*ao*exp(-dot(p.xz,p.xz)*.0012); }
  if(uMode<2) for(int k=0;k<uLights;k++){ vec3 d=uLP[k].xyz-p; float r=length(d); float f=max(0.,1.-r/uLP[k].w); if(f<=0.) continue; d/=r; f=f*f/(.22+r*r*.09); L+=uLC[k]*f*(max(dot(n,d),0.)*.92+.08)*(.35+.65*ao); S+=uLC[k]*f*spec(n,d,v,g); }
  if(uMode>=2){ vec3 q=p-uSO; q+=n*.10; vec2 w=vec2(dot(q,uSR),dot(q,uSU)); float z=dot(q,uSF), lit=0.; for(int k=0;k<14;k++){ float r=sqrt((float(k)+.5)/14.)*.20, a=uTurn+h21(gl_FragCoord.xy)*6.283+float(k)*2.4; vec2 u=(w+r*vec2(cos(a),sin(a))-uSWin.xy)/(uSWin.zw-uSWin.xy); float sd=texture(uS,u).x; lit+=(sd<=0.||z<sd+.16||any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))?1.:0.; } lit/=14.;
    float nl=max(dot(n,uTo),0.); vec3 col=uMode==4?vec3(2.9,2.75,2.55):vec3(4.6,5.0,5.6); L=col*nl*lit; S=col*spec(n,uTo,v,g)*lit*1.2;
    if(uMode<4){ /* the whole sky lights up too, and catches edges */ L+=vec3(.20,.24,.30)*ao*(.4+.6*(n.y*.5+.5)); S+=col*fres*smoothstep(-.2,.7,dot(n,uTo))*ao*.55; } }
  o=vec4(c*L*calm+S*mix(.35,1.,g)*.5+E,1.); }`;

const BLUR_FS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uT; uniform vec2 uD; uniform float uCut; out vec4 o;
void main(){ vec2 u=vUv*.5+.5; vec3 s=vec3(0); float w=0.; for(int i=-8;i<=8;i++){ float k=exp(-float(i*i)*.045); vec3 c=min(texture(uT,u+uD*float(i)).rgb,vec3(14.)); if(uCut>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uCut,uCut*2.2,l); } s+=c*k; w+=k; } o=vec4(s/w,1.); }`;
const STORE_FS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uT,uB1,uB2; uniform bool uPlain; uniform float uBloom; out vec4 o; ${NOISE}
void main(){ vec2 u=vUv*.5+.5; if(uPlain){ bool top=u.y>.5; vec4 d=texture(uT,vec2(u.x,fract(u.y*2.))); o=vec4(vec3(top?(d.y>.001?d.x/d.y:1.):d.y),1.); return; }
  vec3 c=texture(uT,u).rgb+(texture(uB1,u).rgb*.42+texture(uB2,u).rgb*.36)*uBloom; o=vec4(pow(clamp(c/${RANGE.toFixed(1)},0.,1.),vec3(1./2.2))+(h21(gl_FragCoord.xy)-.5)/255.,1.); }`;

/** Draws the scene and gives each light's picture to `store(name, canvas)`; `cover` holds distance above and what hides the sky below. */
export async function paintScene({ width, samples, store }) {
  const units = [WINDOW.side * 2, WINDOW.top - WINDOW.bottom], height = Math.round((width * units[1]) / units[0]);
  const canvas = new OffscreenCanvas(width, height), gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
  gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('OES_texture_float_linear');
  const rest = () => new Promise((resolve) => { setTimeout(resolve); });
  const made = new Map(), use = (id, model, part) => { const key = `${id} ${part}`; if (!made.has(key)) made.set(key, program(gl, QUAD_VS, shader(model, part))); return made.get(key); };
  const pieces = [{ id: 'land', model: land, part: 'land', pose: null, yaw: 0, at: [0, 0, 0], team: [1, 1, 1] }], lamps = [];
  for (const { id, at, turn, state, act, change } of CAST) {
    const model = models[id], parts = model.assemble({ turn, aim: turn, travelled: null, ...state }), top = parts.at(-1);
    for (const p of parts) pieces.push({ id, model, part: p.part, pose: { ...model.poses[act?.[p.part] ?? p.pose], ...change }, yaw: turnAngle(p.turn), at: p.offset.map((v, i) => v + at[i]), team: PAINT[model.faction] });
    for (const lamp of model.mounts.lamps ?? []) {
      const [x, y, z] = lamp.at, yaw = -turnAngle(top.turn);
      lamps.push({ at: toLocal([x, y, z], yaw).map((v, i) => v + at[i] + top.offset[i]), colour: lamp.colour.map((c) => c * 1.5), reach: (lamp.reach ?? 6) * 1.2 });
    }
  }
  pieces.forEach((p) => use(p.id, p.model, p.part));
  const embers = [[0, 0.6, 11], [-3.5, 0.5, 9], [3.6, 0.5, 9.5], [-6.5, 0.4, 5], [6.8, 0.4, 4], [1.5, 0.4, 17], [-2, 0.4, 22], [-11, 0.4, 4], [11.5, 0.4, 3], [-15, 0.5, 5.5], [15.5, 0.5, 5], [0, 0.6, 0], [-19, 0.4, 3], [20, 0.4, 3], [-5, 0.5, -8], [6, 0.5, -10]]
    .map(([x, y, z], i) => ({ at: [x, y, z], colour: [2.6, 0.80, 0.13].map((c) => c * (i < 3 ? 2.6 : i < 7 ? 1.7 : 1)), reach: i < 3 ? 13 : 9 }));

  const view = (o, f) => { const F = norm(f), R = norm(cross(F, [0, 1, 0])); return { o, f: F, r: R, u: cross(R, F) }; };
  const eye = view(EYE, [0, 0, -1]), k = 1 / EYE[2];
  const window_ = [-WINDOW.side * k, (WINDOW.bottom - EYE[1]) * k, WINDOW.side * k, (WINDOW.top - EYE[1]) * k];

  /** Every piece, in blocks small enough that the driver does not think it has hung. */
  async function draw(cam, win, w, h, flat) {
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND); gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.SCISSOR_TEST);
    for (const p of pieces) {
      if (flat && p.model === land) continue;
      const prog = use(p.id, p.model, p.part), { centre, half } = p.model.parts[p.part], turned = (v) => toLocal(v, p.yaw);
      gl.useProgram(prog.p);
      gl.uniform3fv(prog.u('uO'), turned(cam.o.map((v, i) => v - p.at[i])));
      gl.uniform3fv(prog.u('uR'), turned(cam.r)); gl.uniform3fv(prog.u('uU'), turned(cam.u)); gl.uniform3fv(prog.u('uF'), turned(cam.f));
      gl.uniform4fv(prog.u('uWin'), win); gl.uniform1i(prog.u('uFlat'), flat ? 1 : 0); gl.uniform1f(prog.u('uPix'), (win[2] - win[0]) / w);
      gl.uniform1f(prog.u('uHalf'), half); gl.uniform1f(prog.u('uCentre'), centre); gl.uniform1f(prog.u('uYaw'), p.yaw); gl.uniform1f(prog.u('uFar'), FAR);
      gl.uniform3fv(prog.u('uTeam'), p.team); gl.uniform1i(prog.u('uZero'), 0);
      p.model.uniforms(gl, prog, p.pose);
      const step = 480;
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) { gl.scissor(x, y, step, step); drawQuad(gl); gl.finish(); }
      await rest();
    }
    gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST);
  }

  const shades = {}, S = 4096, spread = 46;
  for (const [name, { to }] of Object.entries(LIGHTS)) {
    const cam = view([to[0] * 120, 6 + to[1] * 120, to[2] * 120], to.map((v) => -v)), win = [-spread, -spread, spread, spread], t = target(gl, S, S, ['r32f'], { depth: true });
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
    await draw(cam, win, S, S, true);
    shades[name] = { cam, win, t };
  }

  const geo = target(gl, width, height, ['rgba16f', 'rgba16f', 'rgba16f', 'r32f'], { depth: true });
  const sums = [...LAYERS, 'cover'].map(() => target(gl, width, height, ['rgba16f'], { filter: 'LINEAR' }));
  sums.forEach((t) => { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); });
  const light = program(gl, QUAD_VS, LIGHT_FS);
  for (let j = 0; j < samples; j++) {
    const shift = [((j * 0.7549) % 1) - 0.5, ((j * 0.5698) % 1) - 0.5], px = (window_[2] - window_[0]) / width, win = window_.map((v, i) => v + shift[i % 2] * px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, geo.fb);
    await draw(eye, win, width, height, false);
    gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / samples); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE);
    gl.useProgram(light.p);
    for (const [name, v] of [['uO', eye.o], ['uR', eye.r], ['uU', eye.u], ['uF', eye.f]]) gl.uniform3fv(light.u(name), v);
    gl.uniform4fv(light.u('uWin'), win); gl.uniform1f(light.u('uTurn'), j * 1.7);
    gl.uniform4fv(light.u('uFeet'), CAST.flatMap(({ id, at }) => [at[0], at[2], models[id].body.radius[0] * 0.95, models[id].faction === 'imperion' ? 0.45 : 0.8]));
    sums.forEach((t, mode) => {
      const shade = shades[LAYERS[mode]] ?? shades.front, list = mode === 1 ? embers : lamps.slice(0, 24);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, width, height);
      gl.uniform1i(light.u('uMode'), mode);
      gl.uniform3fv(light.u('uTo'), LIGHTS[LAYERS[mode]]?.to ?? [0, 1, 0]);
      for (const [name, v] of [['uSO', shade.cam.o], ['uSR', shade.cam.r], ['uSU', shade.cam.u], ['uSF', shade.cam.f]]) gl.uniform3fv(light.u(name), v);
      gl.uniform4fv(light.u('uSWin'), shade.win);
      gl.uniform1i(light.u('uLights'), list.length);
      gl.uniform4fv(light.u('uLP'), list.flatMap((l) => [...l.at, l.reach])); gl.uniform3fv(light.u('uLC'), list.flatMap((l) => l.colour));
      bindTextures(gl, light, [['uA', geo.tex[0]], ['uN', geo.tex[1]], ['uM', geo.tex[2]], ['uZ', geo.tex[3]], ['uS', shade.t.tex[0]]]);
      drawQuad(gl); gl.finish();
    });
    gl.disable(gl.BLEND);
    await rest();
  }

  const blur = program(gl, QUAD_VS, BLUR_FS), keep = program(gl, QUAD_VS, STORE_FS), small = [4, 16].map((n) => [0, 1].map(() => target(gl, Math.ceil(width / n), Math.ceil(height / n), ['rgba16f'], { filter: 'LINEAR' })));
  for (const [i, name] of [...LAYERS, 'cover'].entries()) {
    const plain = name === 'cover';
    let from = sums[i];
    if (!plain) for (const [a, b] of small) for (const [t, d, cut] of [[b, [1.6 / a.w, 0], from === sums[i] ? 0.55 : 0], [a, [0, 1.6 / a.h], 0]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, t.w, t.h); gl.useProgram(blur.p); gl.uniform2fv(blur.u('uD'), d); gl.uniform1f(blur.u('uCut'), cut); bindTextures(gl, blur, [['uT', from.tex[0]]]); drawQuad(gl); from = t;
    }
    canvas.height = plain ? height * 2 : height;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, width, canvas.height); gl.useProgram(keep.p);
    gl.uniform1i(keep.u('uPlain'), plain ? 1 : 0); gl.uniform1f(keep.u('uBloom'), name === 'night' || name === 'ore' ? 1 : 0.35);
    bindTextures(gl, keep, [['uT', sums[i].tex[0]], ['uB1', small[0][0].tex[0]], ['uB2', small[1][0].tex[0]]]);
    drawQuad(gl);
    await store(name, canvas);
  }
}

/** Distance to the nearest set pixel, squared, exactly: one pass over columns and one over rows. */
function distances(set, w, h) {
  const f = new Float64Array(w * h).fill(1e12), n = Math.max(w, h), v = new Int32Array(n), z = new Float64Array(n + 1), line = new Float64Array(n);
  set.forEach((on, i) => { if (on) f[i] = 0; });
  const pass = (count, start, step) => {
    for (let i = 0; i < count; i++) line[i] = f[start + i * step];
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < count; q++) {
      let s;
      do { const p = v[k]; s = (line[q] + q * q - line[p] - p * p) / (2 * (q - p)); } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < count; q++) { while (z[k + 1] < q) k++; f[start + q * step] = (q - v[k]) ** 2 + line[v[k]]; }
  };
  for (let x = 0; x < w; x++) pass(h, x, w);
  for (let y = 0; y < h; y++) pass(w, y * w, 1);
  return f;
}

const NAME_FS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uT; uniform vec2 uSize; out vec4 o; ${NOISE}
/* Height of the iron over a point of the letter grid: a wide bevel, a hammered face, chips, and the fissure. */
float scar(vec2 g){ return texture(uT,g/uSize).y; }
float up(vec2 g,out float d,out float s){ vec2 t=texture(uT,g/uSize).xy; d=t.x; s=t.y; float chip=smoothstep(.55,.75,fbm2(g*1.3+4.))*.30; float e=d-chip*.55*(1.-smoothstep(.1,.9,d)); float h=min(max(e,0.),.62)*.95; h+=.10*smoothstep(.62,.80,e); h+=(fbm2(g*.9)-.5)*.20+(fbm2(g*3.6)-.5)*.10; float w=.03+.24*pow(n2(g*.8),1.6); h-=.75*(1.-smoothstep(w*.4,w+.22,s)); return h; }
void main(){ vec2 u=vUv*.5+.5; float panel=floor(u.y*4.); vec2 g=vec2(u.x,1.-fract(u.y*4.))*uSize; float d,s,a,b; float h=up(g,d,s), e=.045; float hx=up(g+vec2(e,0),a,b)-h, hy=up(g+vec2(0,e),a,b)-h; vec3 n=normalize(vec3(-hx,hy,e*1.05));
  float px=uSize.x/1600., mask=smoothstep(-px*.6,px*.6,d); n=normalize(mix(vec3(0,0,1),n,smoothstep(-.25,-.05,d))); float w=.03+.24*pow(n2(g*.8),1.6), hot=(1.-smoothstep(w*.35,w+.10,s)), in1=smoothstep(-.02,.10,d), aura=exp(-max(s-w,0.)*2.2)*mix(.35,1.,in1); hot*=in1; float v=panel<.5?hot*.75+aura*.25:panel<1.5?n.y*.5+.5:panel<2.5?n.x*.5+.5:mask; o=vec4(vec3(v),1.); }`;

/** The name as four grey pictures, one above the other from the top: shape, slope across, slope up, and glow. */
export async function paintName({ width, store }) {
  const size = [width, Math.round((width * BOX[1]) / BOX[0])], [w, h] = size, scale = w / BOX[0];
  const flat = new OffscreenCanvas(w, h), to = flat.getContext('2d', { willReadFrequently: true });
  const read = () => { const { data } = to.getImageData(0, 0, w, h); return Uint8Array.from({ length: w * h }, (_, i) => (data[i * 4 + 3] > 127 ? 1 : 0)); };
  const trace = (points) => points.forEach(([x, y], i) => to[i ? 'lineTo' : 'moveTo'](x * scale, y * scale));
  to.beginPath(); OUTLINES.forEach((shape) => { trace(shape); to.closePath(); }); to.fill('evenodd');
  const inside = read();
  to.clearRect(0, 0, w, h); to.lineWidth = 1.5; to.beginPath(); SCARS.forEach(trace); to.stroke();
  const scar = read(), [toOut, toIn, toScar] = [inside.map((v) => 1 - v), inside, scar].map((set) => distances(set, w, h)), data = new Float32Array(w * h * 4);
  for (let i = 0; i < w * h; i++) { data[i * 4] = (inside[i] ? Math.sqrt(toOut[i]) - 0.5 : 0.5 - Math.sqrt(toIn[i])) / scale; data[i * 4 + 1] = Math.sqrt(toScar[i]) / scale; }
  const canvas = new OffscreenCanvas(w, h * 4), gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true });
  gl.getExtension('OES_texture_float_linear');
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, data);
  for (const [name, value] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${name}`], gl[value]);
  const prog = program(gl, QUAD_VS, NAME_FS);
  gl.useProgram(prog.p); gl.uniform2fv(prog.u('uSize'), BOX); bindTextures(gl, prog, [['uT', tex]]); gl.viewport(0, 0, w, h * 4); drawQuad(gl);
  await store('name', canvas);
}

// Paints pictures ahead of time. For tools/title.js, the title scene once under each of its lights, so that
// the page can mix them as the storm goes, and the name as a relief the page lights itself. For
// tools/machines.js, each machine by itself.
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
  { id: 'dirge', at: [-0.5, -1.2, 3.5], turn: 5, act: { beast: 'spit' }, change: { gape: 0.62 } },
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
uniform sampler2D uA,uN,uM,uZ,uS; uniform int uMode; uniform vec3 uO,uR,uU,uF,uTo,uSR,uSU,uSF,uSO; uniform vec4 uWin,uSWin; uniform float uTurn; uniform vec4 uLP[24]; uniform vec3 uLC[24]; uniform int uLights; uniform vec4 uFeet[16]; uniform int uStanding;
${NOISE}
float spec(vec3 n,vec3 l,vec3 v,float g){ vec3 h=normalize(l+v); float a=mix(6.,110.,g*g); return pow(max(dot(n,h),0.),a)*(a+8.)*.03*g; }
void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 A=texelFetch(uA,i,0), N=texelFetch(uN,i,0), M=texelFetch(uM,i,0); M.y=texelFetch(uZ,i,0).x; if(M.w<.5){ o=vec4(0); return; }
  vec2 s=mix(uWin.xy,uWin.zw,vUv*.5+.5); vec3 p=uO+(uF+uR*s.x+uU*s.y)*M.y, n=normalize(N.xyz), v=normalize(uO-p), c=A.rgb; float g=A.a, ao=N.w, glow=M.x, fres=pow(1.-max(dot(n,v),0.),4.);
  bool ground=M.z>8.; /* land has its own number */
  if(ground) for(int k=0;k<uStanding;k++){ vec2 d=(p.xz-uFeet[k].xy)/uFeet[k].z; ao*=1.-uFeet[k].w*exp(-dot(d,d)*1.6); }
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

const EMBERS = [[0, 0.6, 11], [-3.5, 0.5, 9], [3.6, 0.5, 9.5], [-6.5, 0.4, 5], [6.8, 0.4, 4], [1.5, 0.4, 17], [-2, 0.4, 22], [-11, 0.4, 4], [11.5, 0.4, 3], [-15, 0.5, 5.5], [15.5, 0.5, 5], [0, 0.6, 0], [-19, 0.4, 3], [20, 0.4, 3], [-5, 0.5, -8], [6, 0.5, -10]]
  .map(([x, y, z], i) => ({ at: [x, y, z], colour: [2.6, 0.80, 0.13].map((c) => c * (i < 3 ? 2.6 : i < 7 ? 1.7 : 1)), reach: i < 3 ? 13 : 9 }));
const rest = () => new Promise((resolve) => { setTimeout(resolve); });
const view = (o, f) => { const F = norm(f), R = norm(cross(F, [0, 1, 0])); return { o, f: F, r: R, u: cross(R, F) }; };

/** What stands in a picture: the pieces to draw and the lamps they carry. */
function stageOf(cast, built) {
  const pieces = [{ id: 'land', model: land, part: 'land', pose: { built }, yaw: 0, at: [0, 0, 0], team: [1, 1, 1] }], lamps = [];
  for (const { id, at, turn, state, act, change } of cast) {
    const model = models[id], parts = model.assemble({ turn, aim: turn, travelled: null, ...state }), top = parts.at(-1);
    for (const p of parts) pieces.push({ id, model, part: p.part, pose: { ...model.poses[act?.[p.part] ?? p.pose], ...change }, yaw: turnAngle(p.turn), at: p.offset.map((v, i) => v + at[i]), team: PAINT[model.faction] });
    for (const lamp of model.mounts.lamps ?? []) {
      const [x, y, z] = lamp.at, yaw = -turnAngle(top.turn);
      lamps.push({ at: toLocal([x, y, z], yaw).map((v, i) => v + at[i] + top.offset[i]), colour: lamp.colour.map((c) => c * 1.5), reach: (lamp.reach ?? 6) * 1.2 });
    }
  }
  return { pieces, lamps, feet: cast.map(({ id, at }) => [at[0], at[2], models[id].body.radius[0] * 0.95, models[id].faction === 'imperion' ? 0.45 : 0.8]) };
}

/** Paints casts of machines on the plain. One painter can be used for many pictures, one after the other. */
function createPainter(gl) {
  const made = new Map(), use = ({ id, model, part }) => { const key = `${id} ${part}`; if (!made.has(key)) made.set(key, program(gl, QUAD_VS, shader(model, part))); return made.get(key); };
  const light = program(gl, QUAD_VS, LIGHT_FS), blur = program(gl, QUAD_VS, BLUR_FS), S = 4096, spread = 46;
  const shades = Object.fromEntries(Object.entries(LIGHTS).map(([name, { to }]) => [name, { cam: view([to[0] * 120, 6 + to[1] * 120, to[2] * 120], to.map((v) => -v)), win: [-spread, -spread, spread, spread], t: target(gl, S, S, ['r32f'], { depth: true }) }]));

  /** Every piece, in blocks small enough that the driver does not think it has hung. */
  async function draw(pieces, cam, win, w, h, flat) {
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND); gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.SCISSOR_TEST);
    for (const p of pieces) {
      if (flat && p.model === land) continue;
      const prog = use(p), { centre, half } = p.model.parts[p.part], turned = (v) => toLocal(v, p.yaw);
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

  /** The picture under each light, and its cover, as floating point targets; `box` is left, bottom, right and top on the plane z = 0. */
  async function paint({ cast, eye: from, box, width, height, samples, built = false, bare = false }) {
    const { pieces: all, lamps, feet } = stageOf(cast, built), pieces = all.slice(bare ? 1 : 0), eye = view(from, [0, 0, -1]), window_ = box.map((v, i) => (v - from[i % 2]) / from[2]);
    pieces.forEach(use);
    for (const { cam, win, t } of Object.values(shades)) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); await draw(pieces, cam, win, S, S, true); }
    const geo = target(gl, width, height, ['rgba16f', 'rgba16f', 'rgba16f', 'r32f'], { depth: true });
    const sums = [...LAYERS, 'cover'].map(() => target(gl, width, height, ['rgba16f'], { filter: 'LINEAR' }));
    sums.forEach((t) => { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); });
    for (let j = 0; j < samples; j++) {
      const shift = [((j * 0.7549) % 1) - 0.5, ((j * 0.5698) % 1) - 0.5], px = (window_[2] - window_[0]) / width, win = window_.map((v, i) => v + shift[i % 2] * px);
      gl.bindFramebuffer(gl.FRAMEBUFFER, geo.fb);
      await draw(pieces, eye, win, width, height, false);
      gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / samples); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE);
      gl.useProgram(light.p);
      for (const [name, v] of [['uO', eye.o], ['uR', eye.r], ['uU', eye.u], ['uF', eye.f]]) gl.uniform3fv(light.u(name), v);
      gl.uniform4fv(light.u('uWin'), win); gl.uniform1f(light.u('uTurn'), j * 1.7);
      gl.uniform1i(light.u('uStanding'), feet.length); gl.uniform4fv(light.u('uFeet'), feet.flat());
      sums.forEach((t, mode) => {
        const shade = shades[LAYERS[mode]] ?? shades.front, list = mode === 1 ? EMBERS : lamps.slice(0, 24);
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, width, height);
        gl.uniform1i(light.u('uMode'), mode);
        gl.uniform3fv(light.u('uTo'), LIGHTS[LAYERS[mode]]?.to ?? [0, 1, 0]);
        for (const [name, v] of [['uSO', shade.cam.o], ['uSR', shade.cam.r], ['uSU', shade.cam.u], ['uSF', shade.cam.f]]) gl.uniform3fv(light.u(name), v);
        gl.uniform4fv(light.u('uSWin'), shade.win);
        gl.uniform1i(light.u('uLights'), list.length);
        if (list.length) { gl.uniform4fv(light.u('uLP'), list.flatMap((l) => [...l.at, l.reach])); gl.uniform3fv(light.u('uLC'), list.flatMap((l) => l.colour)); }
        bindTextures(gl, light, [['uA', geo.tex[0]], ['uN', geo.tex[1]], ['uM', geo.tex[2]], ['uZ', geo.tex[3]], ['uS', shade.t.tex[0]]]);
        drawQuad(gl); gl.finish();
      });
      gl.disable(gl.BLEND);
      await rest();
    }
    geo.free();
    return sums;
  }

  /** The bright parts of a picture spread out, near and far. */
  function bloom(source, [near, far]) {
    let from = source;
    for (const [a, b] of [near, far]) for (const [t, d, cut] of [[b, [1.6 / a.w, 0], from === source ? 0.55 : 0], [a, [0, 1.6 / a.h], 0]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, t.w, t.h); gl.useProgram(blur.p); gl.uniform2fv(blur.u('uD'), d); gl.uniform1f(blur.u('uCut'), cut); bindTextures(gl, blur, [['uT', from.tex[0]]]); drawQuad(gl); from = t;
    }
  }
  const pairsFor = (width, height) => [4, 16].map((n) => [0, 1].map(() => target(gl, Math.ceil(width / n), Math.ceil(height / n), ['rgba16f'], { filter: 'LINEAR' })));
  return { paint, bloom, pairsFor };
}

function openCanvas(width, height) {
  const canvas = new OffscreenCanvas(width, height), gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
  gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('OES_texture_float_linear');
  return [canvas, gl];
}

/** Draws the title scene and gives each light's picture to `store(name, canvas)`; `cover` holds distance above and what hides the sky below. */
export async function paintScene({ width, samples, store }) {
  const height = Math.round((width * (WINDOW.top - WINDOW.bottom)) / (WINDOW.side * 2)), [canvas, gl] = openCanvas(width, height), painter = createPainter(gl), keep = program(gl, QUAD_VS, STORE_FS), small = painter.pairsFor(width, height);
  const sums = await painter.paint({ cast: CAST, eye: EYE, box: [-WINDOW.side, WINDOW.bottom, WINDOW.side, WINDOW.top], width, height, samples, built: true });
  for (const [i, name] of [...LAYERS, 'cover'].entries()) {
    const plain = name === 'cover';
    if (!plain) painter.bloom(sums[i], small);
    canvas.height = plain ? height * 2 : height;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, width, canvas.height); gl.useProgram(keep.p);
    gl.uniform1i(keep.u('uPlain'), plain ? 1 : 0); gl.uniform1f(keep.u('uBloom'), name === 'night' || name === 'ore' ? 1 : 0.35);
    bindTextures(gl, keep, [['uT', sums[i].tex[0]], ['uB1', small[0][0].tex[0]], ['uB2', small[1][0].tex[0]]]);
    drawQuad(gl);
    await store(name, canvas);
  }
}

// Every light at once, for a picture that stays as it is: a warm lamp in front, a cold sky behind, and haze in the side's colour.
const STUDIO_FS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uT,uB1,uB2,uCover,${LAYERS.map((l) => `u_${l}`).join(',')}; uniform vec3 uKey,uAir; uniform int uStep; out vec4 o; ${NOISE}
vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 u=vUv*.5+.5;
  if(uStep==0){ vec2 d=texture(uCover,u).xy; float cover=d.y, far=cover>.001?d.x/cover:1.; vec3 c=texture(u_night,u).rgb*.85+texture(u_ore,u).rgb*.55+texture(u_left,u).rgb*.20*vec3(.8,.94,1.12)+texture(u_right,u).rgb*.42*vec3(.8,.94,1.12)+texture(u_front,u).rgb*uKey*mix(.42,1.2,smoothstep(.0,.42,u.y));
    float low=fbm2(vUv*vec2(2.2,3.)+4.), glow=exp(-dot(vUv*vec2(.9,1.1)-vec2(0,.12),vUv*vec2(.9,1.1)-vec2(0,.12))*1.7); vec3 air=uAir*(.10+1.05*glow*(.45+.9*low)); float f=clamp((far-.16)*1.35,0.,1.); f=1.-(1.-f)*(1.-f); o=vec4(mix(c,air*cover,f)+air*(1.-cover),1.); return; }
  vec3 c=texture(uT,u).rgb+texture(uB1,u).rgb*.30+texture(uB2,u).rgb*.26; c*=1.-.55*pow(clamp(dot(vUv,vUv)*.5,0.,1.),1.4); c=pow(film(c),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.28); o=vec4(c+(h21(gl_FragCoord.xy)-.5)*.010,1.); }`;
const STUDIO = { caldian: { key: [1.12, 0.94, 0.74], air: [0.20, 0.105, 0.045] }, hive: { key: [1.9, 1.68, 1.3], air: [0.17, 0.075, 0.035] }, imperion: { key: [0.92, 1.04, 1.12], air: [0.045, 0.125, 0.155] } };

// How far round each beast is turned, to show what is worst about it.
const TURNS = { hiss: 8, rasp: 5, tick: 4, hum: 5, knell: 4, retch: 7, dirge: 7 };

/** A picture of each machine by itself, as large in the frame as it will go. */
export async function paintMachines({ ids, width, height, samples, store }) {
  const [canvas, gl] = openCanvas(width, height), painter = createPainter(gl), studio = program(gl, QUAD_VS, STUDIO_FS), mixed = target(gl, width, height, ['rgba16f'], { filter: 'LINEAR' }), small = painter.pairsFor(width, height);
  for (const id of ids) {
    const model = models[id], { faction, body } = model, tall = body.centre + body.radius[1], size = Math.max(tall, body.radius[0] * 1.7);
    const cast = [{ id, at: [0, faction === 'imperion' ? 0.4 : 0, 0], ...(faction === 'hive' ? { turn: TURNS[id] ?? 3, act: { beast: 'spit' }, change: { gape: 0.55 } } : { turn: 5, state: { aim: 3 } }) }], eye = [0, size * (faction === 'hive' ? 0.74 : 0.52) + 0.8, size * 3.1];
    // A small first picture shows how much room the machine takes.
    const reach = size * 1.15, w = 160, probe = await painter.paint({ cast, eye, box: [-reach, -reach * 0.5, reach, reach * 1.5], width: w, height: w, samples: 1, bare: true });
    const px = new Float32Array(w * w * 4), at = probe.at(-1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, at.fb); gl.readPixels(0, 0, w, w, gl.RGBA, gl.FLOAT, px); probe.forEach((t) => t.free());
    let [x0, y0, x1, y1] = [w, w, 0, 0];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 1] > 0.5) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1); }
    const [left, right] = [x0, x1].map((x) => (x / w) * 2 * reach - reach), [bottom, top] = [y0, y1].map((y) => (y / w) * 2 * reach - reach * 0.5);
    const high = Math.max((top - bottom) / 0.80, ((right - left) / 0.88) * (height / width)), wide = (high * width) / height, mid = (left + right) / 2, floor = (top + bottom) / 2 - high * 0.515;
    const sums = await painter.paint({ cast, eye, box: [mid - wide / 2, floor, mid + wide / 2, floor + high], width, height, samples });
    const put = (step, to, list) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, width, height); gl.useProgram(studio.p); gl.uniform1i(studio.u('uStep'), step); gl.uniform3fv(studio.u('uKey'), STUDIO[faction].key); gl.uniform3fv(studio.u('uAir'), STUDIO[faction].air); bindTextures(gl, studio, list); drawQuad(gl); };
    put(0, mixed.fb, [['uCover', sums.at(-1).tex[0]], ...LAYERS.map((l, i) => [`u_${l}`, sums[i].tex[0]])]);
    painter.bloom(mixed, small);
    put(1, null, [['uT', mixed.tex[0]], ['uB1', small[0][0].tex[0]], ['uB2', small[1][0].tex[0]]]);
    sums.forEach((t) => t.free());
    await store(id, canvas);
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

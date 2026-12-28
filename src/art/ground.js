// Renders hex terrain with real height to a full-screen picture with colour, surface direction and depth.
import { QUAD_VS, bindTextures, drawQuad, program, target } from './gl.js';
import { NOISE } from './glsl.js';
import { CAMERA, HEX, ROW, SUN } from './view.js';

export const HEX_GLSL = `
const float W=${HEX.toFixed(4)}, RH=${ROW.toFixed(6)};
vec2 centreOf(vec2 cr){ return vec2((cr.x+mod(cr.y,2.)*.5)*W,cr.y*RH); }
/* The cell (column, row) containing a point. */
vec2 cellAt(vec2 p){ float r0=floor(p.y/RH); vec2 best=vec2(0); float bd=1e9; for(int i=0;i<2;i++){ float r=r0+float(i); vec2 c=vec2(round(p.x/W-mod(r,2.)*.5),r); float d=distance(p,centreOf(c)); if(d<bd){ bd=d; best=c; } } return best; }
/* Distance from a point in a hex to its nearest side. */
float sideDist(vec2 p,vec2 c){ vec2 q=abs(p-centreOf(c)); return W*.5-max(q.x,q.x*.5+q.y*.866025); }
`;
/** The table of hexes: height, surface, unused, and 1 for ground outside the map. */
export const CELL_GLSL = `uniform sampler2D uCells; uniform vec2 uGrid,uFirst;
vec4 cell(vec2 c){ return texelFetch(uCells,ivec2(clamp(c-uFirst,vec2(0),uGrid-1.)),0); }`;

const HEIGHT_FS = `#version 300 es
precision highp float; in vec2 vUv; uniform vec4 uArea; out vec4 o;
${NOISE}${HEX_GLSL}${CELL_GLSL}
/* Old wrecks, half buried: how far they stand out of the ground at e, measured from the middle of a hex.
   Kept under half a unit, so that nobody takes one for a height level. */
float wreck(vec2 e,vec3 r){
  float a=r.y*6.283, k=r.z*4., h=0.; e=mat2(cos(a),-sin(a),sin(a),cos(a))*e; e.x-=(r.x-.5)*1.5;
  if(k<1.4){ /* ribs and a keel */ float i=clamp(round(e.x/.95),-3.,3.), l=2.5-.16*i*i, b=e.x-i*.95-.10*e.y*e.y*.3; h=max(.62*sqrt(max(0.,1.-e.y*e.y/(l*l)))*smoothstep(.20,.12,abs(b))*step(.12,h21(vec2(i,r.y*50.))),.34*smoothstep(.30,.16,abs(e.y))*step(abs(e.x),3.5)); }
  else if(k<2.3){ /* a drive wheel on its side */ float d=length(e), t=atan(e.y,e.x); float o=2.0+.20*smoothstep(-.2,.2,sin(t*14.)); h=.5*smoothstep(o+.05,o-.05,d)*max(smoothstep(1.35,1.45,d),max(smoothstep(.62,.55,d),smoothstep(.20,.12,abs(sin(t*2.)*d)))); h*=clamp(.62+.24*e.x,0.,1.); }
  else if(k<3.2){ /* a hull plate with a hole in it */ vec2 q=abs(e)-vec2(2.4,1.5); float o=max(max(q.x,q.y),(q.x+q.y+.7)*.7071); h=(.30+.10*e.y)*smoothstep(.04,-.04,o)*(1.-smoothstep(.62,.54,length(e-vec2(.9,.3))))+.07*smoothstep(-.10,-.16,o)*smoothstep(-.34,-.28,o); }
  else { /* a leg, bent at the knee */ float s=max(.44-abs(e.y),0.)*step(abs(e.x+1.2),1.7); vec2 f=mat2(.6,.8,-.8,.6)*(e-vec2(.6,0.)); s=max(s,max(.34-abs(f.y),0.)*step(abs(f.x-1.4),1.5)); h=min(.52,sqrt(s)*.78); h=max(h,.55*smoothstep(.78,.70,length(e-vec2(.55,0)))); }
  return h;
}
void main(){
  vec2 p=uArea.xy+(vUv*.5+.5)*uArea.zw;
  vec2 warp=(vec2(fbm2(p*.42),fbm2(p*.42+40.))-.48)*3.2+(vec2(n2(p*1.7),n2(p*1.7+9.))-.5)*.2;
  vec2 q=p+warp, c0=cellAt(q); float h=0.,ws=0.,rock=0.,sand=0.,rub=0.,d0=distance(q,centreOf(c0));
  for(int j=-1;j<=1;j++) for(int i=-2;i<=2;i++){ vec2 c=c0+vec2(i,j); vec4 v=cell(c); float w=exp(-(distance(q,centreOf(c))-d0)*3.2); ws+=w; h+=w*v.x; rock+=w*float(v.y==0.); sand+=w*float(v.y==1.); rub+=w*float(v.y==2.); }
  h/=ws; rock/=ws; sand/=ws; rub/=ws;
  /* layered cliffs */
  float slope=0.; { float a=cell(c0).x; slope=abs(h-a); }
  h+=smoothstep(.02,.4,slope)*(.28*sin(h*7.+n2(p*.8)*5.)+.5*(fbm2(p*1.6)-.5));
  float rough=mix(.35,1.,rock)*(1.-sand*.75);
  h+=(fbm2(p*.55)-.5)*.5; h+=(fbm2(p*2.4)-.5)*.42*rough;
  /* cracked slabs */
  vec2 g=p*.30+warp*.16, gi=floor(g), gf=fract(g); float a=9.,b=9.; vec2 id=vec2(0);
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 o2=vec2(i,j); vec2 r=o2+h22(gi+o2)-gf; float d=length(r); if(d<a){ b=a; a=d; id=gi+o2; } else if(d<b) b=d; }
  float crack=smoothstep(.0,.055,b-a); h+=rock*((crack-1.)*.18*smoothstep(.42,.72,n2(p*.33+70.))+(h21(id)-.5)*.34);
  /* loose stones */
  float stone=0.;
  for(int k=0;k<3;k++){ if(k==2&&rub<.05) break; float s=k==0?.55:(k==1?1.35:.40); vec2 sg=p*s+17.*float(k), si=floor(sg); for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 o2=si+vec2(i,j); vec2 r=h22(o2+3.); float drift=n2(o2/s*.16+30.); if(r.x>1.27-.62*drift-rub*(k==2?.75:.55)){ vec2 e=(sg-o2-h22(o2)); e+=.10*(vec2(n2(p*3.),n2(p*3.+5.))-.5); float rad=.10+.30*r.y*r.y+(k==2?.10:0.); float tw=r.y*40.; e=mat2(cos(tw),-sin(tw),sin(tw),cos(tw))*e; e.y*=1.35; float m=max(max(abs(e.x),abs(e.y)),(abs(e.x)+abs(e.y))*.72); float z=1.-m*m/(rad*rad)*1.1; z*=clamp(1.+.5*e.x/rad,.4,1.5); if(z>0.){ float t=min(sqrt(z),.72)*rad*1.1/s; h+=t; stone=max(stone,smoothstep(0.,.25,z)); } } } }
  float kind=crack<.5?-1.:stone;
  { vec2 c=cellAt(p); vec4 v=cell(c); vec3 r=vec3(h21(c+5.),h21(c+61.),h21(c+127.)); if(h21(c+211.)<(v.y==2.?.42:v.w>.5?.30:.10)&&v.y!=3.){ float w=wreck(p-centreOf(c)-(vec2(r.z,r.x)-.5)*1.6,r)*smoothstep(.30,.42,fbm2(p*.8+r.xy*40.)); if(w>.03){ float f=(fbm2(p*.55)-.5)*.5+(fbm2(p*2.4)-.5)*.1; h=max(h,v.x+f+w); if(h<=v.x+f+w+.001) kind=2.; } } }
  /* two numbers: height, and what is loose there: below zero a crack, up to 1 stone, 2 old iron */
  o=vec4(h,kind,0.,1.);
}`;

const GROUND_FS = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uH; uniform vec4 uArea; uniform vec3 uR,uU,uF,uSun; uniform vec2 uEye,uSize; uniform float uPpu,uTop;
layout(location=0) out vec4 oA; layout(location=1) out vec4 oN; layout(location=2) out vec4 oM;
${NOISE}${HEX_GLSL}${CELL_GLSL}
vec4 hs(vec2 p){ return textureLod(uH,(p-uArea.xy)/uArea.zw,0.); }
float H(vec2 p){ return hs(p).x; }
void main(){
  vec2 s=(gl_FragCoord.xy-uSize*.5)/uPpu+uEye; vec3 ro=uR*s.x+uU*s.y; float t0=(16.-ro.y)/uF.y, t=t0;
  /* march down the height map, then close in */
  float st=.22, prev=t; for(int i=0;i<210;i++){ vec3 p=ro+uF*t; float d=p.y-H(p.xz); if(d<0.) break; prev=t; t+=max(st*.35,d*.42); }
  for(int i=0;i<8;i++){ float m=(prev+t)*.5; vec3 p=ro+uF*m; if(p.y<H(p.xz)) t=m; else prev=m; }
  vec3 p=ro+uF*t; vec4 v=hs(p.xz); float e=.045;
  vec3 n=normalize(vec3(H(p.xz-vec2(e,0))-H(p.xz+vec2(e,0)),2.*e,H(p.xz-vec2(0,e))-H(p.xz+vec2(0,e))));
  float E=.5; vec3 nb=normalize(vec3(H(p.xz-vec2(E,0))-H(p.xz+vec2(E,0)),2.*E,H(p.xz-vec2(0,E))-H(p.xz+vec2(0,E))));
  float sun=1.; { float k=.08; for(int i=0;i<44;i++){ vec3 q=p+uSun*k+n*.05; float d=q.y-H(q.xz); sun=min(sun,.5+6.*d/k); if(sun<0.||q.y>16.) break; k+=clamp(d*.5,.09,.6); } sun=smoothstep(0.,1.,clamp(sun,0.,1.)); }
  float ao=0.; for(int i=0;i<12;i++){ float a=float(i)*2.4, r=.18*pow(1.28,float(i)); vec2 o=vec2(cos(a),sin(a))*r; ao+=clamp((H(p.xz+o)-p.y)/r,0.,1.); } ao=clamp(1.-ao/12.*1.7,0.,1.);
  vec2 cr=cellAt(p.xz); vec4 cv=cell(cr); float sand=float(cv.y==1.);
  float f1=fbm2(p.xz*.35), f2=fbm2(p.xz*1.9+4.), gr=n2(p.xz*11.);
  vec3 rock=mix(vec3(.034,.035,.040),vec3(.058,.057,.062),f2); rock=mix(rock,rock*vec3(1.35,1.02,.82),smoothstep(.4,.7,f1));
  vec3 dust=mix(vec3(.036,.026,.025),vec3(.074,.049,.041),f2)*mix(.8,1.25,smoothstep(.3,.7,f1));
  float flatness=smoothstep(.72,.97,n.y)*smoothstep(.8,.98,nb.y);
  float cover=flatness*smoothstep(.36,.62,f1*.75+f2*.35+sand*.42-(v.y<-.4?-.2:0.));
  vec3 c=mix(rock,dust,cover); c*=.78+.42*gr*.7;
  float iron=smoothstep(1.2,1.9,v.y); c=mix(c,rock*1.35,clamp(v.y,0.,1.)*(1.-iron)*.75*smoothstep(.6,.9,nb.y));
  float strata=smoothstep(.85,.5,nb.y); c=mix(c,mix(vec3(.034,.031,.036),vec3(.088,.052,.040),smoothstep(.3,.7,n2(vec2(p.y*4.5,f1*4.)))),strata*.75);
  float ridge=clamp((n.y-nb.y)*1.3+.1,0.,1.); c*=1.+.5*ridge*strata;
  float gloss=mix(.30,.08,cover), glow=0.;
  if(iron>0.){ vec3 m=mix(vec3(.034,.032,.034),vec3(.074,.034,.019),smoothstep(.38,.62,f2)); m=mix(m,vec3(.13,.115,.10),clamp((n.y-nb.y)*1.6,0.,1.)*.6); c=mix(c,m*(.7+.6*gr),iron*.9); gloss=mix(gloss,.45,iron); }
  if(cv.y==3.) c=mix(c,vec3(.075,.036,.020),smoothstep(.3,.6,f2)*smoothstep(0.,2.5,sideDist(p.xz,cr))*.7);
  float sd=sideDist(p.xz,cr), px=1./uPpu; float line=smoothstep(.075+px,.075,sd);
  c=mix(c,c*1.5+vec3(.036,.040,.046),line*mix(.75,.5,cover)*(1.-cv.w));
  /* higher ground is paler and warmer, so height reads at a glance */
  float lv=clamp(cv.x/uTop,0.,1.); c*=mix(.70,1.55,lv)*mix(vec3(.94,.98,1.10),vec3(1.10,1.0,.88),lv);
  c*=.45+.55*ao; c*=mix(1.,.22,cv.w);
  oA=vec4(sqrt(clamp(c,0.,1.)),1.); oN=vec4(n*.5+.5,sun); oM=vec4(ao,gloss,glow,dot(uF,p));
}`;

/** World units per height level. Levels run from 0 to 9; the tallest hides about one row behind it. */
export const LEVEL = 1.5;
const TILE = 512, KEEP = 32, FORMATS = ['rgba8', 'rgba8', 'rgba16f'];

const TILE_VS = `#version 300 es
uniform vec4 uRect; uniform vec2 uSize; void main(){ vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1)); gl_Position=vec4((uRect.xy+p*uRect.zw)/uSize*2.-1.,0.,1.); }`;
const TILE_FS = `#version 300 es
precision highp float; uniform sampler2D uA,uN,uM; uniform vec4 uRect;
layout(location=0) out vec4 oA; layout(location=1) out vec4 oN; layout(location=2) out vec4 oM;
void main(){ ivec2 i=ivec2(gl_FragCoord.xy-uRect.xy); oA=vec4(texelFetch(uA,i,0).rgb,1.); oN=texelFetch(uN,i,0); oM=texelFetch(uM,i,0); gl_FragDepth=.5+oM.w/600.; }`;

/**
 * The ground is painted in tiles when they first come into view, and kept.
 * @param cells rows of [level, surface, outside]; surface 0 rock, 1 dust, 2 rubble, 3 stained by ore
 * @param first the column and row of cells[0][0]; the row must be even
 */
export function createGround(gl, cells, { first = [-2, -2], step = LEVEL } = {}) {
  const rows = cells.length, cols = cells[0].length, data = new Float32Array(rows * cols * 4);
  cells.forEach((row, r) => row.forEach(([level, surface, outside = 0], c) => data.set([level * step, surface, 0, outside], (r * cols + c) * 4)));
  const grid = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, grid);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, cols, rows, 0, gl.RGBA, gl.FLOAT, data);
  for (const k of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}_FILTER`], gl.NEAREST);
  const heights = program(gl, QUAD_VS, HEIGHT_FS), paint = program(gl, QUAD_VS, GROUND_FS), lay = program(gl, TILE_VS, TILE_FS);
  const area = [(first[0] - 0.5) * HEX, (first[1] - 0.5) * ROW, (cols + 1) * HEX, (rows + 1) * ROW];
  const fine = Math.min(16, 4096 / area[2], 4096 / area[3]), mw = Math.ceil(area[2] * fine), mh = Math.ceil(area[3] * fine);
  const map = target(gl, mw, mh, ['rg16f'], { filter: 'LINEAR' });
  const table = (p) => { gl.uniform2f(p.u('uGrid'), cols, rows); gl.uniform2fv(p.u('uFirst'), first); };
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(heights.p);
  gl.viewport(0, 0, mw, mh);
  gl.uniform4fv(heights.u('uArea'), area);
  table(heights);
  bindTextures(gl, heights, [['uCells', grid]]);
  drawQuad(gl);

  // Painted at double size and averaged down, or cracks and cliff edges speckle.
  const big = target(gl, TILE * 2, TILE * 2, FORMATS), tiles = new Map();
  function tile(ppu, tx, ty) {
    const key = `${ppu}|${tx}|${ty}`;
    let out = tiles.get(key);
    if (out) { tiles.delete(key); tiles.set(key, out); return out; }
    out = target(gl, TILE, TILE, FORMATS);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, big.fb);
    gl.viewport(0, 0, TILE * 2, TILE * 2);
    gl.useProgram(paint.p);
    gl.uniform4fv(paint.u('uArea'), area);
    table(paint);
    gl.uniform3fv(paint.u('uR'), CAMERA.r);
    gl.uniform3fv(paint.u('uU'), CAMERA.u);
    gl.uniform3fv(paint.u('uF'), CAMERA.f);
    gl.uniform3fv(paint.u('uSun'), SUN);
    gl.uniform2f(paint.u('uEye'), (tx + 0.5) * TILE / ppu, (ty + 0.5) * TILE / ppu);
    gl.uniform2f(paint.u('uSize'), TILE * 2, TILE * 2);
    gl.uniform1f(paint.u('uPpu'), ppu * 2);
    gl.uniform1f(paint.u('uTop'), 9 * step);
    bindTextures(gl, paint, [['uH', map.tex[0]], ['uCells', grid]]);
    drawQuad(gl);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, big.fb);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, out.fb);
    FORMATS.forEach((_, i) => {
      gl.readBuffer(gl.COLOR_ATTACHMENT0 + i);
      gl.drawBuffers(FORMATS.map((_, j) => (i === j ? gl.COLOR_ATTACHMENT0 + j : gl.NONE)));
      // Depth is picked, not averaged: a mean of cliff and floor is neither.
      gl.blitFramebuffer(0, 0, TILE * 2, TILE * 2, 0, 0, TILE, TILE, gl.COLOR_BUFFER_BIT, i === 2 ? gl.NEAREST : gl.LINEAR);
    });
    gl.drawBuffers(FORMATS.map((_, j) => gl.COLOR_ATTACHMENT0 + j));
    tiles.set(key, out);
    return out;
  }

  return {
    grid, area, first, cols, rows,
    /** Height of the middle of a hex. */
    level: (col, row) => cells[row - first[1]][col - first[0]][0] * step,
    /** Draw what the view sees, with its depth, into a target with the same three pictures. */
    compose(out, { ppu, eye }) {
      const x0 = Math.round(eye[0] * ppu - out.w / 2), y0 = Math.round(eye[1] * ppu - out.h / 2), seen = [];
      for (let ty = Math.floor(y0 / TILE); ty * TILE < y0 + out.h; ty++) for (let tx = Math.floor(x0 / TILE); tx * TILE < x0 + out.w; tx++) seen.push([tx, ty, tile(ppu, tx, ty)]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, out.fb);
      gl.viewport(0, 0, out.w, out.h);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.ALWAYS);
      gl.depthMask(true);
      gl.useProgram(lay.p);
      gl.uniform2f(lay.u('uSize'), out.w, out.h);
      for (const [tx, ty, t] of seen) {
        gl.uniform4f(lay.u('uRect'), tx * TILE - x0, ty * TILE - y0, TILE, TILE);
        bindTextures(gl, lay, [['uA', t.tex[0]], ['uN', t.tex[1]], ['uM', t.tex[2]]]);
        drawQuad(gl);
      }
      gl.depthFunc(gl.LEQUAL);
      for (const [key, t] of tiles) { if (tiles.size <= Math.max(KEEP, seen.length)) break; t.free(); tiles.delete(key); }
    },
    free() { for (const t of tiles.values()) t.free(); tiles.clear(); big.free(); map.free(); gl.deleteTexture(grid); [heights, paint, lay].forEach((p) => gl.deleteProgram(p.p)); },
  };
}

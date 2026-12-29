// Paints the name of the game ahead of time, for tools/title.js, as a relief that the page lights itself.
// The scene behind it is drawn in Blender, see tools/blender/title.py.
import { QUAD_VS, bindTextures, drawQuad, program } from '../gl.js';
import { NOISE } from '../glsl.js';
import { BOX, OUTLINES, SCARS } from './name.js';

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

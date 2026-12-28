// Small WebGL2 helpers. Nothing here knows about the game.

export const QUAD_VS = `#version 300 es
out vec2 vUv;
void main(){ vec2 p=vec2(float((gl_VertexID&1)*2-1),float((gl_VertexID>>1)*2-1)); vUv=p; gl_Position=vec4(p,0.,1.); }`;

/**
 * Start building a program and return at once. The first use of `p` or `u` waits for it, so programs
 * asked for together are built side by side where the driver can.
 */
export function program(gl, vs, fs) {
  gl.getExtension('KHR_parallel_shader_compile');
  const built = gl.createProgram(), loc = {};
  let shaders = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([type, src]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(built, s);
    return s;
  });
  gl.linkProgram(built);
  return {
    get p() {
      if (shaders) {
        if (!gl.getProgramParameter(built, gl.LINK_STATUS)) throw new Error(`Shader failed: ${shaders.map((s) => gl.getShaderInfoLog(s)).join('\n')} ${gl.getProgramInfoLog(built)}`);
        shaders.forEach((s) => gl.deleteShader(s));
        shaders = null;
      }
      return built;
    },
    u(name) { return name in loc ? loc[name] : (loc[name] = gl.getUniformLocation(this.p, name)); },
  };
}

const FORMATS = { r8: ['R8', 'RED', 'UNSIGNED_BYTE'], rgba8: ['RGBA8', 'RGBA', 'UNSIGNED_BYTE'], rgba16f: ['RGBA16F', 'RGBA', 'HALF_FLOAT'], rgba32f: ['RGBA32F', 'RGBA', 'FLOAT'], rg16f: ['RG16F', 'RG', 'HALF_FLOAT'], r16f: ['R16F', 'RED', 'HALF_FLOAT'], r32f: ['R32F', 'RED', 'FLOAT'] };

export function texture(gl, w, h, format, { filter = 'NEAREST', data = null } = {}) {
  const [internal, layout, type] = FORMATS[format];
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl[internal], w, h, 0, gl[layout], gl[type], data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl[filter]);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl[filter]);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

/** A framebuffer with one texture per format, and an optional depth buffer. */
export function target(gl, w, h, formats, { filter, depth = false } = {}) {
  const fb = gl.createFramebuffer();
  const tex = formats.map((f) => texture(gl, w, h, f, { filter }));
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  tex.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
  let rb = null;
  if (depth) {
    rb = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
  }
  gl.drawBuffers(tex.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Incomplete framebuffer');
  return { fb, tex, w, h, free() { tex.forEach((t) => gl.deleteTexture(t)); gl.deleteFramebuffer(fb); if (rb) gl.deleteRenderbuffer(rb); } };
}

export function bindTextures(gl, prog, list) {
  list.forEach(([name, tex], i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(prog.u(name), i);
  });
}

export const drawQuad = (gl) => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

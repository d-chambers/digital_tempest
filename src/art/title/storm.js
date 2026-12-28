// The live title picture: the painted scene under a storm, whose lightning really lights it.
//
//   const storm = createStorm(canvas, { base, place });   throws without WebGL 2
//   await storm.ready                                     the pictures are in, and it is drawing
//   storm.focus('hive')                                   turns a light on one of the three; null: on each in turn
//
// base     where the pictures are, with a slash at the end
// place()  where things are now, in CSS pixels from the canvas's top left corner:
//          { name: { x, y, width, height }, middle, feet, apart, room, dark }: the box of the name, the
//          middle of the picture, the height of the ground under the giants, how far apart they would best
//          stand, how much room there is above the one in the middle, and the two heights between which the
//          picture darkens, to leave a quiet ground for text
// lost()   the picture is gone and will not come back: the graphics card was taken away or failed
// It stops and frees everything when the canvas leaves the page. Where the reader asks for less motion it
// draws one still picture and no lightning.
import { QUAD_VS, bindTextures, drawQuad, program, target } from '../gl.js';
import { NOISE } from '../glsl.js';
import { BOX } from './name.js';
import { APART, EYE, LAYERS, RANGE, WINDOW } from './stage.js';

const SIDES = ['caldian', 'hive', 'imperion'];
const MOST_PIXELS = 2.6e6, BOLT = { w: 512, h: 512, wide: 30, tall: 24 };

const COMMON = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform vec2 uSize; uniform vec3 uPlace; uniform float uTime; uniform vec3 uStrike; /* where along the horizon, how bright, how long ago */
${NOISE}
/* The point on the plane z = 0 under a pixel. */
vec2 scene(){ vec2 u=vUv*.5+.5; vec2 px=vec2(u.x,1.-u.y)*uSize; return vec2(px.x-uPlace.x,uPlace.y-px.y)/uPlace.z; }`;

// A great wheel of cloud turning over the plain, seen from beneath. Soft, so it is drawn small.
const SKY_FS = `${COMMON}
void main(){ vec2 s=scene(); vec2 d=(s-vec2(0,${EYE[1].toFixed(2)}))/${EYE[2].toFixed(1)}; float y=max(d.y,.004), t=1./(y+.055);
  vec2 q=vec2(d.x*t,t)-vec2(0.,3.3); q.y*=.95; float r=length(q), a=atan(q.x,q.y);
  float turn=a+2.7*log(r+.35)-uTime*.045; vec2 w=vec2(cos(turn),sin(turn))*r;
  float big=fbm2(w*.75+3.), fine=fbm2(w*2.1+vec2(big*2.4,uTime*.03)), wisps=fbm2(vec2(turn*2.2,r*1.7)+big*1.5);
  float cloud=smoothstep(.22,.82,big*.55+fine*.42+wisps*.22); float eye=exp(-r*r*1.1);
  vec3 c=mix(vec3(.010,.016,.024),vec3(.085,.125,.155),cloud*cloud); c+=vec3(.27,.42,.48)*eye*(.25+.95*fine)*.62; c+=vec3(.05,.09,.115)*exp(-r*.55)*fine;
  /* ore light on the bellies of the clouds, and a sick dawn along the horizon */
  float low=exp(-max(d.y,0.)*11.); c+=vec3(.36,.115,.030)*low*exp(-d.x*d.x*2.6)*(.55+.9*fine); c+=vec3(.040,.055,.066)*low; c+=vec3(.12,.034,.010)*smoothstep(.48,.80,fine)*exp(-d.y*3.8)*exp(-d.x*d.x*3.);
  vec2 b=vec2(uStrike.x/${EYE[2].toFixed(1)},.36); float near=exp(-dot((d-b)*vec2(1.,1.5),(d-b)*vec2(1.,1.5))*7.); c=c*c*2.3+c*.17; c+=vec3(.55,.76,1.)*uStrike.y*(near*(.05+1.15*pow(fine,2.2))+.020*(.3+cloud));
  o=vec4(sqrt(c),1.); }`;

const LAST_FS = `${COMMON}
uniform sampler2D uSky,uCover,uName,uBolt,${LAYERS.map((l) => `u_${l}`).join(',')}; uniform vec4 uNameBox; uniform vec3 uFocus,uFade; uniform float uGrain;
vec3 lit(sampler2D t,vec2 u){ return pow(texture(t,u).rgb,vec3(2.2))*${RANGE.toFixed(1)}; }
float panel(vec2 u,float k){ return texture(uName,vec2(u.x,(k+clamp(u.y,.004,.996))*.25)).x; }
vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
/* Sparks off the ore, carried up and across. */
float sparks(vec2 p,float size,float speed,float seed){ p.x+=.35*sin(p.y*.35+uTime*.5+seed)-uTime*speed*.25; p.y-=uTime*speed; vec2 g=p/size, id=floor(g); vec2 h=h22(id+seed*17.); if(h.x>.34) return 0.; vec2 c=.2+.6*h22(id+seed*31.+5.); float d=length((fract(g)-c)*vec2(1.,.75))*size; float r=.028+.045*h.y; return smoothstep(r,r*.25,d)*(.45+.55*sin(uTime*(3.+5.*h.y)+h.x*40.))+.10*exp(-d*d/(r*r*9.)); }
void main(){ vec2 s=scene(), u=vec2(s.x/${(WINDOW.side * 2).toFixed(1)}+.5,(${WINDOW.top.toFixed(1)}-s.y)/${(WINDOW.top - WINDOW.bottom).toFixed(1)});
  vec2 px=vec2(vUv.x*.5+.5,.5-vUv.y*.5)*uSize; vec3 sky=texture(uSky,vUv*.5+.5).rgb; sky*=sky;
  vec2 bu=vec2((s.x-uStrike.x)/${BOLT.wide.toFixed(1)}+.5,1.-(s.y-1.5)/${BOLT.tall.toFixed(1)}); vec3 air=sky; float bolt=0.; if(all(greaterThan(bu,vec2(0)))&&all(lessThan(bu,vec2(1)))) bolt=texture(uBolt,bu).x; sky+=vec3(.66,.84,1.)*(bolt*bolt*3.4+bolt*.25)*uStrike.y*exp(-uStrike.z*1.5);
  bool on=u.y>0.; float far=1., cover=0.; vec3 col=sky; float side=uStrike.x>0.?1.:0., flash=uStrike.y;
  float low=fbm2(vec2(s.x*.16-uTime*.10,s.y*.30+uTime*.03)+fbm2(s*.12+uTime*.04)*1.3);
  vec3 focus=vec3(exp(-pow((s.x+${APART.toFixed(1)})/7.2,4.)),exp(-pow(s.x/7.4,4.)),exp(-pow((s.x-${APART.toFixed(1)})/7.2,4.)))*uFocus; float chosen=focus.x+focus.y+focus.z;
  if(on){ vec2 v=clamp(u,vec2(.001),vec2(.999)); far=texture(uCover,vec2(v.x,v.y*.5)).x; cover=texture(uCover,vec2(v.x,.5+v.y*.5)).x;
    float pulse=.80+.28*sin(uTime*.9+s.x*.12)*sin(uTime*.37+1.)+.22*(n2(s*.45+uTime*.35)-.5);
    vec3 c=lit(u_night,v)*(.62+.30*chosen)+lit(u_ore,v)*pulse*1.05;
    c+=lit(u_left,v)*(.055+flash*(1.-side*.8)*.62)*vec3(.80,.94,1.12)+lit(u_right,v)*(.035+flash*(.2+side*.8)*.62)*vec3(.80,.94,1.12);
    vec3 key=lit(u_front,v); c+=key*(focus.x*vec3(1.9,1.22,.62)+focus.y*vec3(1.75,1.40,.66)+focus.z*vec3(.95,1.42,1.62))*.60+key*vec3(.55,.62,.72)*.05;
    float f=clamp((far-.10)*1.02,0.,1.); f=f*f*(1.25-.25*f); float mist=smoothstep(.30,.85,low)*exp(-abs(s.y-.6)*.34)*smoothstep(.12,.42,far)*.55; f=clamp(f*(.82+.36*low)+mist,0.,.985);
    vec3 haze=vec3(.012,.019,.025)+vec3(.11,.035,.009)*exp(-s.x*s.x*.006)*exp(-max(s.y,0.)*.20)*pulse+vec3(.30,.42,.55)*flash*.16*exp(-pow((s.x-uStrike.x)*.045,2.)); haze=mix(haze,air,.35*smoothstep(3.,9.,s.y));
    col=sky*(1.-cover)+mix(c,haze*max(cover,.001),f); col*=smoothstep(1.,.90,u.y); }
  /* the name hangs in the storm behind the giants */
  vec2 nu=(px-uNameBox.xy)/uNameBox.zw; if(all(greaterThan(nu,vec2(0)))&&all(lessThan(nu,vec2(1)))){ vec2 brim=min(nu,1.-nu); float inside=smoothstep(.004,.02,min(brim.x,brim.y)); float before=cover*(1.-smoothstep(.40,.52,far)); float mask=panel(nu,0.)*inside, hot=panel(nu,3.)*inside; vec3 n=vec3(panel(nu,1.)*2.-1.,panel(nu,2.)*2.-1.,0.); n.z=sqrt(max(.02,1.-dot(n.xy,n.xy)));
    vec2 g=nu*vec2(${BOX.join('.,')}.); float rough=fbm2(g*1.4), pit=n2(g*7.), rust=smoothstep(.50,.72,fbm2(g*.55+9.)); vec3 iron=mix(vec3(.20,.215,.23),vec3(.12,.075,.05),rust*.7)*(.62+.5*rough)*(.86+.2*pit);
    vec3 view=vec3(0,0,1), above=normalize(vec3(-.18,.86,.52)), below=normalize(vec3(.12,-.93,.34)), st=normalize(vec3((uStrike.x-(nu.x-.5)*26.)*.055,.50,.42));
    float sweep=(nu.x*1.3+nu.y*.35)-(fract(uTime*.075)*4.2-1.); float sheen=exp(-sweep*sweep*26.);
    float shade=mix(1.15,.50,smoothstep(.1,.72,nu.y));
    vec3 m=iron*(vec3(.95,1.12,1.25)*pow(max(dot(n,above),0.),1.6)*2.5+vec3(.34,.38,.42)*n.z*.62)*shade; m+=vec3(.75,.92,1.)*pow(max(dot(n,normalize(above+view)),0.),26.)*.34*(.6+.6*rough);
    m+=(iron*.9+.06)*vec3(1.5,.47,.10)*max(dot(n,below),0.)*1.7*smoothstep(.1,.75,nu.y); m+=vec3(.8,.95,1.)*(iron*1.4+.12)*sheen*(.25+pow(max(n.y,0.),2.)*1.8);
    m+=vec3(.78,.90,1.)*(iron*max(dot(n,st),0.)*2.2+pow(max(dot(n,normalize(st+view)),0.),18.)*.8)*flash;
    vec3 fire=mix(vec3(1.,.20,.020),vec3(1.,.62,.20),smoothstep(.45,1.,hot))*hot*hot*(1.9+.8*n2(vec2(g.x*.7-uTime*1.4,uTime*.8))+flash*3.);
    float behind=1.-before; vec3 back=col; col=mix(back,m,mask*behind)+fire*behind; }
  /* thin rain, blown across */
  for(int k=0;k<2;k++){ float z=k==0?1.:1.7; vec2 r=vec2(s.x+s.y*.22,s.y)*z; float lane=floor(r.x*3.1), way=h11(lane+float(k)*77.), fall=fract(r.y*.055+uTime*(1.25+.5*way)+way*9.); col+=vec3(.34,.44,.52)*smoothstep(.13,.02,abs(fract(r.x*3.1)-.5))*smoothstep(.93,1.,fall)*step(.45,way)*(.05+.26*flash); }
  float up=clamp((s.y+7.)/26.,0.,1.); float sp=sparks(s,1.9,1.3,1.)+sparks(s,2.7,.9,2.)*1.1+sparks(s,1.2,.6,3.)*.5; col+=vec3(1.,.40,.09)*sp*(1.-up)*(1.-up)*(.25+1.1*exp(-s.x*s.x*.009))*2.6;
  float ash=sparks(vec2(s.x*.8+3.,-s.y*.8+uTime*1.6),2.3,.5,7.); col+=vec3(.45,.55,.62)*ash*.10;
  vec2 e=vUv*vec2(1.,.9); col*=1.-.50*pow(clamp(dot(e,e)*.5,0.,1.),1.7); col*=mix(1.,.34,smoothstep(uFade.x,uFade.y,px.y)); col*=uFade.z;
  col=film(col); col=pow(col,vec3(1./2.2)); col=mix(col,col*col*(3.-2.*col),.34); col+=(h21(gl_FragCoord.xy+fract(uTime)*91.)-.5)*uGrain; o=vec4(col,1.); }`;

/** Draws a bolt that runs and forks at right angles and halves of them, like a trace on a board. */
function drawBolt(to, random) {
  const { w, h } = BOLT;
  to.globalCompositeOperation = 'source-over'; to.fillStyle = '#000'; to.fillRect(0, 0, w, h);
  to.globalCompositeOperation = 'lighter'; to.lineJoin = 'miter'; to.lineCap = 'round';
  const paths = [], run = (x, y, end, width, lean, depth) => {
    const path = [[x, y]];
    while (y < end) {
      const step = 9 + random() ** 2 * 46, kind = random();
      if (kind < 0.30) y += step; else if (kind < 0.86) { const way = random() < 0.5 + lean ? 1 : -1; x += way * step * 0.8; y += step * 0.8; } else x += (random() < 0.5 + lean ? 1 : -1) * step * 0.6;
      path.push([x, y]);
      if (depth < 3 && random() < 0.20) run(x, y, y + (end - y) * (0.25 + random() * 0.45), width * 0.5, (random() < 0.5 ? -1 : 1) * 0.34, depth + 1);
    }
    paths.push({ path, width });
  };
  run(w / 2 + (random() - 0.5) * 150, -10, h, 4.2, 0, 0);
  for (const [blur, alpha, wide] of [[34, 0.20, 5], [12, 0.34, 2.2], [0, 1, 1]]) {
    to.filter = blur ? `blur(${blur}px)` : 'none';
    for (const { path, width } of paths) { to.strokeStyle = `rgba(255,255,255,${alpha * Math.min(1, 0.35 + width / 5)})`; to.lineWidth = Math.max(1, width * wide * (blur ? 1.6 : 0.75)); to.beginPath(); path.forEach(([x, y], i) => to[i ? 'lineTo' : 'moveTo'](x, y)); to.stroke(); }
  }
  to.filter = 'none';
}

export function createStorm(canvas, { base, place, lost = () => {}, still = matchMedia('(prefers-reduced-motion: reduce)').matches }) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('This picture needs WebGL 2');
  const skyProg = program(gl, QUAD_VS, SKY_FS), last = program(gl, QUAD_VS, LAST_FS), pictures = {}, sheet = Object.assign(document.createElement('canvas'), { width: BOLT.w, height: BOLT.h }), pen = sheet.getContext('2d');
  const focus = [0, 0, 0], strike = { x: -9, power: 0, age: 99, next: 0.9 };
  let sky = null, scale = 1, time = 0, then = 0, shown = 0, chosen = null, slow = 0, gone = false, wanted = false;

  function picture(source, smooth) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
    if (smooth) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smooth ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
    return t;
  }
  async function load(name) {
    const answer = await fetch(new URL(`${name}.webp`, base));
    if (!answer.ok) throw new Error(`No picture ${name}`);
    const image = await createImageBitmap(await answer.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    if (!gone) pictures[name] = picture(image, name !== 'cover');
    image.close();
  }

  function fit() {
    const { clientWidth: w, clientHeight: h } = canvas, dense = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MOST_PIXELS / Math.max(1, w * h))) * scale, size = [Math.max(1, Math.round(w * dense)), Math.max(1, Math.round(h * dense))];
    if (canvas.width === size[0] && canvas.height === size[1] && sky) return;
    [canvas.width, canvas.height] = size;
    sky?.free();
    sky = target(gl, Math.ceil(size[0] / 3), Math.ceil(size[1] / 3), ['rgba8'], { filter: 'LINEAR' });
  }

  function bolt(x, power) {
    Object.assign(strike, { x, power, age: 0, next: 5 + Math.random() * 7 });
    drawBolt(pen, Math.random);
    if (pictures.bolt) gl.deleteTexture(pictures.bolt);
    pictures.bolt = picture(sheet, false);
  }
  /** A stroke, one weaker return, and a glow that dies away: never more than two flashes in a second. */
  const glare = (age) => (age < 0.05 ? age / 0.05 : Math.exp(-(age - 0.05) * 9)) + (age > 0.24 ? 0.62 * Math.min(1, (age - 0.24) / 0.04) * Math.exp(-Math.max(0, age - 0.28) * 3.4) : 0);

  function draw() {
    fit();
    const { name, middle, feet, apart, room, dark } = place(), w = canvas.clientWidth, h = canvas.clientHeight, ppu = Math.max(Math.min(apart / APART, room / 8.2), w / (WINDOW.side * 2)), power = strike.power * glare(strike.age);
    const common = (p) => { gl.useProgram(p.p); gl.uniform2f(p.u('uSize'), w, h); gl.uniform3f(p.u('uPlace'), middle, feet, ppu); gl.uniform1f(p.u('uTime'), time); gl.uniform3f(p.u('uStrike'), strike.x, power, strike.age); };
    gl.bindFramebuffer(gl.FRAMEBUFFER, sky.fb); gl.viewport(0, 0, sky.w, sky.h); common(skyProg); drawQuad(gl);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); common(last);
    gl.uniform4f(last.u('uNameBox'), name.x, name.y, name.width, name.height); gl.uniform3fv(last.u('uFocus'), focus); gl.uniform3f(last.u('uFade'), dark[0], dark[1], shown); gl.uniform1f(last.u('uGrain'), still ? 0.012 : 0.022);
    bindTextures(gl, last, [['uSky', sky.tex[0]], ['uCover', pictures.cover], ['uName', pictures.name], ['uBolt', pictures.bolt], ...LAYERS.map((l) => [`u_${l}`, pictures[l]])]);
    drawQuad(gl);
  }

  function free() {
    if (gone) return;
    gone = true;
    watch.disconnect();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  /** The light rests on the side in question, or wanders from one to the next. */
  function aim(dt) {
    const turn = Math.floor(time / 4.5) % 3;
    SIDES.forEach((side, i) => { const want = chosen ? (side === chosen ? 1 : 0) : still ? 0.42 : i === turn ? 0.62 : 0.10; focus[i] += (want - focus[i]) * (still ? 1 : 1 - Math.exp(-dt * (chosen ? 7 : 1.6))); });
  }
  function frame(now) {
    if (gone || still) return;
    if (!canvas.isConnected) { free(); return; }
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - then) / 1000);
    then = now;
    time += dt; strike.age += dt; shown = Math.min(1, shown + dt / 1.1);
    if (strike.age > strike.next) bolt((Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 20), 0.75 + Math.random() * 0.45);
    aim(dt);
    draw();
    // A computer that cannot keep up gets a coarser picture.
    slow = dt > 0.036 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 40 && scale > 0.45) { scale *= 0.75; slow = 0; }
  }
  /** One picture, drawn again only when something about it changes. */
  function stillFrame() {
    if (gone || wanted) return;
    wanted = true;
    requestAnimationFrame(() => { wanted = false; if (gone) return; if (!canvas.isConnected) { free(); return; } aim(1); draw(); });
  }
  const watch = new ResizeObserver(() => { if (still && shown) stillFrame(); });

  const ready = Promise.all([...LAYERS, 'cover', 'name'].map(load)).then(() => {
    if (gone) return;
    if (!canvas.isConnected) { free(); return; }
    bolt(-9.5, 1);
    if (still) { Object.assign(strike, { power: 0.16, age: 0.05 }); shown = 1; time = 40; aim(1); draw(); watch.observe(canvas); return; }
    Object.assign(strike, { power: 0, next: 0.7 });
    draw(); // so that a shader this computer cannot build is found out before anything counts on it
    then = performance.now();
    requestAnimationFrame(frame);
  }).catch((e) => { free(); throw e; });
  canvas.addEventListener('webglcontextlost', () => { if (!gone) { gone = true; watch.disconnect(); lost(); } });
  return {
    ready, free,
    focus(side) { chosen = side; if (still && shown) stillFrame(); },
    /** For tests and stills: sets the clock and the lightning, and draws once. */
    pose({ at = 40, x = -9.5, age = 0.05, power = 1, side = null } = {}) { still = true; time = at; shown = 1; chosen = side; Object.assign(strike, { x, age, power, next: 1e9 }); aim(1); draw(); },
  };
}

// The Retch: a slug. One wet foot with a frilled edge, spotted hide over its back with a hole to breathe through,
// eyes on stalks that never grew to one length, and under the rasping mouth a throat full of bile.
import { beast } from '../kits/beast.js';

export const retch = beast({
  id: 'retch', cycles: 9, speed: 4.4, tint: ['.022,.018,.024', '.095,.076,.082', '.30,.235,.165'], crawl: { wave: 5.2, lift: 0.5, fade: 0.55 },
  helpers: `
/* Its back slopes down from the head to the tail: half the width and the height at z. */
vec2 slope(float z){ float u=clamp((z+5.3)/9.3,0.,1.); return vec2(mix(.22,2.05,smoothstep(0.,.5,u))*mix(1.,.72,smoothstep(.72,1.,u)),.18+2.95*pow(u,1.35)); }
/* An eye at the end of a stalk. */
void stalk(vec3 q,vec3 a,vec3 b,vec3 c,float r){ float t, d=bend(q,a,b,c,r,r*.62,t); U(d-.10*r*sin(t*38.),18.,q); vec3 o=normalize(c-b); U(egg(q-c,vec3(r*1.45)),11.,q); eye(q,c+o*r*.72+vec3(0,r*.15,0),r*1.10); }`,
  shape: `
  vec3 c=still(q); float t, side=c.x>0.?0.:2.1; vec2 w=slope(c.z), e=vec2(c.x,c.y-.25);
  /* the back, and the foot it lies on */
  float a=length(e/w), d=a<.2?-w.y*.5:a*(a-1.)/length(e/(w*w)); d=max(max(d,c.z-3.7),-5.35-c.z); d=smin(d,egg(q-vec3(0,2.35,3.55),vec3(1.40,1.30,1.35)),.7);
  float edge=w.x*1.08+.55+.20*sin(c.z*2.7+side)+.10*sin(c.z*6.1+side*2.), wavy=.20+.17*sin(c.z*4.4+side*1.7+abs(c.x)*.8)*smoothstep(w.x*.8,w.x+.5,abs(c.x)); float frill=max(max(abs(c.y-wavy)-.10,abs(c.x)-edge),max(c.z-3.9-.1*sin(c.x*5.),-5.6-c.z));
  vec3 m=rx(q-vec3(0,2.42,4.78),.05); m.y*=1.15; float body=max(smin(d,frill+.05,.55),-pit(m,.80));
  /* the mantle, and the hole in its flank */
  float cover=max(max(d-.20-.05*sin(c.z*5.),(length(vec2(c.x/3.4,(c.z-.75)/2.35))-1.)*1.6),(1.05+.20*sin(c.z*3.3+side)-c.y)*.8); vec3 h=ride(q,vec3(-1.72,1.7,.5))-vec3(-1.47,1.66,.55); vec3 n=normalize(vec3(-.70,.70,.15)), u=normalize(vec3(n.z,0,-n.x)); h=vec3(dot(h,u),dot(h,cross(n,u)),dot(h,n)); float open_=.30+.13*uSwell+.10*sin(6.2832*uPhase)*uMoving;
  U(max(body,-pit(h,open_))*.72,18.,c); U(max(cover,-pit(h,open_))*.72,19.,c); U((frill+.02)*.7,11.,c); vent(h,open_);
  /* the bag of bile, the mouth, and a tongue like a file */
  U(smin(egg(q-vec3(0,1.12,3.85),vec3(1.75,1.02,1.40)*(1.+.12*uSwell)),length(q-vec3(.85,.95,4.45))-.68,.4),15.,q); maw(m,.80,15.);
  vec3 s=vec3(abs(q.x),q.yz), y=vec3(q.x*.55,q.yz); U(bend(y,vec3(0,2.2,4.2),vec3(0,2.15,5.2+.3*uGape),vec3(0,1.75-.55*uGape,5.25+.35*uGape),.26,.15,t)*.8,2.,q*2.);
  float hk=(clamp(floor(t*9.),2.,8.)+.5)/9.; vec3 ho=mix(mix(vec3(0,2.2,4.2),vec3(0,2.15,5.2+.3*uGape),hk),mix(vec3(0,2.15,5.2+.3*uGape),vec3(0,1.75-.55*uGape,5.25+.35*uGape),hk),hk); vec3 hq=q-ho; hq.x-=clamp(round(hq.x/.17),-1.,1.)*.17; U(cone(hq,vec3(0,.12,.06),vec3(0,.36,-.06),.065,.012),3.,q);
  U(egg(s-vec3(.92,2.0,4.55),vec3(.26,.55,.34)),18.,q);
  float wag=.25*sin(6.2832*uPhase)*uMoving;
  stalk(q,vec3(.55,3.2,3.7),vec3(.70,5.2+wag,3.6),vec3(1.55,6.15,4.75),.27); stalk(q,vec3(-.60,3.2,3.7),vec3(-1.1,4.5,4.0),vec3(-1.95,4.60-wag,5.0),.24); stalk(q,vec3(-.02,3.4,3.5),vec3(-.05,4.3,3.7),vec3(-.35,4.75+wag,4.35),.15);
  U(bend(s,vec3(.95,2.35,4.45),vec3(1.6,2.35,5.2),vec3(1.75,1.55-wag,5.5),.17,.10,t)-.02*sin(t*30.),18.,q);
  slime(q-vec3(.30,1.90,5.05),1.5,.06); slime(q-vec3(-.35,1.95,5.0),1.1,.055); slime(q-vec3(0.,1.15,5.45),.9,.05); slime(q-vec3(-.75,1.42,5.0),1.0,.05);
  /* the trail it lies in */
  smear(q,max(abs(q.x)-w.x*1.08-.62,max(q.z-4.4,-5.75-q.z)));
  vec3 g=ride(q,vec3(0,1.5,-1.6)); swallowed(g,vec3(.25,1.0,-1.4),vec3(1.05,3.9,-3.0),.25); vec3 v=g-vec3(-.95,1.55,-2.1); U(max(cyx(v,.62,.16),.36-length(v.yz)),5.,q);`,
  slabs: [{ at: [0.45, 2.30, 1.1], n: [0.25, 0.92, -0.33], size: 0.62, thick: 0.26, off: 0.04 }, { at: [-0.55, 1.62, -0.6], n: [-0.3, 0.9, -0.32], size: 0.55, thick: 0.26, off: 0.04 }, { at: [0.65, 1.38, -0.95], n: [0.38, 0.86, -0.32], size: 0.5, thick: 0.24, off: 0.04 }, { at: [0.0, 0.72, -3.5], n: [-0.1, 0.95, -0.28], size: 0.4, thick: 0.2, off: 0.03 }],
  sleep: { r: 3.4, h: 2.7 },
  bound: [[0, 3.3, -0.1], [3.4, 3.4, 6.0]], centre: 2.8, half: 7.1,
  mounts: { guns: [{ at: [0, 2.2, 5.3] }] }, body: { centre: 2.0, radius: [3.6, 3.2, 4.6] },
});

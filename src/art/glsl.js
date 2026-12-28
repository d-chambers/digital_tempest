// Shared shader code: noise, distance shapes and surface wear.

export const NOISE = `
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm2(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n2(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
float fbm3(vec3 p){ return .5*n3(p)+.28*n3(p*2.1+7.)+.16*n3(p*4.3+3.); }
`;

export const SHAPES = `
float vmax(vec3 v){ return max(v.x,max(v.y,v.z)); }
float bx(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(vmax(q),0.); }
/* A box with chamfered edges: the basic armour block. */
float cb(vec3 p, vec3 b, float c){ vec3 q=abs(p)-b; float d=max(bx(p,b),vmax(q+q.yzx+c)*.7071); return max(d,(q.x+q.y+q.z+c*1.7)*.5774); }
float cyx(vec3 p,float r,float h){ vec2 d=vec2(length(p.yz)-r,abs(p.x)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float cyy(vec3 p,float r,float h){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float cyz(vec3 p,float r,float h){ vec2 d=vec2(length(p.xy)-r,abs(p.z)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float hexz(vec3 p,float r,float h){ vec2 q=abs(p.xy); return max(max(q.x*.866+q.y*.5,q.y)-r,abs(p.z)-h); }
float caps(vec3 p,vec3 a,vec3 b,float r){ vec3 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r; }
/* Coordinates along a limb from a to b (both y,z), y pointing back toward a. */
vec3 limb(vec3 p, vec2 a, vec2 b){ vec2 d=normalize(a-b), q=p.yz-(a+b)*.5; return vec3(p.x,dot(q,d),q.y*d.x-q.x*d.y); }
vec3 rx(vec3 p,float a){ float c=cos(a),s=sin(a); return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z); }
`;

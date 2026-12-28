// Surfaces shared by manufactured machines. A model adds the numbers it uses to its own `surface`.
// surface() gets the material number, the point in the part (p) and in the piece (q), the direction it
// faces, and how far edges stick out (convex, broad: 0 to 1). It sets colour, gloss and glow.

export const PLATES = `
/* Armour plates of uneven size with seams, rivets, dirt and worn edges. */
void plates(vec3 q,vec3 n,vec3 base,float convex,float broad,float grime,inout vec3 c,inout float gloss){
  float blotch=fbm3(q*1.3), fine=n3(q*9.);
  vec3 an=abs(n); vec2 uv=an.y>max(an.x,an.z)?q.xz:(an.x>an.z?q.zy:q.xy);
  vec2 cell=vec2(2.3,1.75); float row=floor(uv.y/cell.y+.37); vec2 g=vec2(uv.x/cell.x+h11(row+31.),uv.y/cell.y+.37); vec2 id=floor(g), f=fract(g); float cut=h21(id+5.), at=.35+.3*h21(id+8.);
  if(cut<.38){ float s=step(at,f.x); f.x=mix(f.x/at,(f.x-at)/(1.-at),s); cell.x*=mix(at,1.-at,s); id.x+=s*.5; } else if(cut<.7){ float s=step(at,f.y); f.y=mix(f.y/at,(f.y-at)/(1.-at),s); cell.y*=mix(at,1.-at,s); id.y+=s*.5; }
  f=(f-.5)*cell; float seam=min(cell.x*.5-abs(f.x),cell.y*.5-abs(f.y)), tone=h21(id*2.+11.);
  float rivet=smoothstep(.055,.03,length(abs(f)-(cell*.5-.13)));
  c=base*(.74+.42*tone)*mix(.68,1.12,blotch*1.3);
  float streak=n2(vec2(uv.x*5.,uv.y*.7)); c=mix(c,c*vec3(.46,.36,.28),smoothstep(.45,.82,streak)*grime*(1.-an.y*.45));
  c=mix(c,vec3(.075,.052,.040),smoothstep(.52,.78,fbm3(q*.9+13.))*grime*.75);
  c*=mix(.30,1.,smoothstep(.008,.036,seam)); c=mix(c,c*1.45,rivet*.55);
  float worn=smoothstep(.34,.62,convex*.75+broad*.25+(blotch-.5)*.55+(n3(q*4.)-.5)*.35);
  float chip=smoothstep(.70,.73,n3(q*vec3(3.,5.,3.)+4.)*.5+n3(q*13.)*.3+blotch*.3)*.55;
  float scrape=smoothstep(.80,.86,n3(vec3(uv.x*1.6+uv.y*1.2,uv.y*14.-uv.x*9.,2.)))*smoothstep(.45,.6,blotch)*.4;
  worn=max(worn,max(chip,scrape)); c=mix(c,vec3(.10,.085,.075),worn*.8); c=mix(c,vec3(.30,.285,.26),smoothstep(.62,.9,convex)*.55); gloss=mix(.34,.62,worn);
}
void bareMetal(vec3 q,vec3 base,float convex,inout vec3 c,inout float gloss){ c=base*(.7+.7*fbm3(q*1.3)); c=mix(c,vec3(.20,.19,.18),smoothstep(.3,.7,convex+(n3(q*5.)-.5)*.4)*.75); gloss=.55; }
/* Days, shifts or debts, scratched into the paint in fives. */
void tally(vec3 q,vec3 n,inout vec3 c){
  vec3 an=abs(n); if(an.y>.7) return; vec2 uv=an.x>an.z?q.zy:q.xy; vec2 g=uv/vec2(1.15,.62), id=floor(g), f=(fract(g)-.5)*vec2(1.15,.62);
  if(h21(id+41.)<.80) return; float s=1e3; for(int i=0;i<4;i++) s=min(s,max(abs(f.x-(float(i)-1.5)*.16+.03*sin(f.y*20.)),abs(f.y)-.20)); s=min(s,max(abs(f.y+f.x*.42),abs(f.x)-.36)); c=mix(c,vec3(.36,.32,.25),smoothstep(.038,.014,s)*.8);
}
`;

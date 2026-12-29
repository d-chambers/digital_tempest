# The Gnash: a pit hunter, all jaw. A humped sack of a body in rows of stiff tufts, old wounds healed over with pale welts,
# and a flat head that is only there to carry two toothed sickles.
from hive import *
HUMP = flesh('hump', (.36, .25, .15), (.26, .13, .085), (.045, .022, .014), (.16, .035, .03), veins=1.1, under=.75, boils=.45, folds=1.3)
PLATE = shell('plate', (.020, .011, .007), (.085, .046, .022), (.32, .19, .09), rough=.14); MARKED = shell('marked', (.020, .011, .007), (.085, .046, .022), (.32, .19, .09), paint=1.0, marks=.30, much=.60, seed=3.1, rough=.14, relief=.8, edge=.4); HEAD = shell('head', (.022, .010, .006), (.105, .048, .020), (.36, .20, .085), rough=.10, relief=.8); LEG = shell('leg', (.022, .012, .007), (.10, .052, .024), (.36, .21, .10), rough=.12, relief=.45)
WELT = flesh('welt', (.62, .34, .25), (.52, .22, .17), (.22, .05, .04), (.3, .04, .04), boils=0, relief=.4); JAW = horn('jaws', (.030, .008, .005), (.46, .16, .035), .09)

# ---- The body: seven rolls with raw creases between them, high in the middle
N_ = 7
def rolls(u, a): return 1 - .15*np.abs(np.cos(np.pi*(u*N_ + .06*np.sin(a*3))))**5 + .05*np.sin(a*5 + u*13)*np.clip(np.sin(a), 0, 1) + .04*np.sin(a*2 + 2)
hump = Trunk([(0, 0, 1.45, -4.65), (.25, 0, 2.05, -3.7), (.55, 0, 2.25, -2.2), (.85, 0, 1.95, -.4), (1, 0, 1.80, .75)], [(0, .30, .25), (.06, 1.25, .85), (.25, 2.45, 1.55), (.5, 2.95, 1.95), (.72, 2.45, 1.55), (.88, 1.45, 1.0), (1, .95, .70)], rolls, 420)
def rests(p): p = p.copy(); y = p[..., 1]; p[..., 1] = np.where(y < .55, .22 + .33*np.exp((y - .55)*1.4), y); return p
hump.skin('hump', HUMP, rests, 260)
for k in range(N_):  # tufts on stubs, in rows along each roll, and longer ones at its sides
    u = (k + .5)/N_
    for a in (-.05, .32, .66, 2.48, 2.82, 3.19):
        p, nn = hump.at(u + rng.uniform(-.01, .01), a + rng.uniform(-.06, .06), -.04); side = abs(math.cos(a)); r = .15 + .10*side; ball(p + nn*r*.45, r, PLATE, (1, 1.2, 1), 14, 'stub'); count = 13; way_ = nn + rng.normal(0, .34, (count, 3)) + [0, .10, -.30]; spikes(np.repeat((p + nn*r*1.3)[None], count, 0) + rng.normal(0, r*.4, (count, 3)), way_, (.50 + .50*side)*rng.uniform(.6, 1.35, count), .026, droop=.12)
done = []
for u0, u1, a, arc in [(.93, .72, math.pi/2, .95), (.755, .53, math.pi/2 + .03, .98), (.565, .36, math.pi/2 - .03, .98), (.39, .20, math.pi/2, .90), (.225, .05, math.pi/2, .75)]: hump.plate(u0, u1, arc, MARKED if len(done) in (1, 3) else PLATE, mid=a, lift=.06, flare=.17, dome=.16, thick=.14, ragged=.04, res=(34, 90)); done.append(u0)
for pts in [[(.66, 1.15), (.58, .92), (.48, .85), (.38, .62)], [(.52, 1.75), (.44, 2.10), (.36, 2.15), (.26, 2.45)]]:  # old scars, crossed where the skin was drawn together
    way_ = curve(pts, 46); p, nn = hump.at(way_[:, 0], way_[:, 1], .30); tube(p, .125*(1 + .35*np.sin(np.arange(46)*1.1))*np.sin(np.linspace(.15, 3.0, 46))**.4, WELT, 12, 'scar')
    for i in range(4, 44, 7): side = unit(np.cross(nn[i], p[min(i + 1, 45)] - p[i - 1])); tube(p[i] + side*np.linspace(-.30, .30, 9)[:, None] + nn[i]*(.07*np.cos(np.linspace(-1.5, 1.5, 9)))[:, None], np.full(9, .045), WELT, 8, 'scar')
for u, a, r in [(.40, 1.95, .80), (.30, 1.35, .66), (.24, 1.85, .50)]: p, nn = hump.at(u, a, .12); rock(p, r, (1, .68, 1), rng.uniform(0, 3))
swallowed((1.0, 3.2, -2.9), (2.15, 5.15, -4.0), .24); swallowed((-1.3, 2.9, -1.2), (-2.35, 4.0, -.9), .13)

# ---- The head: wide, flat and square, with eyes heaped on its corners
head = Trunk([(0, 0, 1.72, .35), (.3, 0, 1.78, 1.15), (.75, 0, 1.70, 2.35), (1, 0, 1.55, 2.95)], [(0, .95, .60), (.25, 1.55, .78), (.65, 2.15, .80), (.88, 1.95, .62), (1, 1.35, .40)], lambda u, a: 1 + .04*np.sin(a*4 + 1) - .10*np.exp(-((a - math.pi/2)/.10)**2)*smooth(u, 1, .4), 160); head.skin('head', HEAD, m=190); head.plate(.96, .20, .95, HEAD, lift=.05, flare=.12, dome=.12, thick=.14, name='head', res=(40, 90))
eyes([(s_*x, y, z, r) for s_ in (-1, 1) for x, y, z, r in [(1.62, 2.42, 2.35, .32), (1.95, 2.12, 2.05, .24), (1.28, 2.62, 2.10, .21), (1.62, 2.52, 1.80, .19), (2.05, 1.86, 2.45, .18), (1.22, 2.42, 2.62, .16), (1.05, 2.66, 1.72, .12)]])
mouth = np.array([0, 1.42, 3.0]); ball(mouth - [0, 0, .16], .80, GULLET, (1.1, .62, .7), 36, 'head')
for i in range(9): a = 2*math.pi*i/9 + rng.normal(0, .15); l = rng.uniform(.35, .8); tube(mouth + np.array([[math.cos(a)*.86, math.sin(a)*.50, .14], [math.cos(a)*.74, math.sin(a)*.42, .52], [math.cos(a)*l*.5, math.sin(a)*l*.3, .62]]), [.105, .065, .01], THORN, 9, 'head')
for s_, side in ((1, 'R'), (-1, 'L')):
    jaw([(s_*1.18, 1.50, 2.35), (s_*2.35, 1.62, 2.95), (s_*2.75, 1.62, 4.05), (s_*2.0, 1.45, 5.05), (s_*.50, 1.18, 5.45)], (.62, .66, .50, .30, .02), JAW, [(.34, .62), (.47, 1.05), (.60, .55), (.71, .72), (.83, .30)], n=110, flat=.62, name='jaw' + side, ridge=.03); ball((s_*1.22, 1.50, 2.35), .74, RAW, (1, .85, 1), 30, 'jaw' + side)
    w = curve([(s_*.55, 2.25, 2.75), (s_*1.0, 3.35, 3.35), (s_*2.0, 3.25, 4.35)], 60); tube(w, (.10 - .06*np.linspace(0, 1, 60))*(1 + .3*np.sin(np.arange(60)*1.2)), LEG, 10, 'feel'); j = rng.uniform(.2, .8, 26); i = (j*109).astype(int); base = curve([(s_*1.18, 1.50, 2.35), (s_*2.35, 1.62, 2.95), (s_*2.75, 1.62, 4.05), (s_*2.0, 1.45, 5.05), (s_*.50, 1.18, 5.45)], 110)[i]; d = np.stack([s_*rng.uniform(.3, 1, 26), rng.uniform(-.6, .8, 26), 0*j], -1); d /= np.linalg.norm(d, axis=1)[:, None]; spikes(base + d*np.interp(j, [0, .5, 1], [.55, .40, .05])[:, None]*.85, d, rng.uniform(.3, .6, 26), .022, name='jaw' + side)
    string((s_*2.0, 1.18, 5.02), (s_*2.0, .30, 5.0), 0, .05, .14, 'jaw' + side); string((s_*2.6, 1.20, 4.35), (s_*2.6, .55, 4.35), 0, .04, .10, 'jaw' + side)
string((-1.55, 1.52, 3.95), (.9, 1.46, 3.5), .28, .035, name='head'); string((-.5, 1.40, 3.4), (1.55, 1.55, 4.15), .30, .032, name='head'); string((.2, 1.02, 3.35), (.22, .28, 3.4), 0, .05, .14, 'head')
neck = Trunk([(0, 0, 1.75, -.5), (1, 0, 1.75, 1.3)], [(0, 1.2, .85), (.5, 1.12, .78), (1, 1.2, .72)], lambda u, a: 1 + .07*np.sin(u*40), 90); neck.skin('neck', RAW, m=110)
legs(LEG, hairs=46, hair=.42, thorns=4, thigh=((0, .95), (.15, 1.10), (.45, 1.45), (.8, 1.0), (1, .80)), shin=((0, .85), (.25, .92), (.6, .72), (.92, .42), (1, .46)), foot=.38)

def bend(name, now, kind, p, q):
    front = smooth(q[:, 2], -.4, 1.4)
    if now['moving']: k = now['phase']*2*math.pi; p[:, 1] += .10*math.cos(k*2)*smooth(q[:, 1], .2, 1.6) + .08*np.sin(q[:, 2]*1.3 + k)*(1 - front); p[:, 0] += .18*math.sin(k)*front - .14*math.sin(k)*(1 - front)*smooth(q[:, 1], .2, 2)
    if kind[:3] == 'jaw': s_ = 1 if kind[3] == 'R' else -1; p = swing(p, np.array([s_*1.2, 1.5, 2.35]), (0, 1, 0), s_*(now['gape'] - .3)*.72)
    if name in ('gulp', 'spit'): gulp = name == 'gulp'; p[:, 2] += front*(-.45 if gulp else .75); p[:, 1] += front*(.20 if gulp else .30)
    return p
finish(bend, height=5.2, heap=(3.4, 2.4), far=1.5, aside=.9)

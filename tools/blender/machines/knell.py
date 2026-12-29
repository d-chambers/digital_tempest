# The Knell: the brood mother. A spider on very high legs under a tall sac of eggs, each with something curled in it, and the
# hatched ones already crawling over her. The young leave through the crater at the top.
from hive import *
SHELL = shell('shell', (.010, .005, .009), (.045, .014, .024), (.24, .12, .085), rough=.12); MARKED = shell('marked', (.010, .005, .009), (.045, .014, .024), (.26, .12, .085), paint=1.0, marks=.34, much=.54, seed=1.9, rough=.14, relief=.8, edge=.3); LEG = shell('leg', (.008, .004, .007), (.035, .011, .016), (.30, .19, .12), rough=.10, relief=.30, ridges=0, rings=1.6)
SAC = flesh('sac', (.58, .44, .33), (.52, .28, .23), (.15, .040, .050), (.20, .025, .050), paint=1.0, marks=.30, much=.38, seed=5.2, veins=.85, under=.75, boils=.3, folds=.45, relief=.75); SOCKET = flesh('socket', (.50, .24, .18), (.42, .13, .11), (.14, .03, .03), (.22, .02, .04), boils=0, relief=.5); YOUNG = shell('young', (.035, .012, .010), (.10, .035, .024), (.32, .18, .11), rough=.10, relief=.15, ridges=0)

# ---- The sac, standing on its narrow end, and the crater in its top. An angle of a quarter turn is her back.
swell = lambda u, a: 1 + .035*np.sin(a*3 + u*6) + .03*np.sin(a*5 - u*11) + .025*np.sin(u*26)*smooth(u, .1, .3)
sac = Trunk([(0, 0, 2.95, -.75), (.12, 0, 3.15, -1.0), (.5, 0, 5.55, -1.65), (.85, .03, 7.85, -1.55), (1, .05, 8.62, -1.45)], [(0, .35, .30), (.08, 1.25, 1.10), (.28, 2.30, 2.10), (.50, 2.62, 2.45), (.70, 2.30, 2.18), (.86, 1.58, 1.52), (1, 1.18, 1.14)], swell, 300); sac.skin('sac', SAC, m=300)
lip = [(-.30, 1.16), (.02, 1.26), (.20, 1.22), (.24, 1.06), (.12, .92), (-.25, .84), (-.8, .70), (-1.4, .45), (-1.8, .04)]; lk = spline([(i/8, *k) for i, k in enumerate(lip)], np.linspace(0, 1, 70)); v = np.linspace(0, 2*np.pi, 110, endpoint=False); wob = 1 + .06*np.sin(v*7) + .04*np.sin(v*11 + 1); ring_ = np.stack([.05 + lk[:, None, 1]*np.cos(v)*wob, 8.62 + np.repeat(lk[:, :1], 110, 1) + .05*np.sin(v*3), -1.45 + lk[:, None, 1]*np.sin(v)*wob], -1); luv = np.stack(np.meshgrid(np.linspace(0, 1, 70), v/6.283, indexing='ij'), -1)
mesh('crater', ring_[:36].reshape(-1, 3), [f[::-1] for f in grid(36, 110, True)], SOCKET, luv[:36].reshape(-1, 2), solid=True); mesh('crater', ring_[35:].reshape(-1, 3), grid(35, 110, True), GULLET, luv[35:].reshape(-1, 2), solid=True)
for a, l in [(.5, 1.0), (1.3, .75), (2.6, .9), (3.5, 1.1), (4.6, .8), (5.5, .95)]: d = np.array([math.cos(a), 0, math.sin(a)]); tube(curve([np.array([.05, 7.7, -1.45]) + d*.3, np.array([.05, 9.15 + .25*l, -1.45]) + d*.75, np.array([.05, 9.0, -1.45]) + d*(1.25 + .3*l), np.array([.05, 8.25, -1.45]) + d*(1.45 + .35*l)], 30), .15 - .11*np.linspace(0, 1, 30), LEG, 9, 'hatch')  # legs of the next one, feeling for the edge
eyes([(-.15, 8.05, -1.0, .15), (.22, 8.08, -1.02, .13), (.02, 8.25, -1.12, .09)], None)
for k in range(6): sac.plate(.90 - .15*k, .90 - .15*k - .185, (.62, .74, .80, .80, .72, .60)[k], MARKED if k in (0, 3) else SHELL, lift=.06, flare=.20, dome=.14, thick=.12, ragged=.05, res=(30, 80))

# ---- Eggs in clusters, bulging out of the skin
F = -math.pi/2; nest = [(.60, F + .15, .74), (.47, F + .52, .70), (.70, F + .62, .60), (.58, F - .48, .72), (.42, F - .12, .62), (.73, F - .30, .55), (.45, F - .92, .68), (.63, F + 1.12, .66), (.36, F + 1.05, .62), (.66, F - 1.12, .60), (.33, F - .55, .52), (.52, F + 1.62, .64), (.50, F - 1.62, .64), (.82, F + .20, .44), (.34, F + .38, .48), (.80, F - .80, .46), (.79, F + 1.05, .44), (.36, F - 1.45, .56), (.38, F + 1.75, .46), (.70, F + 1.72, .44), (.69, F - 1.72, .46)]
for u, a, r in nest: p, nn = sac.at(u, a, r*.22); egg(p, nn, r, SOCKET)

def spiderling(c, out, r):
    with at(frame(c, out, rng.normal(size=3))):
        ball((0, r*.75, -r*.75), r, YOUNG, (.85, .75, 1.05), 18, 'brood'); ball((0, r*.65, r*.45), r*.55, YOUNG, seg=14, name='brood')
        for s_ in (-1, 1):
            for i in range(4): z, l = .75 - i*.36, rng.uniform(.85, 1.2); tube(np.array([[s_*.3, .6, z*.7], [s_*1.2*l, 1.55, z*1.7], [s_*1.75*l, .9, z*2.3], [s_*2.1*l, .02, z*2.7]])*r, np.array([.14, .12, .08, .03])*r, YOUNG, 6, 'brood')
            ball((s_*r*.2, r*.85, r*.9), r*.13, EYE, seg=8, name='brood')
for u, a, r in [(.865, F + .55, .23), (.80, F - .25, .25), (.90, F - 1.0, .19), (.70, F + .22, .17), (.55, F + .82, .20), (.50, F - .20, .16), (.74, F + 1.42, .24), (.60, F - .82, .20), (.74, F - 1.42, .22), (.88, F + 2.1, .20), (.42, F + .20, .15), (.57, F + 2.05, .20), (.42, F - 2.0, .22), (.30, F + .75, .20), (.93, F - 2.2, .18)]: p, nn = sac.at(u, a, .05); spiderling(p, nn, r*1.35)
p, nn = sac.scatter(170, (.10, .97), (-.4, 3.6)); spikes(p, nn + [0, -.35, 0], rng.uniform(.4, .95, 170), .024)
swallowed((1.6, 6.3, -2.6), (3.0, 8.3, -3.5), .27); swallowed((-1.9, 5.0, -2.6), (-3.4, 5.7, -3.7), .21); [rock(sac.at(u, a, .10)[0], r, (1, .8, 1), rng.uniform(0, 3)) for u, a, r in [(.76, 2.55, .62), (.62, 2.75, .50), (.80, .62, .56)]]

# ---- The front of her
front = Trunk([(0, 0, 3.35, -1.1), (.4, 0, 3.72, .6), (.75, 0, 3.75, 2.0), (1, 0, 3.60, 3.05)], [(0, .55, .50), (.35, 1.55, 1.05), (.7, 1.38, .98), (.92, 1.0, .82), (1, .72, .62)], lambda u, a: 1 + .05*np.sin(a*4 + 1) - .07*np.exp(-((a - math.pi/2)/.12)**2)*smooth(u, .8, .4), 160); front.skin('front', SHELL, m=170); front.plate(.98, .10, 1.05, MARKED, lift=.05, flare=.12, dome=.14, thick=.13, ragged=.03, name='front', res=(50, 90)); p, nn = front.scatter(150, (.05, .95), (-.5, 3.7)); spikes(p, nn + [0, .1, -.4], rng.uniform(.3, .8, 150), .022, name='front')
eyes([(s_*x, y, z, r) for s_ in (-1, 1) for x, y, z, r in [(.42, 4.18, 3.02, .38), (1.02, 4.22, 2.62, .27), (.30, 4.74, 2.62, .21), (.80, 4.68, 2.30, .18), (.86, 3.78, 3.02, .16)]])
ball((0, 2.95, 2.95), .52, GULLET, (1.1, .8, .8), 30, 'front')
for s_, side in ((1, 'R'), (-1, 'L')):
    with at(move(s_*.48, 3.02, 3.30), turn('X', -.2)): ball((0, 0, 0), .56, SHELL, (.86, 1.45, .95), 40, 'fang' + side)
    c = np.array([s_*.48, 3.0, 3.35]); d = unit(rng.normal(size=(70, 3)) + [0, 0, .5]); spikes(c + d*[.46, .78, .50], d + [0, -.4, .2], rng.uniform(.25, .55, 70), .018, name='fang' + side)
    jaw([(s_*.52, 2.45, 3.45), (s_*.72, 1.95, 4.15), (s_*.62, 1.35, 4.20), (s_*.26, .78, 3.72)], (.26, .28, .18, .02), HORN, [(.30, .16)], name='fang' + side); string((s_*.27, .82, 3.74), (s_*.28, .25, 3.74), 0, .045, .13, 'fang' + side)
    w = curve([(s_*.95, 3.25, 2.8), (s_*1.55, 4.55, 3.7), (s_*1.75, 3.75, 4.9), (s_*1.25, 2.35, 5.15)], 60); k = np.linspace(0, 1, 60); tube(w, (.21 - .05*k)*(1 + .18*np.exp(-((k - .33)/.04)**2) + .18*np.exp(-((k - .68)/.04)**2)) + .10*np.exp(-((k - .97)/.05)**2), LEG, 16, 'palp' + side); i = rng.integers(3, 58, 90); d = unit(rng.normal(size=(90, 3))); spikes(w[i] + d*.16, d + [0, -.3, .3], rng.uniform(.25, .6, 90), .016, name='palp' + side)
string((.1, 2.6, 3.4), (.12, 1.1, 3.45), 0, .055, .15, 'front'); string((-.18, 2.6, 3.35), (-.18, 1.7, 3.38), 0, .04, .11, 'front'); string((-.55, 2.3, 3.7), (.55, 2.35, 3.75), .30, .032, name='front')
legs(LEG, hairs=80, hair=.75, thorns=6, thigh=((0, .95), (.10, 1.10), (.35, 1.40), (.75, .95), (.93, .72), (1, .85)), shin=((0, .85), (.08, .66), (.30, .72), (.7, .46), (.93, .28), (1, .36)))

def bend(name, now, kind, p, q):
    high = smooth(q[:, 1], 3.2, 8.5); nose = smooth(q[:, 2], 2.0, 3.6)*(1 - high)
    if now['moving']: k = now['phase']*2*math.pi; p[:, 1] += .14*math.cos(k*2); p[:, 0] += .12*math.sin(k) + .30*math.sin(k + .9)*high; p[:, 2] += .22*math.sin(k*2 + .4)*high
    if kind == 'grub': p = twitch(p, q, now['phase'] + (.25 if name == 'spit' else 0), .7)
    if kind[:4] == 'fang': s_ = 1 if kind[4] == 'R' else -1; g = now['gape'] - .3; p = swing(swing(p, np.array([s_*.48, 3.6, 3.1]), (0, 0, 1), s_*g*.30), np.array([s_*.48, 3.6, 3.1]), (1, 0, 0), -g*.45)
    if name in ('gulp', 'spit') and kind != 'hip':
        gulp = name == 'gulp'; m = np.array([0, 4.2, -1.55]); full = smooth(q[:, 1], 3.4, 5.4)[:, None]*(kind not in ('front', 'eye') or q[:, 1].mean() > 6); p = p + (p - m)*full*((.06, .04, .06) if gulp else (-.05, .035, -.05)); p[:, 2] += nose*(-.20 if gulp else .45)
        if kind[:4] == 'palp' and not gulp: p[:, 1] += .8*smooth(q[:, 2], 3.2, 5)
    return p
finish(bend, height=8.6, heap=(4.1, 4.2), far=1.22, aside=.2)

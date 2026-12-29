# The Tick: a bag of skin drunk so full that it drags on the ground, with its dark gut showing through, and small ones clinging to it.
from hive import *
BAG = flesh('bag', (.33, .34, .27), (.27, .22, .20), (.036, .018, .024), (.13, .030, .050), paint=1.0, marks=.32, much=.42, seed=2.3, veins=.75, under=.15, boils=.35, gut='gut')
SHIELD = shell('shield', (.030, .014, .010), (.12, .045, .020), (.36, .17, .07), paint=.9, marks=.55, much=.50); LEG = shell('leg', (.012, .005, .004), (.055, .019, .010), (.24, .12, .06), rough=.10, relief=.30); NECK = flesh('neck', (.40, .16, .11), (.30, .08, .06), (.09, .02, .02), (.2, .02, .03), boils=0)

# ---- The bag: creased from front to rear, scalloped round its end, and sagging to one side
def swell(u, a):
    back = np.clip(np.sin(a), 0, 1); rear = smooth(u, .52, .10); f = 1 + .035*np.sin(a*2 + 1.1 + u*4) + .03*np.sin(u*9 + a*1.7)
    for g, w in ((math.pi/2 - .52, .13), (math.pi/2 + .60, .15), (math.pi/2 + .02, .09)): f = f - .085*np.exp(-((a - g - .15*np.sin(u*7))/w)**2)*smooth(u, .02, .16)*smooth(u, .74, .52)
    return f - .10*np.abs(np.sin(a*5.5))**.5*rear*(1 - .5*back) + .06*rear
bag = Trunk([(0, .15, 1.80, -4.0), (.25, .12, 2.05, -2.8), (.5, .05, 2.38, -1.3), (.75, 0, 2.28, .2), (1, 0, 2.0, 1.6)], [(0, .25, .2), (.05, 1.15, .92), (.22, 2.25, 1.80), (.48, 2.68, 2.28), (.70, 2.25, 1.95), (.88, 1.20, 1.05), (1, .62, .45)], swell)
def rests(p): y = p[..., 1]; flat = np.where(y < .75, .10 + .65*np.exp((y - .75)*1.1), y); d = np.clip(.75 - y, 0, 1.2); p = p.copy(); p[..., 0] *= 1 + .05*d; p[..., 1] = flat; return p
skin_ = bag.skin('bag', BAG, rests); U_, A_ = bag.u[:, None], np.linspace(0, 2*np.pi, 240, endpoint=False)[None]
arm = np.abs(np.sin(A_*4 + .55*np.sin(U_*17 + 1) + .22*np.sin(U_*47))); tint(skin_, 'gut', smooth(arm + .10*np.sin(U_*63 + A_*5), .70, .98)*smooth(U_, .02, .20)*smooth(U_, .98, .80)*smooth(np.sin(A_), -.75, -.1))
bag.plate(.985, .665, 1.02, SHIELD, lift=.06, flare=.05, dome=.16, thick=.14, ragged=.02)
p, nn = bag.scatter(260, (.04, .95), (-.4, 3.5)); spikes(p, nn + [0, 0, -.5], rng.uniform(.18, .46, 260), .018)
# Ore pushing out through the skin, each lump in a swollen rim
for u, a, r in [(.30, 1.95, .62), (.235, 1.30, .50), (.38, 1.18, .40), (.16, 1.75, .42)]: p, nn = bag.at(u, a, -.08); rock(p, r, (1, .8, 1), rng.uniform(0, 3)); k = np.linspace(0, 6.283, 26); f = frame(p + nn*.10, nn); tube(np.stack([np.cos(k), 0*k, np.sin(k)], -1)*r*.98 @ f[:3, :3].T + f[:3, 3], r*.26*(1 + .2*np.sin(k*4 + u*50)), NECK, 14, 'socket')

# ---- Small ones that have bitten into it
def small(c, out, r):
    with at(frame(c, out, (rng.normal(), rng.normal(), rng.normal()))):
        ball((0, r*.42, 0), r, SMALL, (.86, .55, 1.12), 24, 'small'); ball((0, r*.28, r*1.05), r*.30, LEG, seg=12, name='small')
        for s_ in (-1, 1):
            for z in (-.35, .05, .45, .8): tube(np.array([[s_*.5, .3, z*.8], [s_*1.05, .75, z*1.3], [s_*1.45, .02, z*1.6]])*r, np.array([.10, .08, .03])*r, LEG, 7, 'small')
SMALL = shell('small', (.055, .016, .014), (.20, .07, .045), (.50, .30, .20), rough=.08, relief=.3, ridges=0)
for u, a, r in [(.62, .62, .30), (.57, .42, .24), (.655, .40, .20), (.52, .66, .17), (.60, 2.62, .28), (.54, 2.75, .20), (.47, 2.48, .23), (.20, .80, .26), (.15, 1.02, .17), (.26, 2.55, .22), (.42, 1.62, .20)]: p, nn = bag.at(u, a, -.02); small(p, nn, r)

# ---- The head: eyes at the rim of its shield, two feelers, and the barbed tongue it holds on with
neck = Trunk([(0, 0, 1.95, 1.2), (.5, 0, 1.92, 1.85), (1, 0, 1.75, 2.45)], [(0, .72, .55), (.35, .66, .50), (.75, .50, .38), (1, .28, .24)], lambda u, a: 1 + .06*np.sin(u*40), 90); neck.skin('neck', NECK, m=90); neck.plate(.90, .10, 1.05, SHIELD, lift=.04, flare=.08, thick=.09, name='brow', res=(24, 60))
eyes([(s_*x, y, z, r) for s_ in (-1, 1) for x, y, z, r in [(1.42, 2.62, 1.05, .20), (1.62, 2.48, .72, .14), (1.20, 2.62, 1.38, .13), (1.55, 2.26, 1.12, .10)]], (0, -.2, -.3))
tongue = curve([(0, 1.80, 2.3), (0, 1.80, 2.95), (0, 1.48, 3.55), (0, .98, 3.95)], 40); k = np.linspace(0, 1, 40); tube(tongue, .24 - .15*k + .02*np.sin(k*60), LEG, 18, 'tongue'); i = rng.integers(4, 39, 90); v = rng.uniform(0, 6.28, 90); d = np.stack([np.cos(v), np.sin(v)*.7, np.sin(v)*.6], -1); spikes(tongue[i] + d*(.20 - .13*k[i])[:, None], d + [0, .5, -.9], .20, .032, TOOTH, 0, 'tongue')
for s_ in (-1, 1): jaw([(s_*.28, 1.85, 2.2), (s_*.62, 2.05, 2.9), (s_*.60, 1.80, 3.5), (s_*.34, 1.42, 3.72)], (.20, .24, .17, .10, .03), LEG, name='palpR' if s_ > 0 else 'palpL')
string((0, 1.05, 3.95), (.06, .22, 4.02), 0, .045, .13, 'tongue'); string((.30, 1.42, 3.70), (.30, .75, 3.75), 0, .03, .08, 'tongue'); string((-.34, 1.42, 3.72), (-.36, .45, 3.78), 0, .032, .10, 'tongue')
legs(LEG, hairs=30, hair=.5)

def bend(name, now, kind, p, q):
    if now['moving']: k = now['phase']*2*math.pi; drag = smooth(q[:, 2], -4.5, 1.5)[:, None]; p[:, 1] += .07*math.sin(k*2)*drag[:, 0]*smooth(q[:, 1], .1, 1.5); p[:, 2] += .10*math.sin(k*2 + 1)*smooth(q[:, 1], .1, 2.5); p[:, 0] += .10*math.sin(k)*smooth(q[:, 1], .2, 4)*(1 - .6*drag[:, 0]) + .05*np.sin(q[:, 2]*1.6 + k)*smooth(q[:, 1], .1, 1)
    if name in ('gulp', 'spit') and kind != 'hip':
        gulp = name == 'gulp'; m = np.array([.05, 1.1, -1.3]); full = smooth(q[:, 2], 1.9, .2)[:, None]; p = p + (p - m)*full*((.05, .07, .04) if gulp else (-.05, -.06, -.03)); front = smooth(q[:, 2], 1.2, 2.4); p[:, 2] += front*(-.25 if gulp else .35); p[:, 1] += front*(.10 if gulp else -.12)
        if kind[:4] == 'palp' and not gulp: s_ = 1 if kind[4] == 'R' else -1; p = swing(p, np.array([.28*s_, 1.85, 2.2]), (0, 1, 0), .55*s_)
    return p
finish(bend, height=5.0, heap=(2.3, 1.7), far=1.25)

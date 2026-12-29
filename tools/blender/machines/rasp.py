# The Rasp: a centipede as long as a truck, reared up to bite, with raw skin bulging between its shells.
from hive import *
SHELL = shell('shell', (.018, .004, .004), (.085, .010, .006), (.30, .075, .022), rough=.09, relief=.8); MARKED = shell('marked', (.018, .004, .004), (.085, .010, .006), (.30, .075, .022), paint=.95, marks=.34, much=.66, seed=1.3, rough=.12, relief=.7)
SKIN = flesh('skin', (.52, .40, .24), (.46, .20, .13), (.10, .022, .020), (.20, .015, .025), veins=1.3, boils=.4, relief=.8); LEG = shell('leg', (.030, .006, .004), (.19, .050, .012), (.46, .25, .08), rough=.10, relief=.22, ridges=0); HEAD = shell('head', (.050, .008, .004), (.20, .034, .009), (.42, .15, .04), rough=.08, relief=.7)
def lift(z): return .95 + 2.35*smooth(np.asarray(z, float), 0, 2.7)
def sway(z, phase): return .5*smooth(2.7 - np.asarray(z, float), 0, 2.2)*np.sin(np.asarray(z, float)*1.45 + 2*math.pi*phase + .5)

# ---- The body: thirteen joints, and over each a shell that laps the one behind
N_ = 13; zs = np.linspace(-4.5, 3.0, 23); body = Trunk([(i/22, sway(z, 0), lift(z), z) for i, z in enumerate(zs)], [(0, .30, .22), (.08, .74, .50), (.3, 1.0, .62), (.6, 1.08, .66), (.8, .98, .70), (.93, .78, .60), (1, .55, .42)], lambda u, a: 1 - .22*np.abs(np.cos(np.pi*u*N_))**7 + .035*np.sin(a*3 + u*30), 420)
body.skin('body', SKIN, m=150)
for k in range(N_): f = (k + 1)/N_; body.plate(min(f + .008, 1), k/N_ - (.022 if k % 2 else .010), 1.22, MARKED if k % 3 == 1 else SHELL, lift=.05, flare=.13, dome=.13, thick=.10, ragged=.035, res=(26, 70))
for k in range(1, N_): u = (k + .45)/N_; p, nn = body.at(u, np.array([-.12, math.pi + .12]), -.05); [ball(p[i], .24, SKIN, (1, .8, 1.1), 20, 'joint') for i in (0, 1)]; p, nn = body.at(np.full(12, u) + rng.uniform(-.03, .03, 12), rng.uniform(-.3, 3.4, 12)); spikes(p, nn + [0, 0, -.7], rng.uniform(.25, .55, 12), .020)
for u, a, r in [(.30, 1.25, .40), (.345, 1.75, .32), (.62, 1.95, .34)]: p, nn = body.at(u, a, .10); rock(p, r, (1, .7, 1), rng.uniform(0, 3))
for s_ in (-1, 1):  # the last pair of legs trails behind like a fork
    x0 = sway(-4.6, 0); jaw([(x0 + s_*.22, .95, -4.25), (x0 + s_*.80, 1.65, -4.7), (x0 + s_*1.40, 1.45, -5.25), (x0 + s_*1.25, .60, -5.75)], (.20, .23, .16, .10, .02), LEG, [(.25, .22), (.40, .18), (.55, .14)], name='fork', ridge=.10)

# ---- The head: a flat hood over a raw mouth, eyes heaped at its sides, two whips of beads, and jaws as long as the head
H = np.array([0, float(lift(2.7)), 3.15]); head = Trunk([(0, 0, H[1] + .02, H[2] - .75), (.5, 0, H[1] + .06, H[2] + .05), (1, 0, H[1] - .18, H[2] + .85)], [(0, .70, .44), (.35, 1.12, .52), (.7, 1.0, .44), (1, .34, .20)], n=100)
head.skin('head', RAW, m=110); head.plate(.99, .02, 1.42, HEAD, lift=.05, flare=.10, dome=.10, thick=.10, ragged=.02, name='head', res=(40, 90)); eyes([(s_*x, H[1] + y, H[2] + z, r) for s_ in (-1, 1) for x, y, z, r in [(.92, .28, .30, .27), (1.10, .12, -.08, .20), (.66, .40, .52, .19), (.86, .44, -.02, .16), (1.04, -.10, .34, .15), (.52, .34, .74, .12)]])
mouth = H + [0, -.42, .62]; ball(mouth, .44, GULLET, (1.1, .75, .8), 30, 'mouth')
for i in range(8): a = 2*math.pi*i/8 + rng.normal(0, .12); l = rng.uniform(.25, .75); tube(mouth + np.array([[math.cos(a)*.46, math.sin(a)*.32, .12], [math.cos(a)*.42, math.sin(a)*.30, .36], [math.cos(a)*l*.4, math.sin(a)*l*.3, .46]]), [.070, .045, .008], THORN, 9, 'mouth')
for s_, side in ((1, 'R'), (-1, 'L')):
    jaw([H + [s_*.62, -.50, -.35], H + [s_*1.35, -.62, .30], H + [s_*1.45, -.76, 1.10], H + [s_*.85, -.92, 1.78], H + [s_*.08, -1.02, 1.95]], (.46, .52, .36, .20, .02), HORN, [(.40, .42), (.55, .30), (.67, .20)], name='jaw' + side); ball(H + [s_*.66, -.50, -.30], .52, SKIN, seg=24, name='jaw' + side)
    k = np.linspace(0, 1, 150); whip = curve([H + [s_*.34, .30, .62], H + [s_*.85, 1.45, 1.25], H + [s_*1.75, 1.95, 1.75], H + [s_*2.75, 1.25, 2.55]], 150); tube(whip, (.105 - .065*k)*(1 + .34*np.sin(k*2*np.pi*17)), HEAD, 14, 'feel' + side); i = rng.integers(20, 150, 60); spikes(whip[i], rng.normal(size=(60, 3)), .22, .012, name='feel' + side)
    for x, y, r in ((.30, -.68, .10), (.52, -.60, .085)): tube(H + np.array([[s_*x, y + .1, .55], [s_*(x + .18), y - .20, 1.0], [s_*x*.6, y - .42, 1.18]]), [r, r*.8, .015], HEAD, 10, 'mouth')
    string(H + [s_*.12, -1.02, 1.92], H + [s_*.14, -2.05, 1.94], 0, .045, .13, 'jaw' + side); string(H + [s_*.85, -1.10, 1.70], H + [s_*.87, -1.70, 1.70], 0, .034, .09, 'jaw' + side)
string(H + [-.75, -1.00, 1.72], H + [.70, -1.00, 1.55], .30, .026, name='mouth'); string(H + [.18, -.66, .92], H + [.20, -1.9, .95], 0, .045, .12, 'mouth')
for k in (5, 7, 8, 10): p, nn = body.at(np.full(2, (k + .02)/N_), [-.05, -.75], .16); string(p[0], p[1], .05, .030, .06); p, nn = body.at(np.full(2, k/N_), [math.pi + .05, math.pi + .8], .16); string(p[0], p[1], .05, .030, .06)
legs(LEG, hairs=10, hair=.45, thorns=4, thigh=((0, .9), (.12, 1.05), (.4, 1.35), (.8, .85), (1, .72)), shin=((0, .75), (.3, .66), (.7, .42), (1, .30)), foot=.26)

def bend(name, now, kind, p, q):
    front = smooth(q[:, 2], .3, 3.0)
    if now['moving']:
        k = now['phase']*2*math.pi
        if kind != 'hip': p[:, 0] += sway(q[:, 2], now['phase']) - sway(q[:, 2], 0)
        p[:, 1] += .06*np.sin(q[:, 2]*2.2 + k)*(1 - front) + .14*math.sin(k)*front; p[:, 0] += .16*math.sin(k + 1)*front
        if kind[:4] == 'feel': far = smooth(np.linalg.norm(q - H, axis=1), .7, 3.6); p[:, 1] += .5*far*math.sin(k*2 + (0 if kind[4] == 'R' else 1.6)); p[:, 0] += .3*far*math.cos(k*2)
    if kind[:3] == 'jaw': s_ = 1 if kind[3] == 'R' else -1; p = swing(p, p.mean(0)*0 + H + [s_*.62, -.50, -.35], (0, 1, 0), s_*(now['gape'] - .3)*.62)
    if name in ('gulp', 'spit'): gulp = name == 'gulp'; p[:, 2] += front*(-.55 if gulp else .85); p[:, 1] += front*(.45 if gulp else -.35)
    return p
finish(bend, height=5.8, heap=(2.1, 1.6), far=1.36, aside=.1)

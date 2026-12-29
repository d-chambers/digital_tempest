# The Cirrus: mares' tails. Long white filaments combed back from a short mast, their ends curling up.
from imperion import *
body = group('body', beast); fall = vanes()
def filament(s, i, mat):  # the i-th of the wing on side s: a thin blade that sweeps back and curls up at its end
    long = [3.65, 3.45, 3.05, 2.7, 2.2, 1.7][i]; t = np.linspace(0, 1, 26); x = .30 + long*np.sin(t*1.25)/math.sin(1.25); z = .95 - .36*i - (.25 + .10*i)*t - (2.05 + .16*i)*t**2.1; y = 4.52 + .16*x + .05*i*t + (1.0 - .08*i)*np.clip(t - .62, 0, 1)**2*4.2; w = (.225 - .012*i)*(1 - .86*t**1.6)*np.clip(.5 + t*6, 0, 1); d = np.gradient(np.stack([x, z], -1), axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; h = .055*(1 - .7*t)
    sec = ((1, .25), (.5, 1), (-.5, 1), (-1, .25), (-1, -.25), (-.5, -1), (.5, -1), (1, -.25)); skin([[(s*(x[k] - d[k, 1]*w[k]*a), y[k] + h[k]*b, z[k] + d[k, 0]*w[k]*a) for a, b in sec] for k in range(26)], mat, .012, 'filament'); return np.stack([s*x, y, z], -1)
with at(parent=body):
    for s in (1, -1):
        lines = [filament(s, i, OWN if i in (0, 3) else WHITE) for i in range(6)]
        for k in (5, 9, 13, 17): p = np.array([l[min(25, round(k*(1 + .10*i)))] for i, l in enumerate(lines[:6 if k < 13 else 4])]) - [0, .07, 0]; tube(p, .026, GOLD, 6)
        [wire(l[-1], l[-1] + [s*.08, .08, -.35 - .08*i], .012) for i, l in enumerate(lines[:4])]
        head((s*1.25, 4.22, .45), .72); box((s*1.25, 4.42, .30), (.07, .16, .26), GRAPHITE, .02)
        with at(move(s*.42, 4.58, .02), turn('Z', s*.16)): box((0, 0, 0), (.34, .11, 1.12), WHITE, .06)
        for i in range(3): empty((s*(1.70 + .50*i), 4.74 + .09*i, -.35 - .42*i), .15, .52 - .05*i, .35 + .22*i)
    # the short mast, with a face at the front of it and a long lid of black glass on top
    blade((0, 4.62, .05), .75, .42, .66, WHITE); blade((0, 4.6, .10), 1.5, .28, .68, GRAPHITE, cut=.3); plate(cloud([(0, 0, .46), (0, .75, .36), (0, -.75, .40)], 60), 4.55, 4.82, WHITE, .05, .10)
    with lying(0, 4.83, .92): coffin(.24, 1.75, 0, 2)
    with at(move(0, 2.28, .66), turn('X', -.02)): coffin(.30, 2.20, 1, 0, 1.5)
    with at(move(0, 4.15, .60)): halo(.74, .05)
    for y, k in ((2.18, .93), (1.78, .76)): plate(OCTAGON*[.44*k, .69*k], y, y + .05, GOLD, .01)
    for s in (1, -1):
        with at(move(s*.425, 3.35, -.04), turn('Y', s*math.pi/2)): names(1, 12, .54, 1.15, seed=8 + s)
    spire((0, 4.80, -.88), .07, 1.55); cups((0, 5.05, .02), .13, .34)
finish(body, fall, height=6.4, up=5.5)

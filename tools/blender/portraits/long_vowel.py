# Long Vowel, a cry in the rock: a throat, all the way down.
from growths import *
den(-4.6, seed=10, embers=7); scales(1.72, 11, 2, -1.1); C = np.array([0, .10, 0]); k, v = np.linspace(0, 1, 220)[:, None], np.linspace(0, TAU, 260, endpoint=False)[None]
prof = spline([(0, 1.80, -.35), (.10, 1.92, .18), (.18, 1.74, .56), (.27, 1.42, .52), (.42, 1.10, -.05), (.60, .84, -1.0), (.80, .60, -2.3), (1, .42, -4.0)], k[:, 0]); R, z = prof[:, :1], prof[:, 1:]; edge = np.exp(-((k - .15)/.09)**2); ribs = np.abs(np.sin(k*TAU*4.2))**.7*ease(k, .28, .40)
r = R*(1 + .075*edge*np.sin(v*17) + .035*edge*np.sin(v*7 + 1)) - .085*ribs + .020*np.sin(v*9 + k*8)*(1 - edge); zz = z + .13*edge*np.cos(v*17 + .6)
call = lambda p, q, t: np.stack([C[0] + (p[:, 0] - C[0])*(1 + .055*wave(t, 2, -q[:, 2]*.22)), C[1] + (p[:, 1] - C[1])*(1 + .055*wave(t, 2, -q[:, 2]*.22)), p[:, 2] + .035*np.sin(np.arctan2(q[:, 1], q[:, 0])*6)*wave(t, 7, 0)*ease(q[:, 2], 0, .6)], -1)  # the cry comes up it in waves
with moving(call), at(move(*C)):
    throat = mesh('throat', np.stack([r*np.cos(v), r*np.sin(v)*1.10, zz*np.ones_like(r)], -1).reshape(-1, 3), [f[::-1] for f in grid(220, 260, True)], film('throat', (.70, .38, .27), (.56, .17, .11), (.17, .008, .018), .38, .95, (1, .28, .08)))
    for row, (at_, n, long) in enumerate(((.30, 26, .40), (.39, 23, .44), (.50, 20, .40), (.62, 17, .34), (.74, 14, .28))):
        w, h = (float(np.interp(at_, k[:, 0], prof[:, i])) for i in (0, 1))
        for i in range(n): a = TAU*(i + .5*(row % 2))/n + dice.normal(0, .04); d = np.array([math.cos(a), math.sin(a)*1.10, 0]); q = np.linspace(0, 1, 10)[:, None]; tube(d*(w - .02 - long*dice.uniform(.7, 1.15)*q) + [0, 0, 1]*(h + .20*np.sin(q*2.3)), .060*(1 - q[:, 0])**.7 + .004, FANG, 10, 'tooth')
    for s, L in ((-1, 1.0), (1, .86), (0, .62)):  # what trembles at the back of it
        with moving(lambda p, q, t, s=s: p + np.array([.07*wave(t, 11, .1*s), .02*wave(t, 9), 0])*np.clip((C[1] + .9 - q[:, 1])/1.1, 0, 1)[:, None]): u = np.linspace(0, 1, 40); tube(curve([(s*.22, .85, -1.25), (s*.20, .50, -1.0), (s*.17, .85 - L, -.92)], 40), .085 + .10*np.exp(-((u - .86)/.13)**2) - .08*(u > .985), RAW, 22, 'uvula')
for i in range(12): a = TAU*(i + .5)/12; p = C + [1.93*math.cos(a), 2.12*math.sin(a), .30]; eye(p, .085 + .05*(i*7 % 5)/5, (math.cos(a)*.5, math.sin(a)*.5, 1), BROW, .95, GLARE if i % 3 == 0 else EYE)
ball(C + [0, 0, -3.3], .8, HOLLOW, (1, 1, .3), 30, 'throat'); glow(C + [0, 0, -2.3], 30, (1, .34, .09), .3, .5, 2); glow(C + [0, -.5, -.9], 3, (1, .36, .10), .2, .4, 2, -.2); lamp('AREA', (0, 0, -1.6), (0, 0, 4), 50, (1, .28, .08), 4.5)
beads(*pick(throat, 80, lambda p, n: (n[:, 2] > .2) & (p[:, 2] > -.4)), dice.uniform(.015, .05, 80)); [string(C + a, C + b, .14, .020) for a, b in (((-.95, .55, .25), (.55, -.85, .30)), ((-.75, -.72, .3), (.10, -1.02, .30)), ((.2, 1.05, .3), (1.0, .35, .28)))]
drool(C + [-.42, -1.72, .55], .55, .024, .08); drool(C + [.50, -1.68, .55], .35, .018, .055); drool(C + [.10, 1.05, .10], 1.1, .020, .065); sitting(breath=.006)

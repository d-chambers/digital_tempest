# Hush, a child hiding under a cot: it holds its breath and its mouth shut while boots go by overhead.
from growths import *
den(-3.2, seed=5, embers=2)
with still():
    for i in range(4): box((.03*(-1)**i, 1.12 + .13*i, 1.05 - .62*i), (3.2, .075, .25), BOARD, .02); rivets([(x, 1.12 + .13*i, 1.31 - .62*i) for x in (-1.95, 1.9)], (0, 0, 1), WRECK, .05)
    for s, z, at_ in ((-1, .62, .12), (1, .20, .52)):
        lift = lambda p, q, t, at_=at_, s=s: swing(p, np.array([s*.62, 1.3, .9]), (1, 0, 0), .20*once(t, at_, .10, .06)) + np.array([0, .22*once(t, at_ + .05, .12, .07), 0])
        with moving(lift), at(move(s*.66 + .08, 1.81 + .02*(1 - s), z), turn('Y', -math.pi/2 + s*.22), grow(1.28)): shoe(BLACKBOOT, 1.35, .026, 6, False)
def face(p):
    a = np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1); d = smin(ell(p, (0, -.55, -.20), (1.10, 1.22, .98)), ell(a, (.60, -1.18, .28), (.52, .46, .46)), .30); d = smin(d, ell(a, (.46, -.05, .50), (.36, .26, .24)), .20); d = smax(d, -ell(a, (.46, -.26, .80), (.31, .28, .34)), .10)
    x = np.abs(p[..., 0] + .03*np.sin(p[..., 1]*7)); d = smin(d, caps(np.stack([x, a[..., 1], a[..., 2]], -1), (.10, -.82, .72), (.10, -1.55, .60), .12), .10); return smax(d, -np.maximum(x - .014, np.maximum(-1.52 - p[..., 1], p[..., 1] + .84)), .05) + .030*lumps(p, 2.8, 2) + .010*lumps(p, 9)
puff = lambda p, q, t: p + np.stack([np.sign(q[:, 0]), 0*q[:, 0], .6 + 0*q[:, 0]], -1)*(.07*once(t, .10, .62, .12)*np.exp(-((np.abs(q[:, 0]) - .62)**2 + (q[:, 1] + 1.18)**2)/.18))[:, None]  # it takes a breath and keeps it
with moving(puff):
    head = carve(face, (-1.4, -2.0, -1.4), (1.4, .9, 1.2), .028, PALE, 'head')
    for i in range(6): y = -.90 - .115*i; x = -.03*math.sin(y*7); q = np.linspace(0, 1, 12); tube(np.stack([x - .21 + .42*q, y - .03 + .06*q*(-1)**i, .78 - .04*i*.5 + .10*np.sin(q*math.pi)], -1), .024*(1.05 - q*.75), BONE, 10, 'pin')
    for x, y, r in ((-.46, -.26, .29), (.46, -.26, .29)): eye((x, y, .60), r, (x*.25, .42, 1), BROW, 1.0, GLARE, blinks=(.02, .93))
    for x, y, r in ((-.20, .22, .10), (.22, .24, .12), (-.02, .42, .08), (-.84, .10, .10), (.86, .08, .09), (.02, .06, .06)): p, n = front(head, x, y); eye(p, r, n + [0, .5, .4], BROW, .95)
    bristles(head, 300, .18, .006, lambda p, n: (n[:, 2] > 0) & (p[:, 1] < 1)); beads(*pick(head, 50, lambda p, n: n[:, 2] > .3), dice.uniform(.015, .045, 50))
for s in (1, -1):
    for i in range(4): y = -1.02 - .22*i; leg((s*1.9, y - .5, -.1), (s*(1.42 - .04*i), y + .42 - .1*i, 1.05), (s*(.27 + .03*(i % 2)), y + .04, .92), .095, .11)
walk(hairs=16); scales(1.55, 6, 1, -.9, size=.7)
back = carve(lambda p: ell(p, (0, -3.0, -.4), (2.3, .95, 1.1)) + .06*lumps(p, 2.2, 3), (-2.5, -3.6, -1.7), (2.5, -1.8, .9), .045, SORE, 'body'); bristles(back, 160, .3, .008, lambda p, n: n[:, 1] > 0)
drool((-.02, -1.60, .74), .40, .020, .06); lamp('AREA', (.4, 5.5, -.2), (0, -1, .2), 420, (1, .80, .52), .7); sitting(breath=.004, breaths=1, strength=.85, behind=60, spores=34)

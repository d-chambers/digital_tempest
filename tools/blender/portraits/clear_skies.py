# Clear Skies promised four hundred picnickers a clear afternoon. She has their names by heart, and the sky where her eyes should be.
from masks import *
T = 2*math.pi; E = Echo(seed=45, pieces=7, man=.10, age=.48, calm=.20, mat=porcelain('sunned', (.56, .56, .54), .45, .25)); eye = lambda s: (lambda p: np.where(p[:, 2] > -.4, np.maximum(np.hypot((p[:, 0] - s*.335)/.215, (p[:, 1] - .085)/.185) - 1, np.hypot((p[:, 0] - s*.335)/.215, (p[:, 1] + .085)/.185) - 1)*.185, 1.0)); E.open(eye(1), eye(-1)); E.build(); m, dim = shining('sky', (.36, .74, 1.0), 5)
E.inside(soul('day', 5, .55, (.40, .80, 1.0)), bare=[((.33, 0, 0), .38), ((-.33, 0, 0), .38)]); INKED = plain('names', (.17, .12, .075), .6)
for x, y, w, h, c, k, seed in ((-.02, .56, 1.0, .56, 5, 12, 4), (-.44, -.42, .34, .44, 2, 10, 5), (.44, -.42, .34, .44, 2, 10, 6)): E.write(x, y, w, h, c, k, INKED, seed)
with at(parent=E.head):
    for s in (1, -1): ball((s*.33, 0, -.30), .30, m, (1.05, .8, .5), 32)
    for s in (1, -1):  # gold round the eyes
        x = np.concatenate([np.linspace(-.190, .190, 40), np.linspace(.190, -.190, 40)]); y = np.concatenate([-.085 + .185*np.sqrt(np.clip(1 - (np.linspace(-.190, .190, 40)/.215)**2, 0, 1)), .085 - .185*np.sqrt(np.clip(1 - (np.linspace(.190, -.190, 40)/.215)**2, 0, 1))]); p = np.array([E.ray(s*.335 + a*1.05, b*1.08, .004)[0] for a, b in zip(x, y)]); tube(np.concatenate([p, p[:1]]), .012, GOLD, 8)
sun = group('sun', beast)
with at(parent=sun):
    for w, z in ((1.0, 0), (.875, -.05)): rim(tilted(1.48*w, 1.48*w, n=128), tilted(1.48*w - .075*w*w, 1.48*w - .075*w*w, n=128), .07, GOLD, .012)
    rim(tilted(1.62, 1.62, n=128), tilted(1.597, 1.597, n=128), .05, GOLD, 0)
    for k in range(24): a = k*T/24; long = (.62, .34)[k % 2]; d = np.array([math.sin(a), math.cos(a), 0]); q = at(move(*(d*1.50)), turn('Z', -a)); q.__enter__(); slab([(-.055, 0), (.055, 0), (0, long)], .03, GOLD if k % 2 else WHITE, .004) if k % 2 else glazed(slab([(-.062, 0), (.062, 0), (0, long)], .04, WHITE, .008)); q.__exit__(None, None, None); ball(d*1.37 + [0, 0, .05], .026, COLD, seg=10)
E.stand('rings').bust(seed=25, pieces=8); lights = [glimmer((s*.33, .0, .42), 1.6, (.55, .85, 1.0), .1, E.head) for s in (1, -1)]
def more(t):  # a cloud goes over
    sun.matrix_local = to_blender(move(0, .12, -1.35) @ turn('X', -.05) @ turn('Z', -T/12*t)); k = 1 - .80*once(t, .40, .16, .10); dim(k); [setattr(l.data, 'energy', 1.6*k) for l in lights]
more(0); E.pose(-.14, -.09, .0); echo(E, aim=(0, -.10, -.3), dist=15.9, far='isobars', colour=(.10, .15, .18), key=(3.3, 3.2, 3.0), more=more, seed=25)

# Light Airs, voice of a race announcer: eight pennants went out, seven are back on the rail, and the blue one is overdue.
from masks import *
E = Echo(seed=41, pieces=8, wide=('right',), man=.15, age=.47, calm=.35).build().stand('rings').bust(seed=22); E.inside(); E.pose(-.24, .02, .07); T = 2*math.pi
CLOTHS = [cloth(f'flag{k}', c, 0, worn=.7) for k, c in enumerate(((.52, .05, .03), (.60, .55, .44), (.60, .33, .04), (.10, .26, .16), (.60, .55, .44), (.42, .10, .05), (.56, .44, .16)))]; DARK = cloth('sign', (.030, .035, .045), 0, worn=.7); flags = []; r = np.random.default_rng(3)
def flag(rail, at_, size, k):  # a pennant tied to the rail by two corners, with a mark of its own sewn on
    i = int(at_*(len(rail) - 1)); a = rail[i]; along = rail[min(len(rail) - 1, i + 1)] - rail[i]; along = along/np.linalg.norm(along); ph = r.uniform(0, 6)
    def shape(u, v, t, x0=0, x1=1, y0=0, y1=1, off=0.0):
        u, v = x0 + (x1 - x0)*u, y0 + (y1 - y0)*v; w = (1 - .82*v)*(u - .5)*size*.95; blow = v**1.3; z = blow*size*(.16*np.sin(T*2*t + ph + v*4 + u*2) + .06*np.sin(T*5*t + ph*2 + v*9 + u*5) + .20) + off + .02*np.sin(u*9)
        return a + along*w[..., None] + np.stack([.12*size*blow*np.sin(T*t + ph), -v*size*1.15, z], -1)
    flags.append(cloth_piece(shape, CLOTHS[k], beast, (18, 22))); band = ((0, 1, .30, .46), (.40, .60, 0, .8), (0, 1, .12, .22), (.2, .8, .25, .55), (0, 1, .50, .62), (.44, .56, .1, .7), (0, .5, 0, .5))[k]
    for off in (.012, -.012): flags.append(cloth_piece(lambda u, v, t, off=off: shape(u, v, t, *band, off), DARK, beast, (12, 12)))
    for s in (-1, 1): q = a + along*s*size*.44; lathe(q + [0, .02, .0], (0, -1, 0), [(-.05, .012), (-.05, .035), (.05, .035), (.07, .012)], GOLD, 12, .004)
back = curve([(-3.0, 1.75, -1.6), (-1.2, 1.12, -1.75), (.6, 1.10, -1.75), (3.0, 1.95, -1.5)], 200); front = curve([(-3.0, -1.02, 1.0), (-1.3, -1.60, 1.25), (.6, -1.72, 1.35), (3.2, -.75, 1.1)], 200)
with at(parent=beast):
    for p in (back, front): rope(p, .022, BRAID)
for k, (rail, q, size) in enumerate(((back, .13, .80), (back, .335, .74), (back, .73, .76), (back, .91, .84), (front, .16, .70), (front, .335, .66), (front, .80, .74))): flag(rail, q, size, k)
with at(parent=beast):  # two clips with nothing on them
    for q in (.52, .60): c = front[int(q*199)]; lathe(c + [0, .02, 0], (0, -1, 0), [(-.05, .012), (-.05, .035), (.05, .035), (.07, .012)], GOLD, 12, .004); tube(np.stack([c[0] + .028*np.sin(np.linspace(0, T, 20)), c[1] - .11 + .045*np.cos(np.linspace(0, T, 20)), 0*np.linspace(0, T, 20) + c[2]], -1), .007, GOLD, 6)
echo(E, far='pipes', opens=(.42, .24), looks=(.06, -.14), more=lambda t: [f(t) for f in flags], seed=21)

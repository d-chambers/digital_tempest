# The Nimbus: a thundercloud of black ware bent into a ring, with rays round it like a monstrance and a face before the light in the middle.
from imperion import *
body = group('body', beast); R = 2.80; pick = np.random.default_rng(11)
def round_(r, a, z=0.0): return (r*math.cos(a), r*math.sin(a), z)
def saddle(a, half, r, mat):  # a glazed plate bent over the ring
    p = np.linspace(-2.1, 2.1, 17); sec = [(r*math.cos(q), r*math.sin(q)*1.08) for q in p] + [((r - .10)*math.cos(q), (r - .10)*math.sin(q)*1.08) for q in p[::-1]]; return skin([[((R + u)*math.cos(b), (R + u)*math.sin(b), v) for u, v in sec] for b in np.linspace(a - half, a + half, 9)], mat, .03, 'saddle')
with at(parent=body), at(move(0, 4.3, 0), turn('X', -.72)):
    def billows():
        for i in range(64):
            a = i*2*np.pi/64*3 + pick.uniform(-.10, .10); q = pick.uniform(-1.1, 4.2); size = pick.uniform(.40, .70)
            if abs(a % (math.pi/2) - math.pi/4) > .27: ball(round_(R + .46*math.cos(q) + .08, a, .46*math.sin(q)), size, STORM, seg=20)
        tube([round_(R, a) for a in np.linspace(0, 2*np.pi, 73)], .66, STORM, 16)
    fuse('cloud', billows, STORM, .05, 5)
    for k in range(4): a = math.pi/4 + k*math.pi/2; saddle(a, .19, 1.0, OWN); [saddle(a + s*.215, .025, 1.02, GOLD) for s in (1, -1)]; q = at(move(*round_(R + .12, a, 1.085)), turn('Z', a - math.pi/2)); q.__enter__(); mark(.30, depth=.04); q.__exit__(None, None, None)
    # the rays
    for i in range(24):
        a = (i + .5)*2*np.pi/24; long = 1.0 if i % 3 == 1 else .62; lathe(round_(R + .72, a), round_(1, a), [(0, .13), (.12, .13), (.14, .075), (long*.45, .06), (long*.47, .10), (long*.55, .10), (long*.57, .05), (long, .008)], PALE if i % 3 == 1 else GOLD, 8, 0)
    # the collar inside it, white and gold, with a ring of cells that look at the middle
    for z in (.52, -.72): q = at(move(0, 0, z)); q.__enter__(); rim(ring(2.36, 72), ring(1.98, 72), .20, WHITE, .03); rim(ring(1.98, 72), ring(1.90, 72), .26, GOLD, .01); q.__exit__(None, None, None)
    rim(ring(2.22, 72), ring(2.10, 72), .56, GRAPHITE, 0)
    for i in range(40):
        a = i*2*np.pi/40
        with at(move(*round_(2.17, a, .725)), turn('Z', a - math.pi/2)): slab(pill(.050, .24) - [0, .12], .012, (LIGHT, BLACK, DIM, BLACK, DIM, BLACK, BLACK)[(i*5) % 7], 0)
    # claws that hold the light without touching it, and the bars it is kept behind
    for k in range(4): a = k*math.pi/2; lathe(round_(2.0, a), round_(-1, a), [(0, .22), (.10, .22), (.12, .15), (.62, .07), (.86, .008)], WHITE, 8, .02); lathe(round_(1.92, a), round_(-1, a), [(0, .25), (.07, .25)], GOLD, 16, .01)
    ball((0, 0, 0), .84, LIGHT, seg=40)
    for k in range(6): q = at(turn('Z', k*math.pi/6), turn('Y', math.pi/2), move(0, 0, -.035)); q.__enter__(); rim(ring(.96, 40), ring(.88, 40), .07, GRAPHITE, 0); q.__exit__(None, None, None)
    with at(move(0, .02, .74)): halo(1.16, .06)
    with at(move(0, .02, .86), grow(1.45)): mask(STORM, broken=1, seed=5)
    [head((s*1.75, -1.72, 1.12), .95) for s in (1, -1)]; [box((s*1.75, -1.72, .72), (.20, .20, .22), GRAPHITE, .04) for s in (1, -1)]
with at(parent=body):  # rain under it, as dark as it is
    for i, a in enumerate(np.linspace(math.pi*1.02, math.pi*1.98, 23)):
        x, y, z = (move(0, 4.3, 0) @ turn('X', -.72) @ np.array([*round_(R + .15, a, .1 - .35*(i % 3)), 1]))[:3]; low = .55 + .75*pick.random() + .9*abs(math.cos(a))**2
        if y - .55 > low + .15: rod((x, y - .30, z), (x, low, z), .036, GREY if i % 2 else GRAPHITE, 8, bevel=0); ball((x, low, z), .055, GOLD, seg=8)
finish(body, height=8.8, up=.6, turned=-3)

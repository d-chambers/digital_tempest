# The Drover: an ore wagon that learned to fight. The skull of an ox in front, a yoke across its shoulders, its load still burning.
from caldian import *
walk = legs(knee='helmet'); top, guns, aim = turret()
def ox():  # facing +z, its brow at the origin
    ball((0, .05, -.10), .62, BONE, (1.12, .80, .85)); tube(curve([(0, .10, .10), (0, -.20, .85), (0, -.62, 1.55), (0, -.86, 1.95)]), curve([(.52, 0, 0), (.42, 0, 0), (.33, 0, 0), (.27, 0, 0)])[:, 0], BONE); ball((0, -.90, 1.98), .30, BONE, (1.25, .62, .80))
    for s in (1, -1): tube(curve([(s*.42, .16, .20), (s*.66, .10, .48), (s*.62, -.22, .74), (s*.40, -.28, .98)]), .115, BONE); tube(curve([(s*.20, .02, .72), (s*.19, -.34, 1.30), (s*.13, -.64, 1.78)]), .085, BONE); tube([(s*.45, .24, -.15), (s*.92, .30, -.10)], [.30, .24], BONE)
def horns():
    for s in (1, -1):
        line_ = curve([(s*.80, .30, -.10), (s*1.60, .30, .10), (s*2.20, .66, .80), (s*2.10, 1.30, 1.85)], 40); tube(line_, np.linspace(.30, .04, 40), IRON, 16)
        for k in (4, 13, 21): d = line_[k + 1] - line_[k]; lathe(line_[k], d, [(0, .32 - .0066*k), (.10, .32 - .0066*k)], BRASS, 20, .02)
with at(parent=top):
    # a broad wagon bed that falls away in front
    box((0, 0, 0), (1.35, .20, 1.65), IRON, .08); hull([(-2.60, .30), (-2.60, 1.75), (-2.20, 2.10), (.95, 2.10), (2.35, 1.45), (2.50, .75), (1.95, .05), (-2.0, .05)], 1.62, STEEL, .12); hull([(-2.3, .02), (-2.3, .75), (2.05, .75), (1.75, -.05)], 1.80, IRON, .06)
    rivets([(s*1.80, .55, z) for s in (1, -1) for z in np.arange(-2.0, 1.9, .42)], (1, 0, 0), BRASS, .055)
    for s in (1, -1):
        with at(move(s*1.62, .85, -1.55), turn('Y', s*math.pi/2)): window(.30, .92)
    # the ox
    hull([(1.2, 1.2), (1.0, 2.15), (1.75, 2.55), (2.45, 2.30), (2.45, 1.0)], .52, IRON, .10); [lathe((0, 1.55 + .22*k, 1.75 + .18*k), (0, .35, 1), [(0, .62 - .03*k), (.14, .62 - .03*k)], STEEL, 20) for k in range(3)]
    with at(move(0, 2.20, 2.55), turn('X', .10), grow(1.18)):
        fuse('ox', ox, BONE, .04, 4); horns(); [ball((s*.47, -.03, .56), .16, BORE, seg=14) for s in (1, -1)]; [ball((s*.50, -.02, .63), .085, EMBER, seg=10) for s in (1, -1)]; [ball((s*.13, -.82, 2.20), .075, BORE, (1, .8, 1), 10) for s in (1, -1)]
        with at(move(0, .27, .82), turn('X', -1.08)): tally(.21, .64, .10, BRASS)
        a = np.linspace(-2.6, 2.6, 24); tube(np.stack([.30*np.sin(a), -1.22 - .34*np.cos(a), np.full(24, 2.12)], -1), .055, BRASS, 10)
    # the yoke, chained to it
    box((0, 2.52, 1.02), (2.75, .20, .24), IRON, .07); [box((s*x, 2.52, 1.02), (.10, .26, .30), BRASS, .03) for s in (1, -1) for x in (.95, 1.75, 2.62)]
    for s in (1, -1): chain((s*1.75, 2.45, 1.25), (s*2.35, 2.95, 3.05), .40, .065); chain((s*.95, 2.4, 1.28), (s*.70, 2.35, 2.35), .16, .055)
    # the cab to one side, a gun beside it
    with at(move(.72, 2.05, -.35)):
        slab(arch(.74, 1.55), 1.10, STEEL, .06); rim(arch(.84, 1.72), arch(.70, 1.46), 1.22, PAINT, .05)
        with at(move(0, .14, 1.10)): window(.44, 1.05, 1)
    lathe((-.80, 2.05, .25), (0, 1, 0), [(0, .62), (.10, .66), (.24, .62), (.28, .40)], IRON, 28); box((-.80, 2.55, .15), (.36, .24, .50), STEEL, .06); [cannon((-.80 + x, 2.58, .62), .10, 1.7, 2) for x in (-.19, .19)]; skulls([put(-.80, 2.78, .10, .58, -.25, .05)], helmet=True)
    # the load: an open hopper of ore on fire, with whoever was sleeping in it
    with at(move(0, 2.02, -1.62)):
        o, i_ = np.array([(-1.28, -.95), (1.28, -.95), (1.28, .95), (-1.28, .95)]), np.array([(-1.10, -.78), (1.10, -.78), (1.10, .78), (-1.10, .78)])
        v = np.concatenate([np.c_[a[:, 0]*k, np.full(4, y), a[:, 1]*k] for a, k, y in ((o, .86, 0), (o, 1.12, 1.05), (i_, 1.12, 1.05), (i_, .92, .55))]); mesh('hopper', v, [[a + j, a + (j + 1) % 4, a + 4 + (j + 1) % 4, a + 4 + j] for a in (0, 4, 8) for j in range(4)] + [[0, 1, 2, 3], [12, 13, 14, 15]], PAINT, bevel=.04, solid=True)
        for s in (1, -1): rod((-1.44, 1.05, s*1.06), (1.44, 1.05, s*1.06), .085, IRON, 10); rod((s*1.44, 1.05, -1.06), (s*1.44, 1.05, 1.06), .085, IRON, 10); [box((s*1.40, .60, z), (.07, .50, .07), IRON, .02) for z in (-.85, 0, .85)]; [box((x, .60, s*1.02), (.07, .50, .07), IRON, .02) for x in (-.95, .95)]
        box((0, .62, 0), (1.12, .14, .82), EMBER, 0)
        for k in range(46):
            x, z = rng.uniform(-1.05, 1.05), rng.uniform(-.75, .75); r = rng.uniform(.17, .32)
            with at(move(x, .74 + .30*(1 - (x/1.2)**2)*(1 - (z/.95)**2) + rng.uniform(-.08, .06), z), turn('Y', rng.uniform(0, 6)), turn('X', rng.uniform(0, 6))): ball((0, 0, 0), r, IRON, (1, .8, .9), 6)
        skulls([put(-.45, .86, .32, .62, .3, -.25, .3), put(.55, .82, -.18, .56, -.7, -.3, -.3), put(-.05, .92, -.42, .52, 2.6, -.2, .2)])
    # painted shoulders with spikes along the edge
    for s in (1, -1):
        lathe((s*1.6, 1.25, 0), (s, 0, 0), [(0, .72), (.95, .72)], IRON, 32)
        with at(move(s*2.42, 2.12, -.30), turn('Z', -s*.26)):
            box((0, 0, 0), (.98, .15, 1.42), PAINT, .07); box((s*.92, -.18, 0), (.13, .36, 1.50), STEEL, .05); rivets([(x, .15, z) for x in (-.8, .72) for z in np.linspace(-1.2, 1.2, 5)], (0, 1, 0), IRON, .065); [spike((s*1.02, -.05, z), (s, .35, 0), .62, .10) for z in (-1.15, -.40, .35, 1.10)]
            with at(move(-s*.02, .15, .88), turn('Y', s*math.pi/2), turn('X', -math.pi/2), move(.88, -.62, 0)): tally(.44, 1.30, .09, BRASS)
    # chimneys, goads with heads on them, and lamps
    for s in (1, -1): chimney((s*.95, 1.7, -2.95), .29, 3.0)
    box((0, 1.25, -2.75), (1.2, .70, .35), IRON, .08)
    with at(move(0, .72, -3.08), turn('Y', math.pi)):  # the fire door
        slab(arch(.50, 1.12), .06, EMBER, 0); rim(arch(.66, 1.36) - [0, .08], arch(.49, 1.10), .22, STEEL, .03); [box((x, .46, .12), (.045, .50, .045), IRON, .01) for x in (-.30, -.10, .10, .30)]
    for x, z, h, a in ((1.62, -2.65, 4.9, .10), (1.30, -2.80, 4.2, .02), (-1.60, -2.70, 4.5, -.08)): tipped = np.array([x + a*2, h + .6, z - .35]); rod((x, 1.0, z), tipped, .06, STEEL, 8); spike(tipped - [0, .05, 0], (a*.4, 1, -.07), .85, .085, STEEL); skulls([put(*(tipped - [0, .55, -.02]), .60, rng.uniform(-.5, .5), .1, rng.uniform(-.1, .1))], tag=True)
    votive((1.62, 2.60, .55), .42); votive((-1.55, 2.40, .85), .40); hung((-1.1, .1, 1.75), .45, .50); hung((1.15, .1, 1.70), .30, .46)
    # the cutting projector
    with at(move(2.90, .62, -1.25)): slab(arch(.66, 1.45), 2.4, STEEL, .06)
    for z in (-1.15, .80):
        with at(move(2.90, .58, z)): rim(arch(.73, 1.58), arch(.64, 1.42), .18, IRON, .02)
    box((2.90, 2.10, -.10), (.20, .08, .85), BRASS, .03); lens((2.90, 1.25, 1.15), .58, 2.0)
with at(parent=guns):
    # the great gun and its drum
    with at(move(-2.95, .50, -1.45)): slab(arch(.70, 1.50), 2.75, STEEL, .06)
    for z in (-1.35, -.20, 1.05):
        with at(move(-2.95, .46, z)): rim(arch(.78, 1.64), arch(.68, 1.46), .18, IRON, .02)
    lathe((-3.62, .95, -1.35), (1, 0, 0), [(0, .70), (.08, .82), (.42, .82), (.50, .70)], BRASS, 32); cannon((-2.95, 1.30, 1.35), .30, 4.55, 4); [cannon((-2.95 + x, .72, 1.30), .135, 3.1, 2) for x in (-.36, .36)]
show(dict(legs=walk, turret=aim), height=12.9)

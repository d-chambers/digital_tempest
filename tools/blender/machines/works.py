# The Furnace works: a great iron bottle with a fire in it that must not go out, and a belt that feeds it whoever is left.
from caldian import *
yard = group('works', beast); K = np.array([-.75, 0, -.55])  # the middle of the furnace
with at(parent=yard):
    # the ground it stands on, with steps to the fire
    box((0, .22, 0), (4.55, .24, 4.05), IRON, .08); box((-.3, .58, -.15), (4.0, .16, 3.55), STEEL, .06); [box((K[0], .52 - .18*k, 3.55 + .34*k), (1.75, .10, .30), IRON, .03) for k in range(2)]
    # the furnace: a swollen body of riveted rings, painted shoulders, a neck and a red mouth
    lathe(K, (0, 1, 0), [(.70, 3.02), (1.05, 3.02), (1.10, 2.90), (3.05, 2.95), (3.60, 2.86)], STEEL, 48, .04); lathe(K, (0, 1, 0), [(3.60, 2.84), (4.40, 2.62), (5.30, 2.05), (6.10, 1.45), (6.70, 1.12)], IRON, 48, .02)
    lathe(K, (0, 1, 0), [(6.60, 1.10), (6.70, 1.26), (6.95, 1.26), (7.05, 1.02), (9.10, .82), (9.12, .98), (9.40, .98), (9.42, .84), (10.10, .80), (10.15, 1.0), (10.60, 1.12), (10.75, 1.04), (10.75, .74), (10.2, .70)], STEEL, 40, .03); lathe(K + [0, 10.35, 0], (0, 1, 0), [(0, .72), (.03, .72)], EMBER, 32, 0)
    for y, r in ((7.30, 1.0), (8.85, .85)): rivets([(K[0] + r*math.cos(a), y, K[2] + r*math.sin(a)) for a in np.arange(16)*math.pi/8], (0, 1, 0), IRON, .075)
    for a in (0, 2.1, 4.2):  # the sign on its neck
        with at(move(*K), turn('Y', a), move(0, 7.50, .96), turn('X', -.10)): tally(.40, 1.15, .10, BRASS)
    for y, r in ((1.75, 2.93), (2.75, 2.95), (3.62, 2.88)): lathe(K, (0, 1, 0), [(y, r), (y + .02, r + .10), (y + .24, r + .10), (y + .26, r)], IRON, 48, .02); rivets([(K[0] + (r + .10)*math.cos(a), y + .13, K[2] + (r + .10)*math.sin(a)) for a in np.arange(40)*math.pi/20], (0, 1, 0), BRASS, .065)
    side = np.array([(3.02, 3.70), (2.66, 4.45), (2.10, 5.32), (1.52, 6.08), (1.28, 6.55)])
    for i in range(8):  # ribs like a vault turned inside out, and the plates between them
        with at(move(*K), turn('Y', i*math.pi/4 + math.pi/8)):
            box((0, 2.05, 3.10), (.24, 1.45, .32), STEEL, .05, .9); pinnacle((0, 3.45, 3.18), .20, 1.75); tube([(0, y, r + .06) for r, y in side], .13, STEEL, 10)
        with at(move(*K), turn('Y', i*math.pi/4)):
            v = np.array([[x*.30*r, y, r + .10] for r, y in side for x in (-1, 1)])  # its outer face, and an inner one a little behind
            mesh('plate', np.concatenate([v, v - [0, .08, .12]]), [[2*k, 2*k + 1, 2*k + 3, 2*k + 2] for k in range(4)] + [[10 + 2*k + 2, 10 + 2*k + 3, 10 + 2*k + 1, 10 + 2*k] for k in range(4)] + [[2*k, 2*k + 2, 12 + 2*k, 10 + 2*k] for k in range(4)] + [[2*k + 3, 2*k + 1, 11 + 2*k, 13 + 2*k] for k in range(4)] + [[1, 0, 10, 11], [8, 9, 19, 18]], PAINT if i % 2 == 0 else IRON, bevel=.03, solid=True)
            if i % 2 == 0:
                with at(move(0, 4.10, 2.93), turn('X', -.56)): tally(.46, 1.30, .11, BRASS)
            if i in (2, 4, 6):
                with at(move(0, 1.10, 2.86)): window(.42, 1.75, 1)
    # the mouth it is fed and watched by, with the dead set in its arch
    with at(move(K[0], .62, 2.35)):
        slab(np.array([(-1.95, 0), (1.95, 0), (1.95, 2.6), (0, 4.85), (-1.95, 2.6)]), .50, STEEL, .06); [rod((s*2.02, 2.58, .40), (0, 4.95, .40), .11, BRASS, 10) for s in (1, -1)]
        slab(arch(1.18, 2.75), .56, EMBER, 0); slab(arch(.80, 1.75), .58, GLASS, 0); rim(arch(1.70, 3.62), arch(1.36, 3.06), .74, IRON, .05); rim(arch(1.38, 3.10), arch(1.18, 2.74), .92, STEEL, .05)
        edge = arch(1.54, 3.34, 40)[2:]; skulls([put(edge[k][0], edge[k][1] - .27, .66, .56, 0, .05, -.9*edge[k][0]/1.54*(edge[k][1] > 1.2)) for k in (0, 6, 12, 18, 24, 30, 37, 42, 48, 54, 60, 66, 72, 77)], eyes=False)
        for x in np.linspace(-.92, .92, 6): box((x, 1.10 - .25*abs(x), .84), (.055, 1.10 - .25*abs(x), .055), IRON, .015); spike((x, 2.15 - .5*abs(x), .84), (0, 1, 0), .40, .06)
        for y in (.45, 1.30): box((0, y, .84), (1.10, .055, .05), IRON, .015)
        skulls([put(0, 3.42, .52, 1.30, 0, .10)], CARVED, helmet=True, eyes=True)
    for s in (1, -1):  # the keepers of the door, on their posts
        box((K[0] + s*2.35, 1.30, 3.30), (.62, .75, .62), STEEL, .06); box((K[0] + s*2.35, 2.10, 3.30), (.74, .10, .74), IRON, .04)
        with at(move(K[0] + s*2.35, .85, 3.92)): tally(.30, .90, .08, BRASS)
    perch = [(move(K[0] + s*2.35, 2.18, 2.95), turn('Y', s*.35), grow(.95)) for s in (1, -1)] + [(move(-4.0, 3.62, -2.9), turn('Y', -2.4), grow(.95))]; copies(gargoyle(), [np.linalg.multi_dot(p) for p in perch])
    for p in perch:
        with at(*p): gun_mouth()
    # smaller chimneys behind, and the pump house under them
    box((-3.35, 2.0, -2.55), (.95, 1.45, 1.10), STEEL, .08); box((-3.35, 3.52, -2.55), (1.08, .11, 1.22), IRON, .04); [chimney((x, 3.3, z), r, h) for x, z, r, h in ((-3.75, -2.1, .34, 4.4), (-3.0, -2.35, .40, 5.8), (-3.7, -3.1, .30, 3.6))]
    # the belt, climbing from the yard to the shoulder of the furnace with its load
    low, high = np.array([3.95, 1.05, -3.45]), np.array([.75, 6.15, -1.35]); way = unit(high - low); across = unit(np.cross(way, [0, 1, 0])); truss(low, high, .46, .16, STEEL, .07, 8); long = np.linalg.norm(high - low); f = np.eye(4); f[:3, 0], f[:3, 1], f[:3, 2] = across, way, np.cross(across, way); flip = 1 if f[1, 2] > 0 else -1
    with at(move(*((low + high)/2)), f):
        box((0, 0, flip*.22), (.50, long/2, .05), IRON, .02); [box((s*.56, 0, flip*.30), (.06, long/2, .12), PAINT, .02) for s in (1, -1)]
        for k in range(9):
            y = long*(k/8.6 - .47)
            with at(move(rng.uniform(-.12, .12), y, flip*.27), turn('X', 0 if flip < 0 else math.pi/2), turn('Y', rng.uniform(0, 6))): skulls([grow(.68) if k % 3 else grow(.74)], helmet=k % 3 == 0) if k % 4 != 1 else ball((0, .2, 0), .32, IRON, (1, .8, .9), 6)
    for k in (.18, .55): p = low + (high - low)*k; [rod(p + across*q*.46, (p + across*q*.62)*[1, 0, 1] + [0, .4, 0], .09, IRON, 8) for q in (1, -1)]
    box((3.95, .95, -3.35), (.72, .35, .60), PAINT, .06)
    # the gun tower
    T = np.array([3.05, 0, 1.55]); box(T + [0, 2.45, 0], (1.05, 1.85, 1.05), STEEL, .08, .92); box(T + [0, 4.42, 0], (1.22, .16, 1.22), IRON, .05); lathe(T + [0, 4.55, 0], (0, 1, 0), [(0, 1.02), (.22, 1.02), (.26, .86)], BRASS, 36)
    for a in range(4):
        with at(move(*T), turn('Y', a*math.pi/2)):
            box((.98, 2.3, .98), (.20, 1.7, .20), IRON, .04); pinnacle((1.02, 3.95, 1.02), .16, 1.35)
            if a != 3:
                with at(move(0, 2.15, .98)): window(.34, 1.45, 1)
    with at(move(3.05, 1.15, 2.62)): slab([(-.62, 0), (.62, 0), (.62, .75), (0, 1.0), (-.62, .75)], .10, PAINT, .03)
    skulls([put(3.05 + x, 1.25, 2.70, .52, 0, .1) for x in (-.32, .32)], tag=True)
    with at(move(*(T + [0, 5.62, .1]))):
        hull([(-1.25, -.75), (-1.30, .35), (-.80, .85), (.75, .85), (1.35, .15), (1.35, -.75)], .92, STEEL, .10); box((0, .90, -.05), (.74, .07, .66), PAINT, .04)
        with at(move(0, .97, .52), turn('X', -math.pi/2)): tally(.34, 1.02, .10, BRASS)
        for s in (1, -1): cannon((s*.42, -.10, 1.25), .20, 2.55, 3); box((s*.98, -.15, -.1), (.10, .50, .95), PAINT, .04); cannon((s*.42, -.52, 1.25), .10, 1.5, 1)
        skulls([put(0, -.02, 1.24, .62, 0, .1)], CARVED, eyes=True)
    # lamps, chains, and those still waiting their turn
    [votive((x, .76, z), s_) for x, z, s_ in ((1.15, 3.10, .52), (1.55, 2.85, .42), (1.75, 3.25, .34), (-3.85, 2.75, .50), (-3.45, 3.05, .38), (-3.95, 2.2, .34))]
    skulls([put(1.55 + x, .74 + y, -3.1 + z, .62, a, .1, r) for x, y, z, a, r in ((0, 0, 0, 3, .1), (.52, 0, .1, 2.4, -.2), (-.45, 0, .15, 3.6, .2), (.28, .44, .05, 3.0, -.3), (-.20, .42, .10, 3.4, .1), (.05, 0, .50, 3, .3), (1.0, 0, .3, 2.2, .2))])
    for s in (1, -1): chain((K[0] + s*1.75, 2.9, 2.95), (K[0] + s*2.35, 2.35, 3.95), .25, .06)
show(dict(turret=(yard, lambda name: None)), height=12)

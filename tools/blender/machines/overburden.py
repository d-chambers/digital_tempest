# The Overburden: a bastion on legs, named for the rock that lies on top of the seam. Its own rests on a layer of debtors.
from caldian import *
walk = legs(thigh='arch', knee='gun', foot='block'); top, guns, aim = turret()
LEAN = .40  # how far the siege guns are tipped up
def battlement(a, b, n, h=.62):  # a wall top from a to b, facing outwards on its right
    a, b = np.array(a, float), np.array(b, float); d = b - a; long = np.linalg.norm(d); yaw = math.atan2(-d[2], d[0])
    with at(move(*((a + b)/2)), turn('Y', yaw)):
        box((0, .10, 0), (long/2, .13, .17), IRON, .04)
        for k in range(n): x = (k + .5)/n*long - long/2; box((x, .10 + h/2, 0), (long/n*.31, h/2, .15), STEEL, .05); box((x, .16 + h, 0), (long/n*.36, .06, .20), IRON, .03)
def arm(x):  # the house at the root of each arm
    with at(move(x, .42, -.85)): slab(arch(.62, 1.55), 2.45, STEEL, .06)
    for z in (-.75, 1.30):
        with at(move(x, .39, z)): rim(arch(.70, 1.68), arch(.60, 1.50), .18, IRON, .02)
with at(parent=top):
    # the lower slab, the layer of skulls, and the weight on top of it
    box((0, .02, -.1), (1.95, .30, 2.0), IRON, .10); box((0, .72, -.2), (2.62, .46, 2.72), STEEL, .10); box((0, 1.52, -.2), (2.22, .45, 2.32), IRON, .04); box((0, 2.72, -.2), (2.68, .82, 2.78), STEEL, .12)
    for s in (1, -1): skulls([put(s*2.36, 1.14, z, .80, s*math.pi/2 + rng.uniform(-.2, .2), 0, rng.uniform(-.14, .14)) for z in np.linspace(-2.4, 1.7, 7)])
    skulls([put(x, 1.14, 2.24, .80, rng.uniform(-.2, .2), 0, rng.uniform(-.14, .14)) for x in (-2.0, -1.4, 1.4, 2.0)]); skulls([put(x, 1.14, -2.62, .80, math.pi + rng.uniform(-.2, .2), 0, rng.uniform(-.14, .14)) for x in np.linspace(-2.0, 2.0, 7)])
    rivets([(x, .78, -2.92) for x in np.linspace(-2.4, 2.4, 9)], (0, 0, -1), IRON, .08)
    for y in (.78, 2.05): rivets([(s*(2.62 if y < 1 else 2.68), y, z) for s in (1, -1) for z in np.linspace(-2.6, 2.2, 10)], (1, 0, 0), IRON, .08)
    # the gate, with its grate down, between two towers
    with at(move(0, .62, 2.42)):
        slab(arch(1.42, 3.62), .32, IRON, .06); slab(arch(1.05, 3.0), .36, GLASS, 0); rim(arch(1.56, 3.86), arch(1.24, 3.32), .56, STEEL, .05); rim(arch(1.26, 3.36), arch(1.06, 3.02), .66, BRASS, .03)
        for x in (-.72, -.36, 0, .36, .72): box((x, 1.42, .46), (.06, 1.42 - .55*abs(x), .06), IRON, .02); spike((x, .12, .46), (0, -1, 0), .42, .08)
        for y in (.55, 1.15, 1.75, 2.30): box((0, y, .46), (1.02 - .10*y, .05, .05), IRON, .02)
        skulls([put(0, 3.18, .34, 1.15, 0, .12)], helmet=True, eyes=True)
    for s in (1, -1):
        c = np.array([s*2.12, 0, 2.62])
        lathe(c, (0, 1, 0), [(.10, .08), (.75, .50), (.80, .66), (1.05, .66), (1.10, .58), (3.45, .58), (3.52, .74), (3.80, .74), (3.86, .60)], STEEL, 8, .04); lathe(c + [0, 3.86, 0], (0, 1, 0), [(0, .78), (.10, .74), (1.35, .06), (1.50, .04)], PAINT, 8, .03); ball(c + [0, 5.40, 0], .11, BRASS, seg=12)
        with at(move(*c), turn('Y', s*.35)):
            with at(move(0, 1.95, .56)): window(.17, .95, 0)
        cannon(c + [s*.18, 1.42, .40], .12, 1.05, 1, (s*.30, 0, 1))
        with at(move(*(c + [0, .85, .60]))): skulls([put(0, -.02, 0, .52, s*.2, .1)], tag=True)
    # wall tops, with lamps and heads
    battlement((-1.35, 3.50, 2.45), (1.35, 3.50, 2.45), 3); [battlement((s*2.55, 3.50, 1.9*s - .05), (s*2.55, 3.50, -1.9*s - 1.0), 6, .42) for s in (1, -1)]; battlement((1.5, 3.50, -2.80), (-1.5, 3.50, -2.80), 3)
    perch = [(move(s*2.28, 3.56, -2.60), turn('Y', s*2.62), grow(.80)) for s in (1, -1)]; copies(gargoyle(), [np.linalg.multi_dot(p) for p in perch])  # and a watch kept behind
    for p in perch:
        with at(*p): gun_mouth()
    votive((-.55, 4.30, 2.45), .46); votive((.62, 4.30, 2.45), .38); votive((1.55, 3.62, 1.75), .52); votive((-1.45, 3.62, 1.85), .42); votive((-1.05, 3.60, 1.45), .34)
    # the keep, and its roof in the owner's colour
    box((0, 3.95, -1.05), (1.72, .55, 1.45), STEEL, .08); box((0, 4.52, -1.05), (1.90, .10, 1.62), IRON, .04)
    ridge = [(-1.92, 0), (1.92, 0), (0, 1.55)]
    with at(move(0, 4.60, -2.60)): slab(ridge, 3.10, PAINT, .06)
    slope = math.atan2(1.55, 1.92)
    for s in (1, -1):
        with at(move(s*.96, 5.42, -1.05), turn('Y', s*math.pi/2), turn('X', slope - math.pi/2), move(0, -.92, 0)): tally(.60, 1.75, .12, BRASS)
        for z in (-2.45, .35): rod((s*1.94, 4.62, z), (0, 6.20, z), .085, IRON, 8)
    [spike((0, 6.10, z), (0, 1, 0), .55 if k % 2 else .80, .07) for k, z in enumerate(np.linspace(-2.45, .35, 7))]
    for x in (-.9, 0, .9):
        with at(move(x, 3.75, .42)): window(.20, .72, 0)
    # flanks: a row of guns run out, armour in the owner's colour, and stern guns
    for s in (1, -1):
        for z in (-2.25, -1.15, -.05):
            with at(move(s*2.68, 2.02, z), turn('Y', s*math.pi/2)): slab(arch(.40, 1.30), .10, IRON, .03); rim(arch(.44, 1.38), arch(.32, 1.16), .20, STEEL, .03)
            cannon((s*2.62, 2.52, z), .17, 1.45, 1, (s, 0, 0))
        lathe((s*2.5, 1.05, .6), (s, 0, 0), [(0, .74), (.75, .74)], IRON, 28)
        with at(move(s*1.30, 1.98, -3.0), turn('Y', math.pi)): slab(arch(.40, 1.30), .08, IRON, .03); rim(arch(.44, 1.38), arch(.32, 1.16), .18, BRASS, .03)
        cannon((s*1.30, 2.50, -2.95), .17, 1.35, 1, (0, 0, -1)); chimney((s*1.12, 3.4, -3.02), .36, 3.15)
        chain((s*1.42, .62, 2.62), (s*2.55, .55, .9), .55, .08); hung((s*.95, .32, 2.45), .30, .58)
    with at(move(0, 2.02, -3.0), turn('Y', math.pi)): tally(.50, 1.35, .12, BRASS)
    # the shoulders that carry the siege guns
    for s in (1, -1):
        box((s*2.95, 3.72, -.75), (.95, .26, 1.30), IRON, .08)
        for x in (2.72, 4.55):
            with at(move(s*x, 3.55, -.80), turn('Y', s*math.pi/2), move(0, 0, -.10)): slab([(-1.05, 0), (1.05, 0), (.62, 1.05), (.30, 1.32), (-.30, 1.32), (-.62, 1.05)], .20, STEEL, .05)
        lathe((s*2.55, 4.28, -.70), (s, 0, 0), [(0, .30), (2.30, .30)], BRASS, 24)
    # both arms: guns on one side, fire on the other
    arm(3.75)
    lens((3.75, 1.10, 1.70), .50, 2.25); box((3.75, 1.98, .25), (.22, .10, .95), PAINT, .03)
with at(parent=guns):
    for s in (1, -1):
        with at(move(s*3.62, 4.10, -.70), turn('X', -LEAN)):  # as wide as a man is tall, with teeth about the mouth
            ball((0, 0, -.95), .92, IRON, seg=28); lathe((0, 0, -1.0), (0, 0, 1), [(0, .90), (.02, 1.00), (.35, 1.02), (.37, .92), (1.30, .92), (1.32, 1.02), (1.62, 1.02), (1.64, .86), (2.55, .82), (2.57, .92), (2.80, .92), (2.82, .80), (4.00, .78), (4.10, .98), (4.85, 1.10), (5.00, 1.04), (5.00, .80), (4.90, .74)], STEEL, 40, .025)
            for z in (-.80, .47): lathe((0, 0, z), (0, 0, 1), [(0, 1.0), (.02, 1.06), (.16, 1.06), (.18, 1.0)], BRASS, 40)
            lathe((0, 0, 3.90), (0, 0, 1), [(0, .76), (.03, .76)], BORE, 32, 0); crown((0, 0, 3.55), 1.02, 10, .62, out=.42, thick=.10); rivets([(1.0*math.cos(a), 1.0*math.sin(a), 3.62) for a in np.arange(10)*math.pi/5 + .314], (0, 0, 1), BRASS, .07)
            with at(move(0, .92, 1.75), turn('X', -math.pi/2)): tally(.34, 1.05, .10, BRASS)
            skulls([put(0, .70, -1.05, .95, math.pi, -.35)], tag=True)
    arm(-3.75)
    box((-3.75, 1.98, .25), (.22, .10, .95), PAINT, .03); cannon((-3.75, 1.28, 1.65), .26, 3.60, 4); [cannon((-3.75 + x, .72, 1.60), .14, 2.6, 2) for x in (-.32, .32)]
show(dict(legs=walk, turret=aim), height=14.8)

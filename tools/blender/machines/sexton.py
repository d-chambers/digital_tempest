# The Sexton: a hunched gravedigger with its coffins on its back, a crane like a gallows and a spade under its gun.
from caldian import *
walk = legs(hips='bones', knee='grave', spikes=2); top, guns, aim = turret()
def casket(w, h, mat, lid=True):  # an iron coffin standing on its foot, its lid towards +z
    slab(coffin(w, h), .52, IRON, .04)
    if lid:
        with at(move(0, -h*.015, .46)): slab(coffin(w*1.08, h*1.03), .16, mat, .05)
    rivets([(s*w*x, h*y, .63 if lid else .52) for s in (1, -1) for x, y in ((.62, .12), (.92, .50), (1.0, .70), (.78, .90))], (0, 0, 1), BRASS, .05)
with at(parent=top):
    # the hunched hull, high behind and low in front
    box((0, 0, 0), (1.45, .16, 1.75), IRON, .06); hull([(-2.05, .10), (-2.15, 2.10), (-1.55, 2.95), (-.55, 3.05), (2.15, 1.55), (2.55, 1.05), (2.25, .10)], 1.62, STEEL, .10); hull([(-1.75, 2.72), (-1.35, 3.08), (-.50, 3.18), (1.80, 1.90), (1.70, 1.60), (-.5, 2.8)], .30, IRON, .05)
    slope = math.atan2(1.5, 2.7); rivets([(s*1.62, y, z) for s in (1, -1) for z, y in [(-1.95, .6), (-1.95, 1.3), (-1.95, 2.0), (-1.4, 2.75), (-.6, 2.85)] + [(-.55 + 2.55*k, 2.85 - 1.42*k) for k in (.2, .4, .6, .8, 1)]], (1, 0, 0), IRON, .07)
    for s in (1, -1):  # painted plates down its back, and the sign on them
        with at(move(s*.98, 2.42, .72), turn('X', slope)): box((0, .04, 0), (.58, .06, 1.38), PAINT, .04); rivets([(x*.48, .10, z) for x in (-1, 1) for z in (-1.2, -.4, .4, 1.2)], (0, 1, 0), IRON, .06)
        with at(move(s*.98, 2.52, .72), turn('X', slope - math.pi/2), move(0, -.95, 0)): tally(.42, 1.55, .10, BRASS)
        for z, h in ((-1.35, 1.55), (-.10, 1.40), (1.10, 1.10)):  # everyone it has buried, along both sides
            with at(move(s*1.62, .45, z), turn('Y', s*math.pi/2), turn('X', -.06)): grave(.46, h, .16)
        skulls([put(s*1.72, .42, z, .44, s*math.pi/2, 0, rng.uniform(-.1, .1)) for z in (-.72, .50)], tag=True)
    # its low face: three lamps under a pointed brow, and a fence of headstones
    with at(move(.25, .30, 2.30)): slab(arch(1.02, 1.42), .32, IRON, .06); rim(arch(1.08, 1.52), arch(.90, 1.28), .52, STEEL, .04); [lens((x, y, .26), .23, .34) for x, y in ((-.42, .38), (.42, .38), (0, .82))]
    for x, a, h in ((-1.42, .12, .95), (-1.02, -.08, .72)):
        with at(move(x, .35, 2.32), turn('Z', a)): grave(.25, h, .12)
    # the coffins: two shut and one that is not
    box((0, .52, -3.05), (2.05, .09, .72), IRON, .04); box((0, 1.0, -2.45), (1.7, .50, .40), IRON, .06)
    for x in (-1.98, -.66, .66, 1.98): rod((x, .55, -2.75), (x, 2.75, -2.25), .07, STEEL, 10)
    for x, h, mat in ((-1.32, 3.35, PAINT), (0, 3.65, None), (1.32, 3.15, STEEL)):
        with at(move(x, .62, -2.92), turn('X', .24), turn('Y', math.pi)):
            casket(.60, h, mat, mat is not None)
            if mat:
                with at(move(0, h*.34, .60)): tally(.27, h*.42, .10, BRASS)
            else: slab(coffin(.50, h*.94) + [0, h*.03], .54, BORE, 0); skulls([put(0, h*.66, .36, .74, .1, .05)], tag=True); [tube(curve([(q*.05, h*.60 - .20*k, .58), (q*.30, h*.58 - .20*k, .66), (q*.34, h*.53 - .20*k, .56)]), .045, BONE, 8) for q in (1, -1) for k in range(4)]; rod((0, h*.18, .56), (0, h*.64, .56), .05, BONE, 8)
    with at(move(.35, .66, -3.52), turn('X', .20), turn('Z', -.10), turn('Y', math.pi)): slab(coffin(.62, 2.2), .14, PAINT, .05)  # its lid, leaning where it was left
    for y, z in ((1.25, -3.42), (2.55, -3.05)): chain((-2.0, y, z + .35), (0, y - .1, z), .10, .055); chain((0, y - .1, z), (2.0, y, z + .35), .10, .055)
    # the crane, and the hand that hangs from it
    lathe((1.05, 2.4, -1.0), (0, 1, 0), [(0, .62), (.85, .56), (.90, .66), (1.10, .66), (1.14, .48)], STEEL, 32); foot, tip = np.array([1.05, 3.35, -1.15]), np.array([1.05, 6.0, 2.85])
    truss(foot, tip, .24, .24, PAINT, .075, 5); rod(foot, tip, .07, IRON, 10); box((1.05, 3.55, -1.75), (.46, .34, .42), IRON, .08); lathe((.52, 3.75, -1.0), (1, 0, 0), [(0, .32), (.08, .32), (.10, .20), (.96, .20), (.98, .32), (1.06, .32)], BRASS, 24)
    rod((1.05, 3.6, -1.6), (1.05, 5.25, -1.35), .08, STEEL, 10); rod((1.05, 5.25, -1.35), tip, .045, STEEL, 8); lathe((.86, 6.0, 2.90), (1, 0, 0), [(0, .30), (.06, .30), (.10, .24), (.28, .24), (.32, .30), (.38, .30)], BRASS, 24)
    chain((1.05, 5.85, 3.10), (1.05, 4.55, 3.10), 0, .07); votive((.42, 4.30, 2.55), .46); chain((.42, 5.4, 2.45), (.42, 4.85, 2.55), 0, .045)
    with at(move(1.05, 4.25, 3.10), turn('Y', .5)):
        lathe((0, 0, 0), (0, 1, 0), [(-.28, .18), (-.20, .34), (.15, .34), (.30, .14)], STEEL, 20)
        for a in np.arange(5)*2*math.pi/5: e = np.array([math.cos(a), 0, math.sin(a)]); tube(curve([e*.24 + [0, -.15, 0], e*.72 + [0, -.50, 0], e*.70 + [0, -1.05, 0], e*.18 + [0, -1.50, 0]]), np.linspace(.12, .04, 24), STEEL, 8); ball(e*.72 + [0, -.52, 0], .13, IRON, seg=10)
        skulls([put(0, -1.22, 0, .84, .1, .1)], helmet=True)
    # the basket of those it is still to bury
    box((2.25, .40, -.30), (.62, .10, 1.05), IRON, .04); [box((2.25 + x, .80, -.30 + z), (a, .42, b), IRON, .04) for x, z, a, b in ((-.58, 0, .05, 1.05), (.58, 0, .05, 1.05), (0, 1.0, .62, .05), (0, -1.0, .62, .05))]; box((2.25, .62, -.30), (.55, .12, .98), BORE, 0)
    skulls([put(2.25 + x, y, -.30 + z, .62, a, .2, r) for x, y, z, a, r in ((-.24, .82, .62, .3, .2), (.26, .80, .55, -.5, -.3), (.05, .84, .02, .9, .1), (-.25, .82, -.55, 2.2, .3), (.27, .82, -.50, 1.2, -.2), (.02, 1.20, .32, .2, -.1), (.0, 1.18, -.30, -.9, .25))])
    [rod((2.25 + x, 1.24, -1.35), (2.25 + x, 1.24, .75), .06, BRASS, 8) for x in (-.60, .60)]
    chimney((-1.12, 2.5, -1.25), .23, 1.9); chimney((-.62, 2.5, -1.45), .17, 1.4); votive((-.35, 3.10, -.75), .42); votive((.18, 2.95, -.30), .34)
    lathe((-2.05, .95, .3), (1, 0, 0), [(0, .52), (.60, .52)], IRON, 28); lens((1.15, .25, 2.05), .26, 1.20); [cannon((x, .60, 1.0), .11, 1.7, 2) for x in (2.02, 2.42)]
with at(parent=guns):
    # the gun, with the spade it digs with
    with at(move(-2.35, .38, -.55)): slab(arch(.52, 1.25), 1.75, STEEL, .06); rim(arch(.58, 1.36), arch(.50, 1.22), .14, IRON, .02)
    box((-2.35, 1.42, .20), (.36, .12, .62), PAINT, .04); cannon((-2.35, 1.0, 1.05), .20, 2.55, 3)
    rod((-2.35, .42, .6), (-2.35, .36, 2.3), .10, BRASS, 12)
    with at(move(-2.35, .32, 2.1), turn('X', math.pi/2 + .05)): slab([(-.52, 0), (.52, 0), (.60, .15), (.58, 1.10), (.34, 1.62), (0, 1.88), (-.34, 1.62), (-.58, 1.10), (-.60, .15)], .10, STEEL, .04); slab([(-.10, -.1), (.10, -.1), (.05, 1.3), (-.05, 1.3)], .20, IRON, .03)
show(dict(legs=walk, turret=aim), height=12)

# The Foreman: a walking cathedral of black steel, with the skulls of those who never paid.
from caldian import *
walk = legs(); top, guns, aim = turret(scale=.88)
with at(parent=top):
    # the nave: armour over a black frame, and a steep roof of plates
    box((0, .10, 0), (2.7, .45, 2.9), IRON, .12); box((0, 2.7, -.3), (2.15, 2.5, 2.55), IRON, .08); roof = [(-2.55, 0), (2.55, 0), (0, 4.1)]
    with at(move(0, 5.0, -3.0)): slab(roof, 5.3, STEEL, .05)
    slope = math.atan2(4.1, 2.55)
    for s in (1, -1):
        for j in range(5):
            for i in range(5): u_ = .12 + .19*j; box_c = np.array([s*2.62*(1 - u_), 5.0 + 4.1*u_ + .05, -2.55 + 1.08*i]); q = at(move(*box_c), turn('Z', -s*slope)); q.__enter__(); box((0, 0, 0), (.47, .045 + .02*((i + j) % 2), .52), IRON if (i + j) % 3 else STEEL, .025); q.__exit__(None, None, None)
    for s in (1, -1):  # the sign again on both slopes, large enough to read from the air
        with at(move(s*1.40, 6.98, -.35), turn('Y', s*math.pi/2), turn('X', -(math.pi/2 - slope))): slab(arch(1.18, 2.55) - [0, .95], .10, PAINT, .03); q = at(move(0, -.85, .10)); q.__enter__(); tally(1.0, 2.25, .12, BRASS); q.__exit__(None, None, None)
    for i in range(12): z = -2.8 + .46*i; slab_p = [(-.10, 0), (.10, 0), (.03, .52 + .16*(i % 2)), (-.03, .52 + .16*(i % 2))]; q = at(move(0, 9.02, z)); q.__enter__(); slab(slab_p, .07, IRON, .01); q.__exit__(None, None, None)
    box((0, 9.05, -.35), (.13, .10, 2.7), BRASS, .03)
    # the west front: a great arch, three windows, and the sign of the debt over them
    with at(move(0, .55, 2.20)):
        slab(np.array([(-2.35, -.2), (2.35, -.2), (2.35, 4.7), (0, 8.75), (-2.35, 4.7)]), .22, STEEL, .05)
        for k, (w, h, d) in enumerate([(2.05, 5.35, .62), (1.88, 5.10, .50), (1.72, 4.86, .38)]): rim(arch(w, h), arch(w - .15, h - .20), d, (STEEL, BRASS, IRON)[k], .03)
        for x, h in ((0, 4.15), (-1.05, 3.05), (1.05, 3.05)):
            with at(move(x, .35, .22)): window(.40, h, 1)
        skulls([put(0, 5.10, .30, 1.75, 0, .10)], CARVED, helmet=True, eyes=True)
        with at(move(0, 7.18, .24)): tally(.34, .85, .12, BRASS)
        for s in (1, -1): skulls([put(s*1.62, 4.55, .22, .62, 0, .06), put(s*2.02, 3.55, .20, .50, 0, .06), put(s*2.10, 2.75, .20, .46, 0, .06)], tag=True)
        for s in (1, -1): rivets([(s*2.2, y, .22) for y in np.arange(.2, 4.7, .42)], (0, 0, 1), IRON, .065); rivets([(s*2.2*(1 - k), 4.75 + 3.75*k, .22) for k in np.linspace(.03, .9, 9)], (0, 0, 1), IRON, .065); rod((s*2.42, 4.72, .16), (0, 8.95, .16), .11, BRASS, 10)
    # buttresses along both flanks with guns run out between them, and a spire on each
    for s in (1, -1):
        for i, z in enumerate((-2.45, -.75, .95)):
            box((s*2.75, 1.9, z), (.62, 1.9, .24), STEEL, .05, 1.0); box((s*2.55, 4.0, z), (.42, .55, .22), IRON, .05); pinnacle((s*2.78, 4.3, z), .23, 2.3); q = at(move(s*2.35, 5.2, z - .11), turn('Z', s*.62)); q.__enter__(); box((0, .1, .11), (.09, .85, .09), STEEL, .02); q.__exit__(None, None, None)
            with at(move(s*3.37, .75, z), turn('Y', s*math.pi/2)): tally(.17, .72, .05, BRASS)
            rivets([(s*3.37, y, z + q_) for y in np.arange(1.7, 3.7, .4) for q_ in (-.15, .15)], (s, 0, 0), IRON, .045)
        for z in (-1.60, .10):
            with at(move(s*2.15, 2.75, z), turn('Y', s*math.pi/2)): window(.36, 1.75)
            box((s*2.45, 1.55, z), (.50, .55, .56), IRON, .06); box((s*2.80, 2.18, z), (.30, .07, .62), STEEL, .03)
            for y in (1.30, 1.80): cannon((s*2.7, y, z), .15, 1.55, 1, (s, 0, 0))
    # the balcony, with lamps the crew have left, and the chained ledger
    box((0, .52, 3.05), (2.95, .16, .85), STEEL, .05); rod((-2.9, 1.32, 3.82), (2.9, 1.32, 3.82), .06, BRASS)
    for i in range(15):
        x = -2.8 + .4*i
        with at(move(x, .66, 3.78)): rim(arch(.17, .64), arch(.11, .54), .07, IRON, .01)
    for x, sz in ((-2.35, .52), (-1.75, .36), (-1.35, .42), (1.25, .36), (1.70, .46), (2.4, .56)): votive((x, .74, 3.45), sz)
    with at(move(0, .18, 3.93), turn('X', .06)): box((0, -.35, 0), (.62, .55, .10), BRASS, .05); box((0, -.35, .10), (.52, .46, .05), IRON, .03); q = at(move(0, -.72, .15)); q.__enter__(); tally(.27, .74, .05, BRASS); q.__exit__(None, None, None)
    for s in (1, -1): chain((s*2.8, .5, 3.9), (s*.62, .1, 3.98), .55, .07); chain((s*2.85, .45, 3.75), (s*3.3, .8, .9), .9, .07)
    for s in (1, -1):
        with at(move(s*1.72, .36, 3.90), turn('X', .05)): slab([(-.42, 0), (.42, 0), (.42, -1.05), (0, -1.5), (-.42, -1.05)], .08, PAINT, .025); rivets([(-.32, -.14, .08), (.32, -.14, .08), (0, -1.22, .08)], (0, 0, 1), BRASS, .05)
    # the debtors: shelves of them under the eaves, along the balcony and on the guns
    for s in (1, -1):
        box((s*2.42, 4.80, -.75), (.34, .06, 2.05), IRON, .02); skulls([put(s*2.52, 4.86, z, .52, s*math.pi/2 + rng.uniform(-.25, .25), 0, rng.uniform(-.1, .1)) for z in (-2.05, -1.55, -1.05, -.35, .15)], tag=True)
        skulls([put(s*x, -.02, 3.86, .50, s*.05, .08, rng.uniform(-.12, .12)) for x in (2.45, 2.88)], tag=True); hung((s*2.9, .40, 3.2), .55, .55); hung((s*1.10, -.10, 3.75), .60, .48)
        for z in (-1.15, -.25, .65, 1.45): spike((s*4.1, 3.0, z), (0, 1, 0), 1.0, .085); skulls([put(s*4.1, 3.22, z, .60, s*rng.uniform(-.1, .5), 0, rng.uniform(-.1, .1))], tag=True)
        skulls([put(s*4.1, 2.42, 1.92, .95, 0, .12)], CARVED, eyes=True)
    # the bell tower astride the roof
    for x in (-.78, .78):
        for z in (-.28, 1.18): box((x, 9.05, z), (.11, 1.65, .11), STEEL, .03); pinnacle((x, 10.6, z), .13, 1.25)
    box((0, 7.75, .45), (1.0, .35, .95), IRON, .06); box((0, 10.62, .45), (1.02, .10, .98), STEEL, .04); lathe((0, 10.7, .45), (0, 1, 0), [(0, 1.22), (.25, .92), (1.9, .10), (2.25, .05)], IRON, 4, .03); ball((0, 12.95, .45), .13, BRASS)
    for z, a in ((1.26, 0), (-.36, math.pi)):
        with at(move(0, 9.0, .45), turn('Y', a), move(0, 0, .80)): rim(arch(.70, 1.62), arch(.56, 1.42), .10, BRASS, .02)
    lathe((0, 8.62, .45), (0, 1, 0), [(0, .74), (.06, .72), (.30, .52), (.85, .42), (1.12, .30), (1.22, .10), (1.5, .08)], BRASS, 40); ball((0, 8.55, .45), .16, IRON)
    # organ pipes for the smoke
    box((0, 3.4, -3.15), (2.0, 2.9, .45), IRON, .08)
    for i in range(5): x = -1.7 + .85*i; chimney((x, 4.6, -3.35), .34, 5.6 - .75*abs(i - 2))
    # gargoyles on the corners, each with a gun down its throat
    perch = [(move(s*2.62, 4.55, 1.95), turn('Y', s*.42), grow(1.02)) for s in (1, -1)] + [(move(s*2.55, 4.62, -2.65), turn('Y', s*2.5), grow(.86)) for s in (1, -1)]
    copies(gargoyle(), [np.linalg.multi_dot(p) for p in perch])
    for p in perch:
        with at(*p): gun_mouth()
    for s in (1, -1): box((s*2.62, 4.35, 1.9), (.80, .20, .95), STEEL, .05)
    # the great guns in their houses
    for s in (1, -1):
        lathe((s*2.2, 1.5, .5), (s, 0, 0), [(0, .95), (1.2, .95)], IRON, 40); q = at(move(s*4.1, .55, -1.45)); q.__enter__(); slab(arch(.98, 2.5, sharp=1.1), 3.3, STEEL, .07); q.__exit__(None, None, None)
        for z in (-1.3, -.1, 1.1):
            with at(move(s*4.1, .50, z)): rim(arch(1.08, 2.66, sharp=1.1), arch(.97, 2.48, sharp=1.1), .22, IRON, .03)
        with at(move(s*5.06, .85, .55), turn('Y', s*math.pi/2)): tally(.36, 1.15, .09, BRASS)
        box((s*4.1, .55, .2), (1.05, .16, 1.75), PAINT, .05); lens_c = np.array([s*1.5, -.12, 2.9]); lathe(lens_c, (0, 0, 1), [(0, .62), (.9, .56), (.92, .66), (1.25, .70), (1.25, .50), (1.1, .48)], BRASS, 36); lathe(lens_c + [0, 0, 1.08], (0, 0, 1), [(0, .48), (.06, .40), (.10, .2)], LENS, 28, .01)
with at(parent=guns):
    for s in (1, -1): cannon((s*4.1, 1.62, 1.6), .43, 4.2, 4); cannon((s*3.72, .88, 1.6), .17, 2.7, 2); cannon((s*4.48, .88, 1.6), .17, 2.7, 2)
show(dict(legs=walk, turret=aim), height=17.8)

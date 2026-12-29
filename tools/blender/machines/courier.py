# The Courier: a lean iron runner with a prow like a plough, a post horn, and a clock on its back that has never been right.
from caldian import *
walk = legs(hips='fauld', thigh='truss', knee='spur', foot='claws', spikes=2); top, guns, aim = turret()
ring = lambda r, n=28: np.stack([r*np.cos(np.linspace(0, 2*np.pi, n, endpoint=False)), r*np.sin(np.linspace(0, 2*np.pi, n, endpoint=False))], -1)
with at(parent=top):
    # a narrow hull that comes to an edge in front
    box((0, .02, -.1), (.72, .16, .95), IRON, .05); box((0, .62, -.45), (.88, .52, 1.05), STEEL, .08, .94)
    with at(move(0, .12, .55), turn('X', -math.pi/2)): slab([(-.92, 0), (.92, 0), (0, -1.75)], .92, STEEL, .05)
    with at(move(0, 1.04, .42), turn('X', -math.pi/2)): slab([(-1.02, .1), (1.02, .1), (.12, -1.90), (-.12, -1.90)], .10, IRON, .03)
    lean = math.atan2(1.75, .92)
    for s in (1, -1):  # each side of the edge: a lit slit, a painted plate below it and rivets
        with at(move(s*.92, .12, .55), turn('Y', s*lean)):
            with at(move(-s*.80, 0, .01)): box((0, .66, .02), (.42, .07, .03), GLASS, .01); box((0, .76, .06), (.52, .035, .12), IRON, .02); box((0, .55, .05), (.50, .03, .08), IRON, .02); box((0, .24, .03), (.62, .20, .05), PAINT, .03); rivets([(x, .24, .08) for x in (-.5, -.17, .17, .5)], (0, 0, 1), IRON, .045)
    for s in (1, -1):
        with at(move(s*.86, .28, -.62), turn('Y', s*math.pi/2)): window(.20, .56)
        rivets([(s*.88, y, z) for y in (.24, .98) for z in (-1.38, -1.05, -.20, .12, .44)], (s, 0, 0), IRON, .055)
    for y in (.20, .52, .84): spike((0, y, 2.22), (0, .10, 1), .62 - .12*abs(y - .52)/.32, .085, STEEL)
    skulls([put(0, 1.10, 1.45, .74, 0, .06)], helmet=True, eyes=True)  # the last Courier still leads
    # the mail chest, with a slot for every debtor, and the clock on its lid
    box((0, 1.56, -.75), (.86, .44, .80), PAINT, .08); box((0, 2.02, -.75), (.94, .07, .88), STEEL, .03)
    for z in (-1.28, -.22): box((0, 1.56, z), (.91, .48, .08), IRON, .02)
    for s in (1, -1):
        with at(move(s*.86, 1.20, -.75), turn('Y', s*math.pi/2)): tally(.27, .74, .08, BRASS)
    lathe((0, 2.06, -.75), (0, 1, 0), [(0, .74), (.10, .76), (.17, .70), (.17, .60), (.12, .58)], BRASS, 36); lathe((0, 2.06, -.75), (0, 1, 0), [(0, .60), (.13, .60)], BONE, 36, 0)
    for k in range(12):
        with at(move(0, 2.20, -.75), turn('Y', k*math.pi/6)): box((0, 0, .49), (.028, .02, .07 if k % 3 else .10), IRON, 0)
    for a, h, w in ((.95, .46, .035), (-.55, .30, .050)):
        with at(move(0, 2.22, -.75), turn('Y', a)): box((0, 0, h*.42), (w, .02, h*.58), IRON, 0)
    with at(move(0, 1.12, -1.55), turn('Y', math.pi)):
        for y in (.18, .60):
            for x in (-.56, 0, .56): rim(ring(.22, 16) + [x, y], ring(.15, 16) + [x, y], .10, STEEL, .01); lathe((x, y, -.02), (0, 0, 1), [(0, .14), (.20 + .16*((x > 0) ^ (y > .3)), .14)], BRASS, 16, .02)
    # the post horn, curled over its shoulder
    horn = curve([(.95, .75, -1.35), (1.18, 1.75, -1.75), (1.22, 2.45, -1.10), (1.22, 2.05, -.35), (1.22, 1.50, -.65), (1.22, 1.62, .10), (1.22, 1.78, .75)], 60); tube(horn, np.linspace(.07, .13, 60), BRASS); lathe((1.22, 1.77, .70), (0, .20, 1), [(0, .13), (.30, .18), (.60, .32), (.78, .55), (.82, .56), (.76, .46), (.50, .20)], BRASS, 36)
    # a mast with a torn iron pennant, and chimneys
    rod((-.70, 1.9, -1.45), (-.86, 5.1, -1.95), .055, STEEL, 10); crown((-.865, 5.15, -1.96), .02, 1, .5, (0, 1, 0), 0, .06)
    with at(move(-.86, 4.78, -1.92), turn('Y', math.pi/2 + .25), turn('Z', .06)): slab([(0, 0), (.62, -.10), (1.30, .02), (1.05, -.38), (1.42, -.62), (.70, -.74), (0, -.80)], .05, PAINT, .015)
    skulls([put(-.81, 3.45, -1.70, .50, -.3, .1)], tag=True); lathe((-.80, 3.95, -1.77), (0, 1, 0), [(0, .06), (.03, .15), (.09, .15), (.12, .06)], BRASS, 12)
    for x, h in ((.42, 1.5), (.05, 1.15)): chimney((x, 1.05, -1.72), .13, h)
    votive((-.62, 2.12, .02), .34); lens((.50, .18, 1.10), .20, .75); hung((-.55, .05, 1.0), .35, .40)
    # its one arm, under a spiked shoulder
    lathe((-1.35, .80, -.1), (1, 0, 0), [(0, .42), (.55, .42)], IRON, 28)
with at(parent=guns):
    with at(move(-1.75, .42, -.85)): slab(arch(.44, 1.02), 1.75, STEEL, .05); rim(arch(.50, 1.12), arch(.42, 1.0), .12, IRON, .02)
    with at(move(-1.75, 1.30, -.35), turn('Z', .10)): slab([(-.52, -.12), (.42, -.02), (.42, .10), (-.05, .24), (-.52, .06)], .95, PAINT, .04); [spike((-.18, .20, z), (-.25, 1, 0), .48, .06) for z in (.15, .48, .80)]
    cannon((-1.75, .86, .95), .165, 3.05, 4); cannon((-1.96, .56, .95), .085, 2.0, 2); cannon((-1.54, .56, .95), .085, 2.0, 2)
    skulls([put(-1.75, .28, .92, .46, 0, .1)], CARVED, eyes=True); chain((-1.75, .62, 2.4), (-1.75, .50, 1.1), .22, .035)
show(dict(legs=walk, turret=aim), height=12)

# The Anvilhead: the great flat cloud that comes before the hail, spread like a vault from the top of a mast, horn forward.
from imperion import *
body = group('body', beast); fall = vanes()
shape = cloud([(0, -1.3, 2.75), (1.95, -1.25, 1.95), (-1.95, -1.25, 1.95), (1.2, -2.6, 1.40), (-1.2, -2.6, 1.40), (1.35, .55, 1.45), (-1.35, .55, 1.45), (0, 1.5, 1.75), (0, 2.6, 1.20), (0, 3.45, .78), (0, 4.10, .46), (0, 4.50, .24)], 192)
for _ in range(2): shape = (np.roll(shape, 1, 0) + np.roll(shape, -1, 0) + 2*shape)/4
with at(parent=body):
    # the vault: ribs that leave the mast upright and spread until they lie flat under the anvil
    vault(oval(.80, 1.15, 192), shape*.95, 6.9, 10.05)
    # the anvil: a wall of small niches all the way round, a dark seam, and the flat top
    plate(shape*.97, 10.02, 10.16, GRAPHITE, .03); plate(shape, 10.16, 10.92, WHITE, .06, .02); plate(shape*1.008, 10.90, 10.97, GOLD, .015); plate(shape*.93, 10.98, 11.06, GRAPHITE, .02); plate(shape*.91, 11.06, 11.26, WHITE, .05, .02); arcade(np.concatenate([shape, shape[:1]])[::-1][::3]*1.004, 10.26, .52)
    for s in (1, -1):  # the owner's glaze, with wards of sleepers in it
        panel = [(.98, .95), (1.75, 1.15), (2.45, .55), (3.20, -.35), (3.45, -1.35), (3.0, -2.35), (2.0, -3.2), (.98, -3.45)]; plate([(s*x, z) for x, z in panel], 11.24, 11.35, OWN, .03, .02)
        with lying(s*2.05, 11.36, -1.32): cells(5, 3, 1.75, 2.35, .5, 60 + s, .05)
        with lying(s*1.62, 11.35, .45): mark(.36)
    nave(11.24, -3.05, 2.35, .66, .52, 11); q = lying(0, 11.27, 3.15); q.__enter__(); mark(.40); q.__exit__(None, None, None)
    for i in range(7): x = (i - 3)*.78; spire((x, 11.0, -3.72 + .11*(i - 3)**2), .085, 2.05 - .30*abs(i - 3))
    # the mast, with whoever it was built round in the front of it
    blade((0, 9.6, -.2), .90, .85, 1.25, WHITE, bulge=.3); blade((0, 9.5, -.08), 2.6, .60, 1.27, GRAPHITE, cut=.3, bulge=.3)
    with at(move(0, 3.55, 1.12)): coffin(.52, 4.55, 1, 0, 1.85)
    with at(move(0, 7.42, 1.08)): halo(1.45, .09)
    for s in (1, -1):
        with at(move(s*.862, 6.15, -.35), turn('Y', s*math.pi/2)): names(2, 26, 1.10, 2.9, seed=70 + s)
        with at(move(s*.80, 3.75, -.25), turn('Y', s*math.pi/2), turn('X', .05)): cells(6, 4, 1.15, 1.35, .35, 80 + s, wall=PALE)
    for y, k in ((8.35, 1.0), (4.55, .97), (2.75, .74), (2.5, .68)): plate(OCTAGON*[.90*k, 1.32*k] + [0, -.2], y, y + .09, GOLD, .015)
    # two shrines on its shoulders, each with somebody in it, a needle above and a beam head below
    rod((-2.1, 7.1, -.1), (2.1, 7.1, -.1), .16, GRAPHITE, 12); rod((-2.1, 6.5, -.1), (2.1, 6.5, -.1), .09, GOLD, 10)
    for s in (1, -1):
        c = [s*2.15, .08]; plate(OCTAGON*[.52, .66] + c, 5.98, 7.92, WHITE, .05); plate(OCTAGON*[.60, .74] + c, 7.90, 8.02, GOLD, .02); plate(OCTAGON*[.56, .70] + c, 8.02, 8.22, OWN, .03, .20); plate(OCTAGON*[.58, .72] + c, 5.88, 6.02, GRAPHITE, .02); spire((c[0], 8.20, c[1]), .10, 1.45); plate((OCTAGON*[.44, .56] + c), 5.45, 5.90, GRAPHITE, .03, -.12)
        with at(move(s*2.15, 6.18, .74)): niche(.28, 1.45, 5 + s)
        with at(move(s*2.67, 6.18, .08), turn('Y', s*math.pi/2)): niche(.28, 1.45, 5 + s)
        head((s*2.15, 5.45, .72), 1.15); wire((s*2.15, 8.2, .5), (s*2.6, 10.05, .8), .03); wire((s*2.15, 8.2, -.4), (s*2.7, 10.05, -1.2), .03)
        for i, (x, z, d) in enumerate([(1.95, 1.35, .30), (2.65, .75, .75), (3.30, -.05, .45), (3.55, -.95, 1.0)]): empty((s*x, 10.05, z), .24, .82, d)
    # the mouth under the horn
    lathe((0, 9.85, 1.6), (0, 0, 1), [(0, .30), (.10, .46), (.55, .50), (1.35, .42), (1.40, .55), (1.60, .60), (1.62, .60), (1.95, .56), (1.95, .42), (1.65, .36)], BLACK, 36, .02); [lathe((0, 9.85, z), (0, 0, 1), [(0, r), (.02, r + .05), (.10, r + .05), (.12, r)], GOLD, 36, .01) for z, r in ((1.9, .49), (2.35, .47), (2.98, .57))]; lathe((0, 9.85, 3.22), (0, 0, 1), [(0, .36), (.08, .26), (.12, .08)], LIGHT, 28, 0)
finish(body, fall, height=13.2)

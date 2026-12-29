# The Virga: a flat cloud with rain hanging from it that never reaches the ground. The rain is organ pipes.
from imperion import *
body = group('body', beast); fall = vanes()
with at(parent=body):
    # the canopy, seen from above a cloud: two layers of white ware with a dark one between them
    shape = cloud([(0, -.35, 1.75), (1.45, -.55, 1.55), (-1.45, -.55, 1.55), (2.65, -.45, 1.20), (-2.65, -.45, 1.20), (.95, .35, 1.0), (-.95, .35, 1.0)], 160)
    plate(shape, 7.84, 7.98, GRAPHITE, .02); plate(shape*1.03, 7.99, 8.24, WHITE, .06, .03); plate(shape*[.90, .86], 8.24, 8.31, GRAPHITE, .02); plate(shape*[.86, .81], 8.31, 8.46, WHITE, .05, .04)
    vault(oval(.52, .74, 160), shape*.93, 6.75, 7.86, 8, (9, 12), .036)
    for s in (1, -1):  # the owner's glaze in two broad panels, each with a ward of sleepers under glass and the old mark before it
        panel = [(1.0, .55), (2.45, .46), (3.12, -.05), (3.12, -1.0), (2.45, -1.50), (1.0, -1.64)]; plate([(s*x, z) for x, z in panel], 8.44, 8.55, OWN, .03, .03)
        with lying(s*2.0, 8.56, -.72): cells(6, 2, 1.70, 1.16, .5, 8 + s)
        with lying(s*1.85, 8.55, .20): mark(.24)
    nave(8.44, -1.75, .75, .56, .42, 7); spire((0, 8.55, -2.02), .10, 2.3); spire((0, 8.45, 1.02), .07, 1.25); [spire((s*3.35, 8.22, -.75), .055, 1.15) for s in (1, -1)]
    # the mast, and the one it is built round
    blade((0, 8.0, 0), 1.10, .62, .88, WHITE); blade((0, 7.95, .10), 2.4, .42, .90, GRAPHITE, cut=.30)
    with at(move(0, 3.45, .86)): coffin(.42, 3.75, 1, 4, 1.45)
    with at(move(0, 6.58, .76)): halo(1.02)
    for s in (1, -1):
        with at(move(s*.632, 5.9, -.05), turn('Y', s*math.pi/2)): names(1, 13, .80, 1.7, seed=4 + s)
        with at(move(s*.60, 4.15, -.05), turn('Y', s*math.pi/2)): cells(4, 4, .66, 1.35, .35, 20 + s, wall=PALE)
    for y, k in ((7.60, .92), (3.18, .95), (2.55, .80)): plate(OCTAGON*[.65*k, .92*k], y, y + .07, GOLD, .012)
    # the arms with the beam heads, and frames waiting under the corners of the canopy
    box((0, 4.62, -.02), (1.02, .09, .14), GRAPHITE, .03); [head((s*1.02, 4.55, .42), .95) for s in (1, -1)]; [wire((s*1.02, 4.75, .30), (s*1.35, 7.86, .10), .022) for s in (1, -1)]
    [empty((s*x, 7.86, z), w, h, d) for s in (1, -1) for x, z, w, h, d in ((2.35, .28, .23, .74, .55), (3.05, -.05, .19, .60, 1.05))]
    # the rain
    for s in (1, -1):
        for i in range(10): x = .95 + .27*i; z = -.95 - .18*math.sin(i*1.9); long = 3.3 + 1.1*math.sin(i*.62 + .5) - .16*i; rod((s*x, 7.86, z), (s*x, 7.86 - long, z), .062 - .012*(i % 2), PALE if i % 3 else GRAPHITE, 10, bevel=0); ball((s*x, 7.86 - long, z), .075, GOLD, seg=8)
finish(body, fall, height=10.9)

# The Arcus: a roll of cloud that has become a great gate, open in the middle and hung with vanes. Its feet never come down.
from imperion import *
body = group('body', beast); fall = vanes(); Y0, R0, D = 6.6, 4.35, 1.3
def wedge(a0, a1, r0, r1, z0, z1, mat, puff=.0, bevel=.05):  # a block of the arch, its outer edge swollen
    a = np.linspace(a0, a1, 9); out = [(math.cos(b)*(r1 + puff*math.sin(np.pi*i/8)), math.sin(b)*(r1 + puff*math.sin(np.pi*i/8))) for i, b in enumerate(a)]; inn = [(math.cos(b)*r0, math.sin(b)*r0) for b in a[::-1]]
    with at(move(0, Y0, z0)): return slab(out + inn, z1 - z0, mat, bevel)
def band(r0, r1, z0, z1, mat): a = np.linspace(0, math.pi, 49); outline = lambda r: np.stack([r*np.cos(a), Y0 + r*np.sin(a)], -1); q = at(move(0, 0, z0)); q.__enter__(); slab(np.concatenate([outline(r1), outline(r0)[::-1]]), z1 - z0, mat, 0); q.__exit__(None, None, None)
with at(parent=body):
    # the arch: cut blocks round a dark core, and shelves of the same cloud stepping out in front and behind
    n = 14; g = math.pi/n; band(3.62, 4.95, -D + .16, D - .16, GRAPHITE)
    for i in range(n): a = i*g; m = min(i, n - 1 - i); wedge(a + .008, a + g - .008, 3.55, 5.0, -D, D, OWN if m in (2, 5) else WHITE, .17)
    for z, s in ((D, 1), (-D, -1)):
        for r0, r1, d, mat in ((3.72, 4.80, .16, GREY), (3.84, 4.62, .26, WHITE), (3.98, 4.10, .32, GOLD), (4.40, 4.48, .32, GOLD)): band(r0, r1, min(z, z + s*d), max(z, z + s*d), mat)
        for i in range(2*n):  # a cell in the face of every block
            a = (i + .5)*g/2
            with at(move(4.25*math.cos(a), Y0 + 4.25*math.sin(a), z + s*.26), turn('Z', a - math.pi/2), turn('Y', 0 if s > 0 else math.pi)): slab(pill(.075, .24) - [0, .12], .03, (LIGHT, BLACK, DIM, BLACK, BLACK)[(i*3) % 5], 0)
    for i in range(1, n - 1):  # on its back, where rain would fall, one bed to each block
        a = (i + .5)*g
        if abs(a - math.pi/2) < .3: continue
        with at(move(0, Y0, 0), turn('Z', a - math.pi/2), move(0, 5.175, 0), turn('X', -math.pi/2)): rim(pill(.30, 1.76) - [0, .88], pill(.22, 1.60) - [0, .80], .07, GOLD, 0); slab(pill(.23, 1.62) - [0, .81], .03, BLACK, 0); box((0, 0, .035), (.035, .58, .01), LIGHT if i % 3 == 0 else DIM, 0)
    for a, h in ((.62, 1.25), (.98, 1.55), (1.27, 1.45)): [spire((s*5.1*math.cos(a), Y0 + 5.1*math.sin(a) - .05, z), .085, h) for s in (1, -1) for z in (-.95, .95)]
    # the keystone: the largest face of all, and the gun under its chin
    plate(OCTAGON*[1.02, 1.55], 9.95, 12.0, WHITE, .07, .06); plate(OCTAGON*[1.08, 1.62], 11.98, 12.10, GOLD, .02); plate(OCTAGON*[.98, 1.50], 12.10, 12.34, OWN, .04, .25); spire((0, 12.3, 0), .12, 1.35); [spire((s*.62, 12.28, z), .06, .85, ringed=False) for s in (1, -1) for z in (.8, -.8)]
    with at(move(0, 11.05, 1.50)): halo(1.42, .10)
    with at(move(0, 11.0, 1.62), turn('X', .10), grow(2.15)): mask(broken=1, seed=4)
    with at(move(0, 11.0, -1.55), turn('Y', math.pi)): mark(.62, depth=.04)
    lathe((0, 9.65, .3), (0, 0, 1), [(0, .30), (.12, .44), (.9, .46), (1.45, .38), (1.50, .50), (1.95, .54), (1.95, .40), (1.72, .34)], BLACK, 36, .02); [lathe((0, 9.65, z), (0, 0, 1), [(0, r), (.02, r + .05), (.10, r + .05), (.12, r)], GOLD, 36, .01) for z, r in ((.65, .45), (1.2, .455), (1.92, .52))]; lathe((0, 9.65, 2.06), (0, 0, 1), [(0, .34), (.08, .24), (.12, .08)], LIGHT, 28, 0)
    # where legs would be, a block with a face and a beam head on it, and organ pipes that hang from it and end above the ground
    for s in (1, -1):
        plate(OCTAGON*[.88, 1.52] + [s*R0, 0], 6.54, 6.66, GOLD, .02); sizes = [(6.54, .82, 1.40), (6.0, .80, 1.36), (5.05, .74, 1.26), (4.72, .60, 1.06)]; skin([[(s*R0 + a*w, y, b*d) for a, b in OCTAGON] for y, w, d in sizes], WHITE, .04, 'block'); plate(OCTAGON*[.66, 1.12] + [s*R0, 0], 4.60, 4.74, GOLD, .02)
        for i, z in enumerate(np.linspace(-.92, .92, 7)):  # the longest in the middle, like the front of an organ
            for j, x in enumerate((-.38, 0, .38)): pipe((s*R0 + x, 4.62, z), .80 + .52*abs(i - 3)**1.15 + (.95 if j != 1 else 0) + .18*((i + j) % 2), .135 if j == 1 else .115, (WHITE, PALE, GRAPHITE)[(i + 2*j) % 3] if j != 1 else PALE)
        with at(move(s*(R0 + .795), 5.60, 0), turn('Y', s*math.pi/2), turn('X', .06)): names(2, 11, 1.10, 1.30, seed=90 + s)
        with at(move(s*R0, 4.98, -1.27), turn('Y', math.pi)): niche(.27, 1.35)
        box((s*(R0 - .84), 5.35, 0), (.05, .95, .09), LIGHT, .01); [box((s*(R0 - .83), 5.35, z), (.07, 1.02, .035), GOLD, .01) for z in (-.17, .17)]
        with at(move(s*R0, 6.78, 1.58)): halo(.82, .07); q = at(move(0, 0, .10), grow(1.35)); q.__enter__(); mask(broken=1, seed=8 - 5*(s > 0)); q.__exit__(None, None, None)
        head((s*R0, 5.2, 1.95), 1.25); box((s*R0, 5.2, 1.40), (.34, .34, .36), GRAPHITE, .05)
    # frames in the gate, for the next ones
    for s in (1, -1): [empty((s*x, Y0 + math.sqrt(3.55**2 - x*x) + .05, z), w, 3.1*w, d) for x, z, w, d in ((1.75, .55, .30, .55), (2.45, .10, .26, .35), (2.95, .60, .22, .45), (.55, .70, .24, 1.35))]
finish(body, fall, height=13.6)

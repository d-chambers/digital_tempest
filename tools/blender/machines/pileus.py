# The Pileus: a smooth cap of cloud on a very tall needle, with gills beneath it and empty frames hung round its edge.
from imperion import *
body = group('body', beast); fall = vanes()
def disc(y, profile, mat, seg=72, bevel=.02): lathe((0, y, 0), (0, 1, 0), profile, mat, seg, bevel)
def veil(profile, folds, deep, mat, seg=192):  # a cap turned from a profile, its lower edge gathered into folds like cloth
    a = np.linspace(0, 2*np.pi, seg, endpoint=False); top = profile[0][0]; low = profile[-1][0]; return skin([[(r*(1 + deep*g*math.cos(b*folds))*math.cos(b), y - .5*deep*g*math.cos(b*folds + .6), r*(1 + deep*g*math.cos(b*folds))*math.sin(b)) for b in a] for y, r in profile for g in [((top - y)/(top - low))**2.2]], mat, name='veil')
with at(parent=body):
    # the cap: a dome like a cathedral's, drawn down over the needle in folds, with a second veil under it
    dome = [(12.34, .34), (12.30, .52), (12.20, .78), (12.04, 1.06), (11.82, 1.34), (11.56, 1.58), (11.28, 1.78), (11.06, 1.94), (10.94, 2.08), (10.90, 2.10), (10.90, 2.02), (11.06, 1.80), (11.24, 1.5)]; veil(dome, 24, .030, WHITE); veil([(11.36, 1.735), (11.28, 1.80), (11.12, 1.915), (10.98, 2.075), (10.93, 2.13), (10.93, 2.05)], 24, .030, OWN); veil([(11.1, 1.70), (10.80, 1.76), (10.62, 1.86), (10.58, 1.86), (10.62, 1.74), (10.80, 1.6)], 24, -.045, GREY)
    disc(12.30, [(0, .60), (.05, .60)], GOLD); disc(12.34, [(0, .50), (.12, .44), (.20, .26)], BLACK); disc(12.46, [(0, .20), (.09, .12)], LIGHT, 24); disc(10.50, [(0, .60), (.40, 1.50)], BORE, 40, 0)
    for a in np.arange(24)*2*np.pi/24:
        with at(turn('Y', a)): slab([(.50, 10.40), (.74, 10.40), (1.66, 10.74), (1.66, 10.86), (.50, 10.86)], .03, PALE, .008)
    for i, a in enumerate(np.arange(12)*2*np.pi/12):  # tall lights round the dome, a few of them lit, with a rib between each two
        with at(turn('Y', a), move(0, 11.70, 1.44), turn('X', -.86)): slab(pill(.125, .62) - [0, .27], .03, (LIGHT, BLACK, DIM, BLACK, BLACK, DIM, BLACK)[i*3 % 7], 0); rim(pill(.17, .71) - [0, .315], pill(.115, .60) - [0, .26], .05, GOLD, 0)
        with at(turn('Y', a + math.pi/12)): tube([(0, y + .012, r + .012) for y, r in dome[1:7]], .030, GOLD, 6)
    spire((0, 12.52, 0), .065, 1.25); cups((0, 12.98, 0), .13, .38)
    # frames for whoever is next, hung round the edge like a chime
    for i, a in enumerate(np.arange(9)*2*np.pi/9 + .35):
        with at(turn('Y', a)): empty((0, 10.7, 1.72), .15, .52, .45 + .32*((i*4) % 5))
    # the needle, ringed with shelves, with names all the way down it
    blade((0, 10.9, 0), .80, .44, .54, WHITE, bulge=.16, point=.05); blade((0, 10.8, .06), 3.0, .30, .56, GRAPHITE, cut=.3, bulge=.2)
    for i, (y, k) in enumerate([(9.95, 1.08), (7.02, .98), (6.72, .93), (4.45, .74), (4.22, .70), (2.55, .47), (2.38, .43)]): plate(OCTAGON*[.52*k, .64*k], y, y + .06, GOLD if i % 2 else GRAPHITE, .012)
    with at(move(0, 7.18, .52), turn('X', -.02)): coffin(.30, 2.45, 1, 4, 1.9)
    with at(move(0, 9.20, .46)): halo(.88, .05)
    for s in (1, -1):
        with at(move(s*.445, 8.45, -.04), turn('Y', s*math.pi/2)): names(1, 16, .46, 2.0, seed=12 + s)
        with at(move(s*.395, 5.62, -.02), turn('Y', s*math.pi/2), turn('X', .045)): cells(3, 6, .42, 1.75, .35, 30 + s, wall=PALE)
    with at(move(0, 4.55, .48), turn('X', .055)): niche(.17, 1.85, 0)
    # two long beam heads under the front of the cap
    box((0, 10.24, .62), (.78, .10, .30), GRAPHITE, .03); [head((s*.62, 10.18, 1.05), .95) for s in (1, -1)]
finish(body, fall, height=14.0)

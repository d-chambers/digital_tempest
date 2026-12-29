# The Stratus: a layer of flat cloud, very low, that is the lid of a tomb. Somebody lies on it under a sheet.
from imperion import *
body = group('body', beast)
def layer(ends, y0, y1, mat, z0=-3.1, z1=3.1, inset=.015, bevel=.05):  # a flat sheet whose sides run out in long banks, each as far as ends says
    n = len(ends); step = (z1 - z0)/n; right = []
    for i, x in enumerate(ends): a = np.linspace(-np.pi/2, np.pi/2, 9); right += [(x - step*.5 + step*.48*math.cos(b), z0 + step*(i + .5) + step*.48*math.sin(b)) for b in a]
    plate(np.array(right + [(-x, z) for x, z in right[::-1]])[::-1], y0, y1, mat, bevel, inset)
with at(parent=body):
    # the sheets of cloud, with a cold light shut in between them
    layer([3.3, 3.9, 3.5, 4.0, 3.4], .52, .70, GRAPHITE, -2.6, 2.6); layer([3.55, 4.45, 3.85, 4.6, 4.0, 3.3], .74, 1.02, WHITE); layer([3.4, 4.25, 3.65, 4.4, 3.8, 3.15], 1.02, 1.09, LIGHT, -2.98, 2.98, 0, 0); layer([3.45, 4.15, 3.75, 4.35, 3.85, 3.2], 1.10, 1.32, WHITE, -3.0, 3.0); layer([2.75, 3.25, 2.95, 3.35, 2.8], 1.32, 1.39, GRAPHITE, -2.6, 2.3); layer([2.7, 3.15, 2.85, 3.25, 2.7], 1.39, 1.58, OWN, -2.55, 2.25, .02)
    # the beds along both sides, in rows, and the names of who is in them
    for s in (1, -1):
        with lying(s*2.18, 1.59, -.22): cells(4, 3, 1.25, 3.35, .5, 40 + s, .05)
        with lying(s*3.82, 1.33, .22): names(1, 10, .82, 1.0, seed=50 + s)
        with lying(s*3.72, 1.33, -1.72): mark(.30)
    # the bier in the middle, and who lies on it
    plate(sides([(0, 2.42), (.95, 2.42), (1.18, 2.15), (1.18, -2.25), (.95, -2.52)]), 1.56, 1.76, WHITE, .04, .03); plate(sides([(0, 2.28), (.88, 2.28), (1.05, 2.08), (1.05, -2.18), (.88, -2.38)]), 1.76, 1.80, GOLD, .01); plate(sides([(0, 2.20), (.84, 2.20), (.98, 2.03), (.98, -2.12), (.84, -2.30)]), 1.80, 1.86, GRAPHITE, .015)
    with lying(0, 1.90, -1.62): halo(.80, .06)
    n, m = 190, 84; x, l = np.meshgrid(np.linspace(-1, 1, m), np.linspace(0, 1, n)); top = lambda cx, cl, sx, sl, h: h*np.sqrt(np.clip(1 - ((x*.92 - cx)/sx)**2 - ((l*4.3 - cl)/sl)**2, 0, 1)); shapes = [top(0, .48, .30, .42, .56), top(0, .72, .15, .5, .36), top(0, 1.45, .74, .62, .40), top(0, 2.0, .60, 1.05, .42), top(.26, 3.05, .26, 1.2, .33), top(-.26, 3.05, .26, 1.2, .33), top(.16, 3.96, .17, .20, .44), top(-.16, 3.96, .17, .20, .44), top(.40, 1.75, .17, .62, .46), top(-.40, 1.75, .17, .62, .46), top(0, 2.02, .36, .24, .60), top(0, 1.0, .42, .30, .40)]
    high = np.log(sum(np.exp(14*h) for h in shapes))/14 - math.log(len(shapes))/14
    for _ in range(9): high = (np.roll(high, 1, 0) + np.roll(high, -1, 0) + np.roll(high, 1, 1) + np.roll(high, -1, 1) + 4*high)/8
    for cx, cl, sx, sl, h in ((.035, .50, .05, .10, .0), (0, .62, .035, .09, .045), (.085, .52, .05, .045, -.030), (-.085, .52, .05, .045, -.030), (0, .80, .07, .025, .018)): high = high + h*np.exp(-((x*.92 - cx)/sx)**2 - ((l*4.3 - cl)/sl)**2)  # what shows of a face through the sheet
    side = np.clip(np.abs(x)*1.15 - .25, 0, 1); high = high + .045*side*np.sin(l*46 + np.abs(x)*9 + 2*np.sin(l*11)) + .030*np.clip(l - .52, 0, .3)*3*np.sin(x*26 + 3*np.sin(l*7)); edge = np.minimum(1, np.minimum(np.minimum(l, 1 - l)*18, (1 - np.abs(x))*7)); high = np.maximum(high, .02)*edge**.5; w = .90 + .035*np.sin(l*38)
    ob = mesh('sheet', np.stack([x*w, 1.87 + high, -2.08 + l*4.28], -1).reshape(-1, 3), grid(n, m, False), FACE)
    # a needle at each corner of the bier, with a light on it
    for s in (1, -1):
        for z in (2.35, -2.45): spire((s*1.42, 1.56, z), .075, 1.55); ball((s*1.42, 1.56 + 1.55*.425, z), .085, LIGHT, seg=20)
    # the prow, where whoever answers for the rest is kept, and the beam heads beside it
    plate(sides([(0, 3.72), (.62, 3.72), (.92, 3.30), (.92, 2.30)]), .62, 1.62, WHITE, .07, .06)
    with at(move(0, 1.16, 3.66), turn('X', -.06), grow(.92)): mask(broken=1, seed=5)
    with at(move(0, 1.18, 3.60), turn('X', -.06)): halo(.66, .05)
    [head((s*1.55, .85, 2.95), 1.0) for s in (1, -1)]
    for s in (1, -1): box((s*1.22, .92, 2.85), (.30, .10, .24), GRAPHITE, .03); arcade([(x, 3.075) for x in (np.arange(1.25, 2.8, .26) if s > 0 else np.arange(-2.7, -1.1, .26))], .765, .23)
finish(body, height=5.0, far=1.45, up=11, turned=-3)

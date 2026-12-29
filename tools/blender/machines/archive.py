# The Archive: a black shaft in a white shrine, with a cell for everyone it lost and frames hung up for those it expects to.
from imperion import *
body = group('body', beast)
def court(k, w=4.4, d=4.0): return sides([(0, d*k), (w*k*.55, d*k), (w*k, d*k*.55), (w*k, -d*k*.55), (w*k*.55, -d*k), (0, -d*k)])[::-1]
with at(parent=body):
    # the floor, which floats, with the light shut in between its steps
    plate(court(.93), .20, .42, GRAPHITE, .05, -.06); plate(court(1.02), .42, .66, WHITE, .06, .02); plate(court(.985), .66, .72, LIGHT, 0); plate(court(.985), .73, .88, WHITE, .05, .02); plate(court(.90), .88, .93, GOLD, .01); plate(court(.86), .93, 1.14, OWN, .05, .02); plate(court(.70), 1.14, 1.32, WHITE, .05, .02)
    # the shaft, with a line of light the whole way up and the rows of the dead behind the glass
    box((0, 5.6, -.3), (1.02, 4.35, 1.02), BLACK, .06, .92); [box((s*(1.0 - .04*k), 5.6, -.3 + t*(1.0 - .04*k)), (.07, 4.4, .07), GOLD, .02) for s in (1, -1) for t in (1, -1) for k in (1,)]; box((0, 5.0, .735), (.085, 3.6, .02), LIGHT, 0)
    for y in np.arange(2.5, 9.9, 1.05): plate(OCTAGON*[1.10, 1.10] + [0, -.3], y, y + .07, GRAPHITE, .012)
    for s in (1, -1):
        with at(move(s*.985, 6.95, -.3), turn('Y', s*math.pi/2)): niche(.46, 2.55, 4)
    for y in (1.75, 3.45, 5.15, 6.85):
        with at(move(0, y, -1.34), turn('Y', math.pi)): niche(.40, 1.42, round(y*4))
    # the walls on both sides of it, all cells outside and niches in front
    for s in (1, -1):
        box((s*2.15, 3.75, -.3), (.62, 2.45, 1.50), WHITE, .06); plate(np.array([(-.76, 1.66), (.76, 1.66), (.76, -1.66), (-.76, -1.66)]) + [s*2.15, -.3], 6.20, 6.34, GOLD, .02); plate(np.array([(-.70, 1.60), (.70, 1.60), (.70, -1.60), (-.70, -1.60)]) + [s*2.15, -.3], 6.34, 6.60, OWN, .05, .12); nave(6.56, -1.55, .95, .36, .34, 6, s*2.15)
        for i, z in enumerate((-1.28, -.30, .68)):
            for j, y in enumerate((1.62, 4.15)):
                with at(move(s*2.775, y, z), turn('Y', s*math.pi/2)): niche(.33, 1.85, 0 if (i, j) == (1, 0) else 5 + 2*i + j + s)  # one of them is still empty
        for y in (1.42, 3.86):
            with at(move(s*2.15, y, -1.81), turn('Y', math.pi)): niche(.36, 1.95, round(y*3))
        with at(move(s*2.775, 3.83, -.3), turn('Y', s*math.pi/2)): cells(18, 1, 2.75, .30, .3, 120 + s)
        with at(move(s*2.15, 1.55, 1.21)): niche(.40, 2.05, 5 + s)
        with at(move(s*2.15, 4.05, 1.21)): niche(.40, 1.95, 7 + s)
        for x in (1.62, 2.68): spire((s*x, 6.58, 1.08), .065, 1.35)
        for z in (.75, -1.35): tube(curve([(s*2.15, 6.6, z), (s*1.95, 7.7, z*.8 - .05), (s*1.02, 8.5, z*.55 - .12)]), .075, PALE, 8)  # thin arms that lean on the shaft
    # the crown: a face, a halo behind it, and one gun that speaks for it
    plate(OCTAGON*[1.25, 1.25] + [0, -.3], 9.88, 10.02, GOLD, .02); plate(OCTAGON*[1.15, 1.15] + [0, -.3], 10.02, 10.28, OWN, .05, .18); plate(OCTAGON*[.72, .72] + [0, -.3], 10.28, 10.48, WHITE, .04, .15); spire((0, 10.45, -.3), .12, 1.9); [spire((s*.80, 10.2, z), .065, 1.0) for s in (1, -1) for z in (.45, -1.05)]
    with at(move(0, 9.05, .78)): halo(1.60, .12)
    with at(move(0, 9.0, .92), turn('X', .12), grow(2.1)): mask(broken=1, seed=0)
    box((0, 7.35, .95), (.46, .34, .40), GRAPHITE, .05); head((0, 7.35, 1.75), 1.35)
    # a needle at each corner of the floor, and lines from it to the crown with empty frames on them
    for s in (1, -1):
        for z in (2.55, -2.75):
            p = np.array([s*3.35, .9, z]); spire(p, .14, 6.2); a, b = p + [0, 5.2, 0], np.array([s*.95, 9.9, z*.22 - .25]); u = np.linspace(0, 1, 20); rope = a + (b - a)*u[:, None] - np.stack([0*u, 1.9*u*(1 - u), 0*u], -1); tube(rope, .020, WIRE, 6)
            for k in (4, 8, 12, 15): empty(rope[k], .20, .66, .18)
    # those laid out before the door, under their names
    for s in (1, -1):
        for x in (.72, 1.95):
            plate(np.array([(-.46, .80), (.46, .80), (.46, -.80), (-.46, -.80)]) + [s*x, 2.18 if x < 1 else 2.05], 1.30, 1.50, WHITE, .04, .03); q = lying(s*x, 1.505, 2.18 if x < 1 else 2.05); q.__enter__(); rim(pill(.32, 1.36) - [0, .68], pill(.27, 1.26) - [0, .63], .03, GOLD, 0); names(1, 9, .46, 1.0, seed=round(130 + s*x*10)); q.__exit__(None, None, None)
    for s in (1, -1): q = lying(s*3.42, 1.145, 0); q.__enter__(); mark(.30); q.__exit__(None, None, None)
finish(body, height=12.4, up=1.0)

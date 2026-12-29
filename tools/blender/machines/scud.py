# The Scud: one small tilted blade with somebody lying along it, and its tail torn into shreds that follow it.
from imperion import *
body = group('body', beast)
def hull(z0, z1, k, thick, lift, mat, tail=0.0, n=26):  # a piece of the blade: a keel and a ridge, sharp at its edges, narrowing to nothing at the nose
    z = np.linspace(z0, z1, n); w = k*(1.22*np.sin(np.pi*np.clip((z + 3.1)/6.25, 0, 1)**.62) + .01); t = thick*np.clip((z1 - z)/2.2, .05, 1)**.7; return skin([[(a*w[i], lift + b*t[i], z[i] - tail*c*(i < 3)*(3 - i)/3) for a, b, c in ((1, 0, .2), (.62, .72, 1), (.30, 1, .1), (-.30, 1, .8), (-.62, .72, .2), (-1, 0, 1), (-.60, -.8, .3), (.60, -.8, .7))] for i in range(n)], mat, .02, 'hull')
with at(parent=body), at(move(0, 2.9, 0), turn('X', .42)):
    hull(-1.35, 3.12, 1.0, .20, -.02, WHITE, .7); hull(-1.2, 2.5, .86, .10, .14, GRAPHITE, .3); hull(-1.15, 2.42, .80, .12, .14, WHITE, .4); hull(-1.1, 2.0, .66, .16, -.18, GRAPHITE)
    # the shreds: pieces of the same blade, each further behind and more turned than the last
    for x, z, w, l, a, y, m in [(.62, -1.75, .34, .62, .10, .02, WHITE), (-.50, -1.95, .42, .80, -.06, -.04, WHITE), (.10, -2.25, .26, .72, .02, .10, OWN), (.72, -2.75, .22, .58, .22, .06, WHITE), (-.34, -3.05, .24, .62, -.18, .12, WHITE), (.30, -3.35, .16, .52, .12, -.02, GREY), (-.62, -2.75, .12, .40, -.30, .16, WHITE), (-.02, -3.95, .12, .46, -.06, .10, WHITE)]:
        with at(move(x, y, z), turn('Y', a), turn('Z', a*1.4)): plate(np.array([(.05, 1), (.75, .42), (1, -.05), (.52, -.35), (.38, -1), (-.10, -.55), (-.45, -.82), (-1, -.10), (-.62, .55)])[::-1]*[w, l], -.07, .07, m, .02, .05); box((0, 0, l*.72), (w*.28, .015, .02), LIGHT, 0)
    for x in (.42, -.42, 0): wire((x, .0, -1.3), (x*.5, .06, -3.3 + abs(x)), .014)
    # the one who lies along it
    with lying(0, .22, 1.75): coffin(.40, 2.55, 1, 6)
    with lying(0, .20, -.42): halo(.62, .05)
    for s in (1, -1):
        with at(move(s*.80, .20, .35), turn('Y', s*.10)): plate(np.array([(.22, 1.15), (.30, .2), (.22, -1.0), (-.22, -1.0), (-.22, 1.15)])[::-1]*[s, 1], 0, .06, OWN, .02)
        with lying(s*.80, .262, .05, s*.10): cells(2, 3, .30, 1.35, .5, 4 + s)
    # what it feels its way with, and the fin that turns it into the wind
    lathe((0, .02, 3.0), (0, 0, 1), [(0, .09), (.10, .05), (1.25, .012)], GOLD, 10, 0); [rod((0, .02, 3.35), (s*.30, .02, 3.05), .018, GOLD, 6, bevel=0) for s in (1, -1)]
    with at(move(0, .18, -.95)): skin([[(t*a, y, z0 + (z1 - z0)*b) for a, b in ((1, .1), (.6, 0), (-.6, 0), (-1, .1), (-1, .9), (-.6, 1), (.6, 1), (1, .9))] for y, z0, z1, t in ((0, -.75, .55, .055), (.55, -.92, .18, .05), (1.25, -1.22, -.42, .035))], OWN, .015, 'fin')
    with at(move(0, 1.18, -1.72), turn('Y', math.pi/2), move(0, 0, -.03)): halo(.34, .06)
    # its one weapon, slung beneath
    box((0, -.36, .55), (.10, .16, .55), GRAPHITE, .03); head((0, -.55, 1.0), .80)
    for s in (1, -1): [box((s*.42, -.31, -.6 + .22*i), (.24, .03, .07), PALE, .01) for i in range(7)]
finish(body, height=5.6, up=2.6, turned=-1)

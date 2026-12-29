# The Lampman: a hunting light on legs. One great searchlight for a face, two lesser ones about it, and nothing to spare for a body.
from caldian import *
walk = legs(thigh='truss', knee='lamp', foot='claws', spikes=1); top, guns, aim = turret()
DISH = lit('dish', (1, .46, .10), 1.1); CORE = lit('core', (1, .58, .20), 2.6); BULB = lit('bulb', (1, .80, .50), 10)
def searchlight(r):  # a deep drum about the origin, looking along +z, its mouth at z = .85 r
    fins = [q for k in range(6) for z in [(-.42 + .13*k)*r] for q in ((z, .94*r), (z + .01, 1.12*r), (z + .055*r, 1.12*r), (z + .06*r, .94*r))]
    lathe((0, 0, 0), (0, 0, 1), [(-1.02*r, .30*r), (-.98*r, .50*r), (-.74*r, .80*r), (-.50*r, .94*r)] + fins + [(.42*r, .98*r), (.62*r, 1.02*r), (.63*r, 1.18*r), (.85*r, 1.20*r), (.85*r, .95*r), (.30*r, .93*r)], STEEL, 44, .015)
    lathe((0, 0, -1.02*r), (0, 0, -1), [(0, .34*r), (.10*r, .34*r), (.11*r, .20*r), (.26*r, .17*r)], IRON, 20)
    # the hollow mirror, the bulb before it on its three struts, and the thick ring that holds the lens
    lathe((0, 0, 0), (0, 0, 1), [(.31*r, .92*r), (.72*r, .92*r), (.71*r, .88*r), (.56*r, .72*r), (.46*r, .52*r)], DISH, 40, 0); lathe((0, 0, 0), (0, 0, 1), [(.40*r, .52*r), (.47*r, .52*r), (.41*r, .20*r)], CORE, 36, 0); ball((0, 0, .60*r), .15*r, BULB, seg=18)
    for a in (.52, 2.62, 4.71): rod((.88*r*math.cos(a), .88*r*math.sin(a), .70*r), (.13*r*math.cos(a), .13*r*math.sin(a), .60*r), .030*r, IRON, 8)
    circle = lambda q: np.stack([q*r*np.cos(np.linspace(0, 2*np.pi, 40, endpoint=False)), q*r*np.sin(np.linspace(0, 2*np.pi, 40, endpoint=False))], -1)
    with at(move(0, 0, .84*r)): rim(circle(1.08), circle(.87), .12*r, BRASS, .02); rivets([(1.13*r*math.cos(a), 1.13*r*math.sin(a), .02*r) for a in np.arange(14)*math.pi/7], (0, 0, 1), IRON, .06*r)
    for x in (-.60, -.30, 0, .30, .60): y = .93*math.sqrt(1 - x*x); rod((x*r, -y*r, .97*r), (x*r, y*r, .97*r), .038*r, IRON, 8)
    if not opt.sprites: ball((0, 0, .70*r), .88*r, plain('lens glass', (1, .93, .82), .03, Transmission_Weight=1.0, IOR=1.12), (1, 1, .20), 40)  # a sprite keeps only light it sees directly, so there the glass is left out
    # a painted hood over the mouth, cut low like a frown
    a = np.linspace(.30, math.pi - .30, 22); arc = np.concatenate([np.stack([q*r*np.cos(b), q*r*np.sin(b)], -1) for q, b in ((1.30, a), (1.20, a[::-1]))])
    with at(move(0, 0, .02*r)): slab(arc, 1.12*r, PAINT, .03)
    for z in (.20, 1.00):
        with at(move(0, 0, z*r)): slab(np.concatenate([np.stack([q*r*np.cos(b), q*r*np.sin(b)], -1) for q, b in ((1.36, a), (1.22, a[::-1]))]), .10*r, IRON, .02)
def fork(r, w, drop):  # the yoke it swings in, with a trunnion on each side
    for s in (1, -1):
        with at(move(s*w - .085*r, 0, 0), turn('Y', math.pi/2)): slab(np.array([(-.34*r, .20*r), (-.16*r, .38*r), (.16*r, .38*r), (.34*r, .20*r), (.52*r, -drop), (-.52*r, -drop)]), .17*r, IRON, .04)
        lathe((s*(w - .10*r), 0, 0), (s, 0, 0), [(0, .24*r), (.42*r, .24*r), (.43*r, .17*r), (.52*r, .15*r)], BRASS, 24)
R, FACE = 1.62, (0, 3.45, .40)
with at(parent=top):
    # what body it has: a narrow trunk, a skull in front, the sign on its sides
    box((0, .04, -.05), (.72, .16, .80), IRON, .05); box((0, .82, -.20), (.68, .70, .68), STEEL, .08, .90)
    with at(move(0, .18, .46)): slab(arch(.52, 1.28), .16, IRON, .04); skulls([put(0, .10, .10, .92, 0, .06)], eyes=True)
    for s in (1, -1):
        with at(move(s*.66, .28, -.20), turn('Y', s*math.pi/2)): slab(arch(.44, 1.12), .08, PAINT, .03)
        with at(move(s*.74, .42, -.20), turn('Y', s*math.pi/2)): tally(.25, .74, .07, BRASS)
        rod((s*.62, .10, -.75), (s*1.55, 1.75, .10), .10, STEEL, 12)
    # the great light in its yoke
    box((0, 1.62, .15), (2.02, .16, .85), IRON, .06); rivets([(x, 1.78, z) for x in np.linspace(-1.8, 1.8, 7) for z in (-.55, .88)], (0, 1, 0), BRASS, .06)
    with at(move(*FACE)): fork(R, 1.98, 1.75)
    with at(move(*FACE), turn('X', .07)):
        searchlight(R)
        with at(move(0, 1.29*R, .42*R), turn('X', -math.pi/2)): tally(.46, 1.05, .10, BRASS)
        for s in (1, -1):  # shutters, thrown open for the hunt
            with at(move(s*1.17*R, 0, .86*R), turn('Y', s*.62)): box((s*.05, -.10, .42), (.05, .92, .42), STEEL, .03); rivets([(s*.11, y, z) for y in (-.85, -.10, .65) for z in (.14, .68)], (s, 0, 0), IRON, .06)
    skulls([put(s*1.98, 1.76, .92, .60, s*.25, .05) for s in (1, -1)], tag=True)
    # a mast behind it with a second light, and a third on an arm at its side, which search while the great one holds
    box((0, 3.4, -1.52), (.30, 1.95, .22), IRON, .05); box((0, 5.42, -.85), (.22, .16, .85), IRON, .04); box((.45, 5.42, -.10), (1.15, .15, .30), STEEL, .05); box((2.45, 1.62, .05), (.95, .13, .24), STEEL, .05); rod((.60, .50, -.30), (2.75, 1.55, .0), .08, IRON, 10)
    for x, y, r, yaw, foot in ((.45, 6.36, .80, -.10, 5.50), (2.82, 2.42, .58, .12, 1.70)):
        with at(move(x, y, -.05), turn('Y', yaw)):
            fork(r, 1.28*r, y - foot)
            with at(turn('X', .10)): searchlight(r)
    for x, h in ((-.62, 1.25), (1.52, .85)): spike((x, 5.52, -.12), (0, 1, 0), h, .08)
    # the dynamo on its back, and armoured cable to every light
    lathe((-.78, 1.05, -1.35), (1, 0, 0), [(0, .30), (.05, .56), (.30, .56), (.31, .48), (1.25, .48), (1.26, .56), (1.51, .56), (1.56, .30)], BRASS, 28); box((0, .42, -1.30), (.62, .14, .42), IRON, .04); chimney((-.62, 1.40, -1.42), .15, 1.75)
    lines = [[(.50, 1.35, -1.75), (.85, 2.10, -2.25), (.55, 3.10, -2.05), (.05, 3.52, -1.62)], [(.15, 1.50, -1.75), (.42, 3.0, -2.35), (.62, 5.0, -1.95), (.48, 6.28, -1.0)], [(.80, 1.05, -1.40), (1.65, 1.00, -1.75), (2.60, 1.60, -1.35), (2.76, 2.36, -.66)]]
    for c, thick in zip(lines, (.13, .085, .085)):
        c = curve(c, 40); tube(c, thick, IRON, 10); [lathe(c[k], c[k + 1] - c[k], [(0, thick*1.45), (.09, thick*1.45)], BRASS, 14, .01) for k in range(3, 38, 5)]
    skulls([put(0, 4.62, -1.80, .62, math.pi, .05), put(0, 3.95, -1.80, .58, math.pi + .2, .05)], tag=True); hung((-.60, 5.30, -.12), .10, .40); hung((3.25, 1.50, .05), .22, .42)
with at(parent=guns):
    lathe((-1.18, .92, -.1), (1, 0, 0), [(0, .26), (.60, .26)], STEEL, 20); box((-1.18, .84, -.05), (.24, .42, .60), IRON, .06); box((-1.18, 1.31, -.05), (.28, .07, .62), PAINT, .03); cannon((-1.18, 1.05, .50), .125, 2.0, 2); cannon((-1.18, .66, .50), .125, 1.65, 2)
show(dict(legs=walk, turret=aim), height=13)

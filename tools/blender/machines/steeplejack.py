# The Steeplejack: a steeple laid on its side and levelled at the enemy, on legs made of ladders.
from caldian import *
walk = legs(hips='lamp', thigh='truss', knee='spur', shin='truss', foot='claws', spikes=0); top, guns, aim = turret()
def vane(c, a):  # a weathercock with the sign for a bird
    with at(move(*c), turn('Y', a)):
        rod((0, -.6, 0), (0, .35, 0), .045, IRON, 8); rod((-1.05, 0, 0), (.95, 0, 0), .05, BRASS, 8); slab([(.85, -.20), (1.45, 0), (.85, .20)], .06, BRASS, .015); slab([(-1.45, -.28), (-.85, -.07), (-.85, .07), (-1.45, .28), (-1.20, 0)], .06, BRASS, .015)
        with at(move(0, .12, -.04)): tally(.34, .92, .09, BRASS)
with at(parent=top):
    # the cab: a chantry no wider than one man, lit in front and at the sides
    box((0, .02, 0), (1.05, .16, 1.20), IRON, .06); box((0, .92, -.10), (1.08, .78, 1.25), STEEL, .08); box((0, 1.76, -.10), (1.24, .10, 1.42), IRON, .04)
    with at(move(0, .20, 1.14)):
        slab(arch(.98, 1.95), .16, IRON, .05)
        with at(move(0, .12, .16)): window(.52, 1.30, 1)
    skulls([put(0, 1.62, 1.42, .62, 0, .05)], helmet=True, eyes=True); skulls([put(s*.86, .55, 1.12, .46, s*.15, .05) for s in (1, -1)], tag=True)
    for s in (1, -1):
        with at(move(s*1.07, .30, -.45), turn('Y', s*math.pi/2)): window(.28, .95)
        with at(move(s*1.10, .28, .42), turn('Y', s*math.pi/2)):
            slab(arch(.36, 1.15), .07, PAINT, .03)
            with at(move(0, .16, .05)): tally(.21, .74, .07, BRASS)
        for z in (-1.28, 1.08): pinnacle((s*1.12, 1.80, z), .13, 1.35)
        for k in range(3): r_ = .34 + .06*k; a = np.linspace(0, 2*np.pi, 30); tube(np.stack([np.full(30, s*(1.18 + .05*k)), .55 + r_*np.sin(a), -.98 + r_*np.cos(a)], -1), .045, BONE if k == 1 else IRON, 8)  # coils of rope
    # small arms, a stove pipe, lamps
    lens((1.32, .55, .75), .24, 1.15); box((1.32, .55, .45), (.24, .30, .36), IRON, .05); box((-1.38, .60, .35), (.26, .34, .50), STEEL, .05); [cannon((-1.38, y, .80), .10, 1.45, 2) for y in (.45, .75)]
    chimney((-1.25, 1.0, -1.55), .17, 2.35); votive((-.95, 1.90, .35), .40); votive((.95, 1.90, .25), .34); chain((-1.2, 1.7, 1.2), (1.2, 1.7, 1.2), .28, .045)
    # the cradle the gun lies in
    for s in (1, -1): box((s*.98, 2.05, -.25), (.12, .55, .62), STEEL, .05, .8); lathe((s*.86, 2.32, -.30), (s, 0, 0), [(0, .34), (.28, .34), (.34, .22)], BRASS, 24)
with at(parent=guns):
    with at(move(0, 2.35, -.4), turn('X', -.26)):
        with at(turn('X', math.pi/2)):  # in here y runs along the barrel and -z is the side the sky sees
            box((0, -.65, 0), (.80, 1.55, .74), STEEL, .07); box((0, -2.20, 0), (.98, .16, .92), IRON, .05); box((0, .92, 0), (.96, .09, .90), BRASS, .03); box((0, 1.80, 0), (.60, .85, .60), STEEL, .06); box((0, 2.68, 0), (.76, .08, .76), IRON, .03)
            for a in np.arange(4)*math.pi/2:  # belfry openings all round, and the owner's colour between the buttresses
                with at(turn('Y', a)):
                    with at(move(0, 1.12, .58)): slab(arch(.32, 1.25), .03, GLASS, 0); rim(arch(.42, 1.44), arch(.31, 1.23), .10, IRON, .02); [box((0, y, .05), (.31, .03, .05), IRON, .01) for y in (.25, .52, .79)]
                    pinnacle((.86, 1.0, .80), .16, 1.55); pinnacle((.58, 2.72, .58), .10, 1.05)
            for x in (1, -1):
                for z in (1, -1): box((x*.84, -.72, z*.78), (.15, 1.48, .15), IRON, .04)
                with at(turn('Y', x*math.pi/2), move(0, -1.95, .78)): slab(arch(.50, 2.55), .09, PAINT, .03); rim(arch(.60, 2.72), arch(.48, 2.46), .15, IRON, .02)
            # its roof: slates in the owner's colour under the sign
            with at(turn('Y', math.pi)):
                for x in (1, -1):
                    with at(move(x*.42, -.68, .90), turn('Y', x*.52)): box((0, 0, 0), (.50, 1.46, .07), PAINT, .03); rivets([(x*.40, y, .07) for y in np.linspace(-1.3, 1.3, 7)], (0, 0, 1), IRON, .055)
                rod((0, -2.20, 1.12), (0, .86, 1.12), .09, IRON, 10); [spike((0, y, 1.14), (0, -.25, 1), .42, .06) for y in np.linspace(-2.0, .6, 6)]
                for x in (1, -1):
                    with at(move(x*.44, -1.30, .97), turn('Y', x*.52)): tally(.26, 1.10, .09, BRASS)
            with at(turn('Y', math.pi/8)):
                lathe((0, 2.74, 0), (0, 1, 0), [(0, .72), (.12, .78), (.18, .70), (2.80, .30)], PAINT, 8, .03)
                for a in np.arange(8)*math.pi/4: e = np.array([math.cos(a), 0, math.sin(a)]); rod(e*.71 + [0, 2.9, 0], e*.31 + [0, 5.52, 0], .04, IRON, 6); [spike(e*(.66 - .10*k) + [0, 3.20 + .60*k, 0], e + np.array([0, .7, 0]), .30, .05) for k in range(4)]
            lathe((0, 2.8, 0), (0, 1, 0), [(0, .24), (2.70, .24), (2.71, .42), (2.90, .42), (2.91, .27), (3.45, .26), (3.46, .36), (3.58, .36), (3.59, .25), (4.1, .24), (4.11, .34), (4.23, .34), (4.24, .235), (4.95, .23), (4.97, .42), (5.65, .46), (5.72, .40), (5.72, .20), (5.4, .19)], STEEL, 32); lathe((0, 8.30, 0), (0, 1, 0), [(0, .19), (.02, .19)], BORE, 20, 0)
            crown((0, 7.80, 0), .42, 8, .55, (0, 1, 0), .55, .055)
        for x in (-.16, .16): rod((x, -.62, 2.9), (x, -.50, 7.6), .035, IRON, 6)  # a ladder along the underside
        [rod((-.16, -.62 + .12*k/13, 2.9 + .36*k), (.16, -.62 + .12*k/13, 2.9 + .36*k), .028, IRON, 6) for k in range(13)]
        # a mast with stays, for a barrel this long would bend
        rod((0, .6, -1.85), (0, 2.35, -2.0), .09, IRON, 10); [rod((0, 2.25, -1.99), t, .035, STEEL, 6) for t in ((0, .62, 3.4), (0, .38, 6.2), (.80, .80, -2.2), (-.80, .80, -2.2))]
        with at(move(0, 2.90, -2.02), turn('X', .26)): vane((0, 0, 0), .45)
    # the plumb bob that gives it its aim, and two who fell
    chain((0, 3.75, 6.05), (0, 2.05, 6.05), 0, .055); lathe((0, 2.05, 6.05), (0, -1, 0), [(0, .08), (.06, .20), (.14, .20), (.20, .12), (.34, .36), (.72, .42), (1.35, .05), (1.42, .02)], BRASS, 28)
    hung((.10, 3.05, 3.9), 1.05, .56); hung((-.12, 3.25, 4.75), .55, .50)
show(dict(legs=walk, turret=aim), height=14.1, aside=.6)

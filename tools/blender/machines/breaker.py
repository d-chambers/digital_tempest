# The Breaker: a crypt door that walks. A skull holds the knocker, a gargoyle keeps the lintel, and the ram does the knocking.
from caldian import *
walk = legs(hips='fauld', thigh='arch', knee='stud', shin='greave', foot='block', spikes=2); top, guns, aim = turret()
PALE = metal('pale', (.36, .35, .32), .40, .42, metallic=.55, bright=(.72, .70, .64))  # the great skull, handled by many
D = .35  # the door stands a little to one side, to leave room for the ram
with at(parent=top):
    box((0, .10, -.2), (1.75, .40, 1.75), IRON, .10); box((0, 1.55, -.45), (2.15, 1.25, 1.65), STEEL, .12)
    # the door: a stone-heavy arch, two painted leaves with iron straps, and teeth below
    with at(move(D, -1.30, 2.20)):
        slab(arch(2.62, 5.75, sharp=1.05), .55, IRON, .08); rim(arch(2.72, 5.92, sharp=1.05), arch(2.20, 5.10, sharp=1.05) + [0, .18], .86, STEEL, .07)
        rim(arch(2.24, 5.20, sharp=1.05) + [0, .14], arch(2.06, 4.88, sharp=1.05) + [0, .26], .74, BRASS, .03); slab(arch(2.08, 4.92, sharp=1.05) + [0, .24], .64, PAINT, .04); box((0, 2.62, .66), (.09, 2.42, .07), IRON, .02)
        for y, w in ((.85, 1.98), (3.62, 1.62)):
            for s in (1, -1): box((s*(w/2 + .08), y, .70), (w/2, .17, .08), IRON, .04); rivets([(s*x, y, .78) for x in np.arange(.35, w, .36)], (0, 0, 1), BRASS, .065); lathe((s*w, y - .32, .66), (0, 1, 0), [(0, .13), (.64, .13)], STEEL, 14)
        rivets([(s*2.44, y, .86) for s in (1, -1) for y in np.arange(.35, 2.9, .48)], (0, 0, 1), IRON, .095); [spike((x, .02, .45), (0, -1, .10), .85, .15, STEEL) for x in np.linspace(-2.1, 2.1, 7)]
        for s in (1, -1):
            for k in range(5): a = .22 + .19*k; p = arch(2.78, 6.0, 40, 1.05)[2 + int(39*a)]; spike((s*p[0], p[1], .45), (s*math.cos(a*1.5), math.sin(a*1.5) + .3, 0), .62, .10)
            with at(move(s*1.22, 4.02, .60)): window(.20, .62)
            with at(move(s*1.36, 1.22, .66)): tally(.34, 1.02, .10, BRASS)
        # the knocker
        lathe((0, 2.35, .60), (0, 0, 1), [(0, 1.42), (.14, 1.42), (.20, 1.30)], IRON, 40); rivets([(1.32*math.cos(a), 2.35 + 1.32*math.sin(a), .76) for a in np.arange(16)*math.pi/8], (0, 0, 1), BRASS, .07)
        skulls([put(0, 1.12, .92, 2.50, 0, .06)], PALE); [ball((s*.375, 2.30, 1.62), .15, EMBER, seg=14) for s in (1, -1)]; a = np.linspace(0, 2*np.pi, 40); tube(np.stack([.72*np.sin(a), .86 + .74*np.cos(a), 2.0 + .16*np.cos(a)], -1), .13, BRASS, 14); ball((0, .10, 1.86), .24, BRASS, seg=16)
    # shoulders: plates that lap downwards, with spikes and the last to try the door
    box((0, 2.95, -.35), (2.95, .30, .95), IRON, .10)
    for s, x0 in ((1, 2.95), (-1, 3.30)):
        for k in range(3):
            with at(move(s*(x0 + .34*k), 3.45 - .36*k, -.40), turn('Z', -s*(.30 + .22*k))): box((0, 0, 0), (.88 - .10*k, .13, 1.36 + .07*k), (PAINT, STEEL, PAINT)[k], .06); rivets([(s*(.76 - .10*k), .13, z) for z in np.linspace(-1.15, 1.15, 6)], (0, 1, 0), IRON, .07)
        with at(move(s*x0, 3.58, -.40), turn('Z', -s*.30), turn('Y', s*math.pi/2), turn('X', -math.pi/2), move(0, -.66, 0)): tally(.42, 1.25, .10, BRASS)
        for z in (-1.45, .65): spike((s*(x0 - .55), 3.62, z), (-s*.05, 1, .1), 1.45, .10); skulls([put(s*(x0 - .57), 3.92, z + .04, .64, s*.3, .05, s*.08)], tag=True)
    # niches down both sides, for those the door has shut on
    for s in (1, -1):
        for z in (-1.55, -.45):
            with at(move(s*2.12, .45, z), turn('Y', s*math.pi/2)): slab(arch(.46, 1.75), .05, BORE, 0); rim(arch(.56, 1.92), arch(.44, 1.70), .24, STEEL, .03); skulls([put(0, .10, -.02, .80, 0, .06)], tag=True)
        rivets([(s*2.15, y, z) for y in (.45, 1.35, 2.25) for z in (-2.0, -1.0, .10)], (s, 0, 0), IRON, .08)
    # the furnace behind the door
    lathe((0, 2.05, -1.2), (0, 0, -1), [(0, 1.42), (.30, 1.42), (.31, 1.50), (.50, 1.50), (.51, 1.42), (1.20, 1.42), (1.21, 1.50), (1.40, 1.50), (1.41, 1.40), (1.80, 1.22), (2.05, .85)], IRON, 40); rivets([(1.50*math.cos(a), 2.05 + 1.50*math.sin(a), z) for z in (-1.60, -2.50) for a in np.arange(20)*math.pi/10], (0, 0, -1), BRASS, .055)
    with at(move(0, 1.10, -3.12), turn('Y', math.pi)): slab(arch(.62, 1.55), .22, EMBER, 0); rim(arch(.80, 1.85) - [0, .10], arch(.60, 1.52), .40, STEEL, .04); [box((x, .62, .30), (.05, .72, .05), IRON, .01) for x in (-.40, -.13, .13, .40)]
    for s in (1, -1): chimney((s*.90, 2.6, -2.25), .27, 2.35); chain((s*1.7, 3.1, -1.4), (s*.35, 2.55, -3.1), .40, .06)
    # the keeper of the door
    box((D, 3.42, .85), (.85, .20, .95), STEEL, .06); keep = (move(D, 3.60, .72), grow(1.30)); copies(gargoyle(), [np.linalg.multi_dot(keep)])
    with at(*keep): gun_mouth()
    votive((-1.05, 3.28, .55), .46); votive((1.75, 3.30, .50), .38); hung((2.75, .55, 1.5), .45, .60); hung((2.35, .35, 1.55), .85, .50)
    # four barrels on the right shoulder
    lathe((2.05, 1.95, -.1), (1, 0, 0), [(0, .72), (1.30, .72)], IRON, 28); box((3.76, 2.05, .10), (.62, .62, 1.05), STEEL, .08); box((3.76, 1.22, .05), (.50, .24, .85), IRON, .06); [cannon((3.76 + x, 2.05 + y, 1.05), .20, 2.10, 2) for x in (-.29, .29) for y in (-.29, .29)]
    # the house of the ram
    lathe((-2.05, 1.35, -.3), (-1, 0, 0), [(0, .95), (.75, .95)], IRON, 32); lathe((-3.70, 1.30, -2.05), (0, 0, 1), [(0, .72), (.12, .98), (3.25, .98), (3.30, .80)], STEEL, 8, .06)
    for z in (-1.75, -.35, .85): lathe((-3.70, 1.30, z), (0, 0, 1), [(0, 1.02), (.02, 1.12), (.28, 1.12), (.30, 1.02)], BRASS if z == -.35 else IRON, 8, .03)
    box((-3.70, 2.28, -.45), (.40, .08, 1.0), PAINT, .03); lathe((-3.70, 1.30, -2.45), (0, 0, 1), [(0, .30), (.08, .50), (.45, .50)], IRON, 24)
with at(parent=guns):
    lathe((-3.70, 1.30, .6), (0, 0, 1), [(0, .46), (2.95, .46)], BRASS, 28); [rod((-3.70 + x, 1.30 + y, .8), (-3.70 + x, 1.30 + y, 3.5), .11, STEEL, 12) for x, y in ((.62, .30), (-.62, .30), (0, -.70))]
    lathe((-3.70, 1.30, 3.20), (0, 0, 1), [(0, .55), (.10, 1.02), (.25, 1.12), (1.05, 1.18), (1.18, 1.06), (1.20, .90)], STEEL, 8, .05); lathe((-3.70, 1.30, 3.42), (0, 0, 1), [(0, 1.16), (.02, 1.24), (.24, 1.24), (.26, 1.16)], IRON, 8, .03)
    [mesh('stud', np.array([(-.25, -.25, 0), (.25, -.25, 0), (.25, .25, 0), (-.25, .25, 0), (0, 0, .50 if x or y else .85)]) + [-3.70 + x*.54, 1.30 + y*.54, 4.36], [(3, 2, 1, 0), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], STEEL, bevel=.02, solid=True) for x in (-1, 0, 1) for y in (-1, 0, 1)]
    skulls([put(-3.70, 2.36, 3.62, .80, 0, .10)], tag=True)
show(dict(legs=walk, turret=aim), height=13.3)

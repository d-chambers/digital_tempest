# Ram Hollis, door opener: nine days behind an iron door, and the only one of six to come out.
from people import *
P = Person(.76, 1.0, .85, .72, (.05, .85, .10), {'nose-hump-incr': .7, 'nose-scale-horiz-incr': .55, 'nose-trans-in': .4, 'chin-width-incr': .8, 'chin-prominent-incr': .5, 'head-square': .8, 'x-cheek-bones-incr': .6, 'x-cheek-volume-decr': .5, 'x-eye-bag-incr': .8, 'measure-neck-circ-incr': .9, 'x-ear-wing-incr': .5, 'mouth-scale-horiz-incr': .3, 'mouth-angles-down': .5, 'x-eye-height2-decr': .4},
    'middleage_caucasian_male', 'grey', mood={'eyebrows-*-down': .75, 'mouth-compression': .5, 'eye-*-slit': .3}, sweat=.5, grime=.6, stubble=.75, scars=[((.80, 1.10), (.34, .20), .034), ((.42, -.10), (.60, -1.05), .040), ((-.70, .80), (-.22, 1.05), .026), ((-.10, -1.30), (.12, -.86), .024)])
DARK = strand(.80, .3, odd=.4); WOOL = cloth('wool', (.10, .078, .055), 80); CANVAS = cloth('canvas', (.16, .062, .022)); GLOVE = leather('wraps', (.20, .13, .080), .2)
P.brows(DARK, 700, thick=.062, wild=.18); P.hair(DARK, 9000, lambda p: smoothstep(p[..., 2], -.85, -.6)*(1 - smoothstep(p[..., 1], -.55, -.35))*smoothstep(p[..., 1], -1.4, -1.1)*(1 - .95*np.exp(-((p[..., 0]/.32)**2 + ((p[..., 1] + .72)/.10)**2)**2)), lambda p, n: np.stack([0*p[:, 0], -1 + 0*p[:, 0], .2 + 0*p[:, 0]], -1), .045, lift=1.2, messy=.35, steps=3, thick=.0055)
P.wear(CANVAS, -2.05, .25, .12, .10)
with P.on('spine01'):
    for k in range(3): loop(-1.62 - .20*k, -.60, .84 + .08*k, .90 + .08*k, .16, WOOL, .22)
    for s in (1, -1):  # plates on his shoulders, the owner's colour worn off their edges
        for k in range(3): lathe((s*(1.70 + .42*k), -2.80 - .26*k - .06*k*k, -.70), (s*1, .75 - .30*k, 0), [(-.05, 1.42 - .02*k), (.20, 1.35 - .03*k), (.42, 1.12 - .03*k), (.47, 1.05), (.47, .8), (.3, .7)], (PAINT, STEEL)[k % 2], 48, .03)
        for k in range(3): spike((s*(1.95 + .5*k), -1.85 - .40*k, -.7), (s*(.45 + .2*k), 1, 0), .75, .08)
        chain((s*.75, -2.3, .75), (s*2.0, -2.75, .55), .30, .07)
P.face(.30, .07, -.05); P.look(-.14, .0)
hands = [P.reach(side, (s*1.20, -2.02, 1.35), (s*1, -1, -.5), (-s*.10, .30, .95), (0, -1, .15), 1.25, thumb=.35) for side, s in (('L', 1), ('R', -1))]
with at(move(0, -2.36, 1.95), turn('X', -.05)):  # the iron door, and the nine days he scratched in it
    slab([(-2.35, -4.5), (2.35, -4.5), (2.35, 0), (-2.35, 0)], .22, PAINT, .03)
    for s in (1, -1): slab([(s*x, y) for x, y in ((2.36, -4.5), (2.36, .02), (2.02, .02), (2.02, -4.5))][::s], .30, STEEL, .02)
    slab([(-2.36, -.32), (2.36, -.32), (2.36, .03), (-2.36, .03)], .31, STEEL, .02); rivets([(x, -.15, .31) for x in np.linspace(-2.2, 2.2, 15)], (0, 0, 1), IRON, .06); rivets([(s*2.19, y, .30) for s in (1, -1) for y in np.linspace(-.6, -3, 7)], (0, 0, 1), IRON, .06)
    BARE = plain('scratch', (.50, .40, .30), .45, Metallic=.6)
    for k in range(9): x = -1.12 + .20*(k % 5) + 1.30*(k // 5); rod((x + .02*(k % 3), -.58 - .03*(k % 2), .226), (x - .03, -1.42 + .05*(k % 3), .226), .024, BARE, 5)
    rod((-1.25, -1.28, .228), (-.18, -.72, .228), .024, BARE, 5); skulls([put(1.55, -1.62, .22, .80, -.05, -.02, .06)], tag=True)
ring(); works(seed=11); sitting(P=P)

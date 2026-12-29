# Mother Dorcas, keeper of the great stove: a hot meal for all forty children from Meridian.
from people import *
P = Person(.80, 0.0, .55, .92, (.05, .85, .10), {'head-fat-incr': .7, 'head-round': .7, 'x-cheek-volume-incr': .7, 'neck-double-incr': .8, 'nose-scale-horiz-incr': .6, 'nose-point-width-incr': .6, 'nose-point-up': .3, 'x-eye-bag-incr': .6, 'mouth-laugh-lines-in': .7, 'mouth-dimples-in': .5, 'chin-width-incr': .4},
    'old_caucasian_female', 'brown', mood={'mouth-corner-puller': .55, 'eye-*-slit': .4, 'eyebrows-*-inner-up': .25}, sweat=.4, grime=.45, tone=(1.0, .86, .78))
GREY = strand(.10, .2, odd=.4); BROW = strand(.28, .3); RED = cloth('red', (.42, .035, .022), worn=.55); WOOL = cloth('wool', (.13, .085, .055)); LINEN = cloth('linen', (.55, .47, .36), worn=.7); APRON = leather('apron', (.12, .060, .030), .6)
EDGE = lambda a: .56 - .165*np.exp(-(a/.95)**2) + .20*smoothstep(np.abs(a), 1.7, 2.7)
P.brows(BROW, 600, thick=.045)
P.hair(GREY, 1500, P.below(EDGE, -.02, .035), lambda p, n: np.stack([.9*np.sign(p[:, 0]), .55 - 1.2*np.abs(p[:, 0]), -.55 + 0*p[:, 0]], -1), .22, lift=.15, messy=.12)
P.hair(GREY, 160, lambda p: P.below(EDGE, .0, .05)(p)*(np.abs(p[..., 0]) > .45)*(p[..., 2] > -.8), lambda p, n: np.stack([.1*np.sign(p[:, 0]), -1 + 0*p[:, 0], .25 + 0*p[:, 0]], -1), .95, lift=.6, down=.4, messy=.25, curl=.35)
with P.on('head'):  # a red kerchief, knotted on top
    P.shell(RED, EDGE, lambda a, t: .085 + .022*np.sin(9*a + 7*t) + .018*np.sin(17*a - 9*t) + .05*smoothstep(t, .85, 1), thick=.045)
    with at(move(.12, 1.14, .30), turn('X', .25), turn('Z', -.25), grow(.72)):
        ball((0, 0, 0), .17, RED, (1.2, .9, .9))
        for s in (1, -1): tube(curve([(s*.05, 0, 0), (s*.30, .08, .06), (s*.50, -.06, .05), (s*.66, -.26, .0)]), curve([(.09, 0, 0), (.15, 0, 0), (.13, 0, 0), (.03, 0, 0)])[:, 0], RED, 12)
P.wear(WOOL, -1.95, .75, .12, .10)
P.wear(LINEN, only=lambda x, y, z: y < -1.62 - .55*max(0, z) and y > -2.35 - .9*max(0, z + .2)*max(0, 1 - abs(x)/1.6), thick=.24, folds=.07, fine=2)
P.wear(APRON, only=lambda x, y, z: (abs(x) < 1.12 and y < -2.75 and z > -.6) or (abs(abs(x) - .88) < .16 and y < -1.3), thick=.38, folds=.03, fine=2)
with P.on('spine01'):
    skulls([put(0, -3.35, 1.42, .42, 0, -.15)], tag=True); chain((-.72, -2.75, 1.22), (.72, -2.75, 1.22), .42, .05); rivets([(s*.80, -2.92, 1.42) for s in (1, -1)], (0, .2, 1), BRASS, .11)
P.face(.16, .07, .10); hand = P.reach('L', (1.55, -2.35, 1.30), (1, -.9, -.1), (-.35, .80, .30), (-.45, -.15, .9), 1.3, thumb=.7); P.reach('R', (-3.0, -5.0, .8), (-.6, -1, -.4), (0, -1, .2), (1, 0, 0), .5); P.look(-.06, .02)
u = unit(hand['along'] + [0, 0, 0]); u = u if u[1] > 0 else -u; u = unit(u*.25 + [-.02, .9, 0])
with P.on('wrist.L'):  # the ladle
    c = hand['at']; tube(curve([c - u*1.6, c, c + u*.9, c + u*1.25 + [-.05, 0, .10]], 30), .055, STEEL, 12)
    with at(move(*(c + u*1.42 + [-.12, 0, .30])), turn('X', .55)): lathe((0, 0, 0), (0, 1, 0), [(-.30, .02), (-.27, .20), (-.16, .33), (0, .40), (.03, .41), (.02, .37), (-.14, .29), (-.23, .15), (-.25, .01)], STEEL, 40, .01)
ring(); works(seed=31, lights=12); sitting(P=P, below=420, strength=.85)

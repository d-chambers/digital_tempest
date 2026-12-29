# Brother Wick, mine lamplighter: something has blown his lamp out thirty nights running.
from people import *
P = Person(.70, 1.0, .75, .50, (.05, .90, .05), {'x-cheek-volume-decr': .6, 'x-cheek-bones-incr': .5, 'x-eye-bag-incr': .9, 'nose-scale-vert-incr': .5, 'nose-hump-incr': .8, 'nose-scale-horiz-incr': .5, 'head-square': .6, 'head-scale-vert-incr': .3, 'chin-width-incr': .7, 'chin-bones-incr': .7, 'chin-prominent-incr': .5, 'forehead-temple-decr': .3, 'x-eye-push1-in': .7},
    'middleage_caucasian_male', 'ice', mood={'eyebrows-*-down': .45, 'eye-*-slit': .10, 'mouth-depression': .25}, sweat=.45, grime=1.0, coarse=.8, tone=(.92, .80, .74), stubble=.8, bright=2.0, scars=[((-.62, .42), (-.30, -.38), .03)])
FUR = strand(.62, .35, odd=.5, rough=.45); BROW = strand(.75, .2); COAT = leather('hide', (.085, .055, .035), .2); WOOL = cloth('wool', (.10, .085, .070), 70)
P.brows(BROW, 700, up=-.03, thick=.062, long=.13, wild=.45)
TOP = P.within(P.HAIRLINE)  # a monk's crown: shaved on top, with a ragged ring round it
P.hair(BROW, 6500, lambda p: TOP(p)*(1 - smoothstep(p[..., 1], .62, .86)), lambda p, n: np.stack([.3*np.sign(p[:, 0]), -1 + 0*p[:, 0], .1 + 0*p[:, 0]], -1), .24, lift=.6, messy=.5, curl=.3)
MOUTH = lambda p: 1 - np.exp(-((p[..., 0]/.27)**2 + ((p[..., 1] + .76)/.085)**2)**2); JAW = lambda p: -.66 + .75*np.clip(np.abs(p[..., 0]) - .34, 0, 1)
P.hair(BROW, 10500, lambda p: smoothstep(p[..., 2], -.95, -.6)*(1 - smoothstep(p[..., 1], JAW(p), JAW(p) + .16))*smoothstep(p[..., 1], -1.62, -1.35)*MOUTH(p), lambda p, n: np.stack([.25*p[:, 0], -1 + 0*p[:, 0], .30 + 0*p[:, 0]], -1), lambda p: .22 + .50*smoothstep(p[:, 1], -.8, -1.25), lift=.55, down=.5, messy=.32, curl=.35, thick=.006)
P.hair(BROW, 1500, lambda p: (p[..., 2] > -.3)*(np.abs(p[..., 0]) < .42)*smoothstep(p[..., 1], -.72, -.68)*(1 - smoothstep(p[..., 1], -.57, -.51)), lambda p, n: np.stack([1.2*np.sign(p[:, 0]), -.8 + 0*p[:, 0], .2 + 0*p[:, 0]], -1), .22, lift=.3, down=.3, messy=.3)
P.wear(WOOL, -1.9, .1, .10, .06); coat = P.wear(COAT, -1.75, .2, .22, .16)
with P.on('spine01'):  # the shaggy hood, thrown back round his neck
    fur = [loop(-1.62 - .12*k, -.60, .98 + .12*k, .82 + .10*k, .26, COAT, .30) for k in range(2)]
with P.on('spine01'): chain((-1.5, -2.25, .62), (1.45, -2.25, .62), .75, .075); skulls([put(0, -3.62, 1.05, .62, 0, -.15)], tag=True); votive((-1.62, -1.95, .10), .36)
P.face(-.22, .08, .07); hand = P.reach('L', (1.62, -1.72, 1.35), (1, -.8, -.2), (-.30, .85, .30), (-.15, -.30, 1), 1.25, thumb=.8); P.reach('R', (-3.0, -5.0, .8), (-.6, -1, -.4), (0, -1, .2), (1, 0, 0), .5); P.look(.10, -.03)
c = hand['at'] + [0, -1.12, .1]; FIRE = lit('fire', (1, .50, .13), 26); PANE = plain('pane', (1, .85, .6), .05, Transmission_Weight=1.0, IOR=1.05)
with P.on('wrist.L'):
    with at(move(*c), grow(.74)):
        tube(curve([(-.42, .62, 0), (-.40, 1.10, 0), (0, 1.48, 0), (.40, 1.10, 0), (.42, .62, 0)], 30), .038, IRON, 10)
        lathe((0, 0, 0), (0, 1, 0), [(.45, .46), (.52, .52), (.58, .50), (.80, .22), (.90, .20), (.92, .12), (1.0, .05)], BRASS, 40, .015); lathe((0, 0, 0), (0, 1, 0), [(-.86, .50), (-.80, .54), (-.68, .54), (-.62, .46), (-.58, .30)], BRASS, 40, .015)
        [rod((.45*math.cos(a), -.66, .45*math.sin(a)), (.45*math.cos(a), .48, .45*math.sin(a)), .032, BRASS, 10) for a in np.arange(6)*math.pi/3]; lathe((0, 0, 0), (0, 1, 0), [(-.60, .37), (.46, .37)], PANE, 32, 0); lathe((0, 0, 0), (0, 1, 0), [(-.58, .15), (-.25, .14)], plain('wax', (.75, .62, .42), .5, Subsurface_Weight=.4), 20, .02); lathe((0, 0, 0), (0, 1, 0), [(-.22, .02), (-.14, .075), (-.04, .070), (.10, .035), (.24, .004)], FIRE, 16, 0)
lamp('POINT', c + [0, 0, .50], (0, 0, 0), 95, (1, .50, .16)).data.shadow_soft_size = .18
ring(); works(seed=6, lights=5); sitting(P=P, strength=.62, key=(.80, .86, 1.0), rimc=(1, .48, .2))

# Ansgar Pell, steeplejack: he photographs the sky from steeples and describes each picture to his blind father.
from people import *
P = Person(.60, 1.0, .55, .35, (.03, .94, .03), {'nose-scale-vert-incr': .5, 'nose-hump-incr': .4, 'nose-scale-horiz-decr': .2, 'x-cheek-volume-decr': .6, 'x-cheek-bones-incr': .5, 'chin-prominent-incr': .5, 'head-scale-vert-incr': .4, 'x-eye-bag-incr': .6, 'chin-cleft-incr': .4, 'x-ear-wing-incr': .3},
    'young_caucasian_male', 'blue', mood={'eye-*-slit': .15, 'eyebrows-*-inner-up': .2, 'mouth-corner-puller': .2}, sweat=.3, grime=.6, tone=(1.0, .86, .78), stubble=.4, bright=1.9)
BLOND = strand(.22, .55, odd=.4); KNIT = cloth('knit', (.20, .32, .40), 64, worn=.6); COAT = leather('coat', (.10, .080, .055), .3); WOOL = cloth('wool', (.30, .27, .21), 80, worn=.6); ROPE = cloth('rope', (.48, .37, .21), worn=.5); STRAP = leather('strap', (.055, .032, .020), .8); LENS = plain('lens', (.012, .02, .03), .02, Coat_Weight=1.0, Coat_Roughness=.0)
P.brows(BLOND, 700, thick=.055)
P.hair(BLOND, 5200, lambda p: smoothstep(p[..., 2], -.75, -.45)*(1 - smoothstep(p[..., 1], -.62 + .55*np.clip(np.abs(p[..., 0]) - .30, 0, 1), -.42 + .55*np.clip(np.abs(p[..., 0]) - .30, 0, 1)))*smoothstep(p[..., 1], -1.45, -1.15)*(1 - .95*np.exp(-((p[..., 0]/.30)**2 + ((p[..., 1] + .72)/.10)**2)**2)), lambda p, n: np.stack([.25*p[:, 0], -1 + 0*p[:, 0], .30 + 0*p[:, 0]], -1), .20, lift=.9, messy=.32, curl=.3, steps=5)
P.hair(BLOND, 1500, lambda p: (np.abs(p[..., 0]) > .5)*smoothstep(p[..., 1], .0, .15)*(p[..., 1] < .7)*(p[..., 2] < -.35), lambda p, n: np.stack([.2*np.sign(p[:, 0]), -1 + 0*p[:, 0], -.1 + 0*p[:, 0]], -1), .5, lift=.5, messy=.3, curl=.4)
with P.on('head'):
    rib = lambda a: .018*np.abs(np.sin(32*a)); lowest = lambda a: .54 - .170*np.exp(-(a/1.0)**2) + .13*smoothstep(np.abs(a), 1.8, 2.8)
    P.shell(KNIT, lowest, lambda a, t: .10 + rib(a) + .16*(1 - smoothstep(t, 0, .45)), n=(56, 640)); P.shell(KNIT, lambda a: lowest(a) + .012, lambda a, t: .175 + rib(a) + .03*np.sin(math.pi*np.clip((t - .70)/.30, 0, 1)), start=.70, n=(14, 640), thick=.08)
P.wear(WOOL, -1.7, .0, .12, .05); P.wear(COAT, -2.1, 1.1, .24, .12)
with P.on('spine01'):
    for k in range(3): loop(-1.48 - .20*k, -.62 + .02*k, .68 + .08*k, .76 + .08*k, .16, WOOL, .22)
    for k in range(4): rope(curve([(-1.35 - .07*k, -1.72 - .02*k, -1.4), (-1.32 - .10*k, -1.52 - .05*k, -.55), (-1.05 - .12*k, -2.25 - .06*k, .75), (.0 - .10*k, -3.6 - .12*k, 1.35), (1.3 - .1*k, -4.9 - .12*k, 1.2)], 160)*[1, 1, 1] + [-.10*k, 0, .02*(k % 2)], .105, ROPE)
    skulls([put(1.42, -2.75, .60, .5, .35, -.15)], tag=True); chain((.3, -2.75, 1.15), (1.4, -2.75, .72), .25, .05)
P.face(.10, -.10, .04); hand = P.reach('L', (1.85, -2.45, 1.45), (1, -.9, -.2), (-.50, .80, .20), (-.25, -.15, .95), 1.2, thumb=.8); P.reach('R', (-3.0, -5.0, .8), (-.6, -1, -.4), (0, -1, .2), (1, 0, 0), .5); P.look(-.10, .10)
c = hand['at']; d = unit([-.36, .82, .42]); a0 = c - d*1.05
with P.on('wrist.L'):  # his spyglass, taken down from his eye
    lathe(a0, d, [(0, .10), (.02, .20), (.12, .21), (.16, .155), (.95, .155), (.97, .20), (1.05, .20), (1.07, .195), (1.85, .195), (1.87, .25), (1.97, .25), (2.0, .235), (2.65, .235), (2.67, .31), (2.86, .32), (2.90, .29), (2.90, .24), (2.80, .23)], BRASS, 48, .012); lathe(a0, d, [(1.12, .21), (1.80, .21)], STRAP, 40, 0); ball(a0 + d*2.80, .235, LENS, (1, 1, 1), 30) if False else lathe(a0 + d*2.78, d, [(0, .235), (.03, .20), (.05, .12), (.055, .01)], LENS, 40, 0)
ring(); works(seed=15, colour=(.6, .7, 1), lights=6); sitting(P=P, key=(1, .90, .76))

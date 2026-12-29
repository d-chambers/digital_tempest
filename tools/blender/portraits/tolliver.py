# Tolliver Ames, wagon driver, twice demoted: one more paying job and he can buy his wagon back.
from people import *
P = Person(.88, 1.0, .45, .42, (.02, .95, .03), {'nose-hump-incr': .8, 'nose-scale-vert-incr': .5, 'nose-point-down': .5, 'nose-scale-horiz-incr': .4, 'x-cheek-volume-decr': .8, 'x-cheek-bones-incr': .7, 'x-eye-bag-incr': .9, 'head-age-incr': .8, 'x-ear-scale-incr': .7, 'x-ear-wing-incr': .6, 'mouth-laugh-lines-in': .8, 'chin-prominent-incr': .4, 'head-scale-horiz-decr': .3, 'forehead-temple-decr': .5},
    'old_caucasian_male', 'lightblue', mood={'eye-*-slit': .05, 'eye-*-opened-up': .35, 'mouth-corner-puller': .35, 'eyebrows-*-inner-up': .3}, sweat=.25, grime=.55, tone=(1.0, .90, .82))
WHITE = strand(.03, .1, odd=.15, rough=.4); HAT = leather('hat', (.15, .070, .030)); COAT = leather('coat', (.075, .042, .022)); STRAP = leather('strap', (.20, .095, .035), .8); STRAW = plain('straw', (.62, .43, .14), .6); WOOL = cloth('wool', (.16, .13, .10), 90)
P.brows(WHITE, 800, thick=.075, long=.24, wild=.30)
face = lambda p: smoothstep(p[..., 2], -.35, -.15)
P.hair(WHITE, 5200, lambda p: face(p)*(np.abs(p[..., 0]) < .46)*smoothstep(p[..., 1], -.80, -.74)*(1 - smoothstep(p[..., 1], -.64 + .0*p[..., 0], -.56)), lambda p, n: np.stack([np.sign(p[:, 0])*(.35 + 1.5*np.abs(p[:, 0])), -.75 + .9*np.abs(p[:, 0]), .25 + 0*p[:, 0]], -1), lambda p: .34 + .42*np.abs(p[:, 0]), lift=.6, down=.35, messy=.13, thick=.0065)
P.hair(WHITE, 5200, lambda p: (np.abs(p[..., 0]) > .52)*smoothstep(p[..., 1], -1.02, -.80)*(1 - smoothstep(p[..., 1], .15, .4))*smoothstep(p[..., 2], -.95, -.80)*(1 - smoothstep(p[..., 2], -.50, -.38)), lambda p, n: np.stack([np.sign(p[:, 0])*.35, -1 + 0*p[:, 0], .30 + 0*p[:, 0]], -1), .38, lift=.8, messy=.28, curl=.25)
P.hair(WHITE, 6000, lambda p: (p[..., 2] < -.75)*smoothstep(p[..., 1], -.75, -.5)*(p[..., 1] < .7), lambda p, n: np.stack([.2*np.sign(p[:, 0]), -1 + 0*p[:, 0], -.25 + 0*p[:, 0]], -1), .55, lift=.4, messy=.25, curl=.15)
with P.on('head'):  # the hat, its brim bent by years of rain, and the straw
    P.shell(HAT, lambda a: .42 - .02*math.cos(a), lambda a, t: .10 + .16*(1 - smoothstep(t, .0, .55)) - .20*np.exp(-(np.sin(a)/.30)**2)*(1 - smoothstep(t, .05, .5)) + .012*np.sin(7*a))
    a, k = np.linspace(0, 2*np.pi, 144, endpoint=False), np.linspace(0, 1, 12); A, K = np.meshgrid(a, k); r = .98 + K*(.92 + .10*np.cos(A)); y = .70 + .05*np.cos(A) + K**1.5*(.30*np.abs(np.sin(A))**1.5 - .22*np.cos(A)**2 + .06*np.sin(3*A + 1)) ; o = mesh('brim', np.stack([r*np.sin(A)*.94, y, -.62 + r*np.cos(A)*1.10], -1).reshape(-1, 3), grid(12, 144, True), HAT); m = o.modifiers.new('thick', 'SOLIDIFY'); m.thickness = .05; o.modifiers.new('s', 'SUBSURF').render_levels = 1
    loop(.80, -.62, .95, 1.10, .055, STRAP, -.05); skulls([put(.0, .72, .50, .26, 0, -.1)])
    stem = curve([(.10, -.80, .30), (.45, -.98, .62), (.85, -1.12, .85), (1.15, -1.32, .92)], 30); tube(stem, .016, STRAW, 8); [ball(stem[-1 - k] + np.array([.05*(-1)**k, .02, 0]), .045, STRAW, (.7, 1.5, .7), 10) for k in range(0, 9, 1)]
P.wear(WOOL, -1.95, .1, .10, .05); P.wear(COAT, -2.0, 1.7, .22, .12)
P.wear(STRAP, only=lambda x, y, z: abs(abs(x) - 0.98) < .17 and y < -1.3, thick=.34, folds=0, fine=2, edge=.05)
with P.on('spine01'):
    for k in range(3): loop(-1.52 - .18*k, -.62 + .02*k, .66 + .07*k, .72 + .07*k, .14, WOOL, .22)
    skulls([put(s*.98, -3.10, .98, .46, s*.2, -.2) for s in (1, -1)], tag=True); chain((-.98, -3.0, 1.08), (.98, -3.0, 1.08), .32, .055)
P.reach('L', (3.0, -5.0, .8), (.6, -1, -.4), (0, -1, .2), (-1, 0, 0), .5); P.reach('R', (-3.0, -5.0, .8), (-.6, -1, -.4), (0, -1, .2), (1, 0, 0), .5); P.face(.30, .06, -.06); P.look(-.16, .04)
ring(); works(seed=4); sitting(P=P)

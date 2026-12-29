# Number One, first foreman: two centuries on ice, and still wants to see the receipt.
from people import *
P = Person(.92, .72, .25, .22, (.15, .75, .10), {'x-cheek-volume-decr': 1.0, 'x-cheek-bones-incr': .8, 'x-eye-bag-incr': .9, 'x-eye-push1-in': .7, 'forehead-temple-decr': 1.0, 'head-age-incr': .7, 'nose-scale-vert-incr': .3, 'x-ear-scale-incr': .4, 'mouth-angles-down': .4, 'mouth-upperlip-volume-decr': .7, 'mouth-lowerlip-volume-decr': .6, 'head-scale-vert-incr': .3},
    'old_caucasian_male', 'lightblue', mood={'mouth-compression': .3, 'eye-*-opened-up': .15}, sweat=.7, grime=.30, pale=.72, tone=(.70, .86, 1.02), dark=(.05, .09, .14), bright=2.6, glow=.30)
ICE = plain('ice', (.80, .92, 1.0), .12, Transmission_Weight=.95, IOR=1.31); RIME = strand(0, 0, tint=(.9, .97, 1), odd=.1, rough=.5); RUBBER = plain('rubber', (.012, .013, .015), .42); GOWN = cloth('gown', (.24, .30, .34))
P.brows(RIME, 380, long=.07); P.hair(RIME, 900, lambda p: smoothstep(p[..., 1], .55, 1.1)*.8, lambda p, n: n, .055, lift=1.0, messy=.6, steps=3, thick=.006)
P.hair(RIME, 700, lambda p: (p[..., 2] > -.1)*(np.abs(p[..., 0]) < .25)*smoothstep(p[..., 1], -.70, -.58)*(p[..., 1] < -.44), lambda p, n: n, .05, lift=1.0, messy=.7, steps=3)
P.wear(GOWN, -2.1, .1, .10, .08); r = np.random.default_rng(9)
with P.on('spine01'):  # the collar that has held Number One all this time
    lathe((0, -2.55, -.55), (0, 1, .10), [(-1.1, 1.95), (-.6, 1.72), (-.1, 1.55), (.42, 1.62), (.50, 1.72), (.64, 1.72), (.64, 1.55), (.40, 1.46), (-.2, 1.40)], IRON, 64, .03); lathe((0, -2.55, -.55), (0, 1, .10), [(-.62, 1.80), (-.62, 1.84), (-.42, 1.80), (-.42, 1.70)], BRASS, 64, .02)
    rivets([(1.60*math.sin(a), -2.42 - .16*math.cos(a), -.55 + 1.60*math.cos(a)) for a in np.linspace(-2.4, 2.4, 17)], (0, .1, 1), BRASS, .06); box((0, -2.98, 1.22), (.46, .34, .05), BRASS, .03); box((.02, -2.98, 1.29), (.05, .22, .02), IRON, .008); box((-.05, -2.83, 1.29), (.05, .025, .02), IRON, .005); box((.02, -3.20, 1.29), (.13, .028, .02), IRON, .005)
    for s in (1, -1):
        for k in range(3): p = curve([(s*(1.25 + .12*k), -2.4 - .2*k, .35 - .5*k), (s*(2.1 + .1*k), -1.9 - .25*k, .2 - .5*k), (s*(2.9 + .2*k), -2.6 - .2*k, -.2 - .4*k), (s*(3.8 + .2*k), -1.6 + .9*k, -1.6)], 60); tube(p, .13 - .02*k, RUBBER, 16); [tube(p[j:j + 2], .155 - .02*k, STEEL, 16) for j in range(4, 58, 6)]
        skulls([put(s*1.62, -3.25, .62, .62, s*.75, -.05)], tag=True)
    for a in np.linspace(-2.0, 2.0, 34): lathe((1.70*math.sin(a), -2.02 - .16*math.cos(a), -.55 + 1.70*math.cos(a)), (r.uniform(-.06, .06), -1, r.uniform(-.06, .06)), [(0, .055), (.05, .06), (r.uniform(.2, .75), .004)], ICE, 8, 0)
P.reach('L', (3.0, -5.0, .8), (.6, -1, -.4), (0, -1, .2), (-1, 0, 0), .5); P.reach('R', (-3.0, -5.0, .8), (-.6, -1, -.4), (0, -1, .2), (1, 0, 0), .5); P.face(-.16, .02, -.05); P.look(.05, .02)
ring(debts=96); works(seed=19, colour=(.25, .6, 1), lights=6); sitting(P=P, key=(.72, .88, 1.0), fill=(.3, .5, .9), rimc=(.35, .72, 1.0), back=(.25, .55, 1.0), strength=.95)

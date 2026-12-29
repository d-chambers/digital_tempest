# The Miners, a whistle after a cave-in: a shift of them, regrown under the lamps they left, and still digging.
from growths import *
ROCK = ore('rock', 1.1, .16); r_ = np.random.default_rng(2)
with still(), fresh(lambda made: [setattr(o.modifiers['s'], 'render_levels', 3) for o in made]):
    for i in range(74): x, y = r_.uniform(-3, 3), r_.uniform(-3.4, 3.4); rock(np.array([x, y, -1.9 + .10*(x*x + y*y)*.5 + r_.uniform(-.2, .2)]), r_.uniform(.7, 1.05), (1, .9, .7), r_.uniform(0, 3), ROCK)
HAT = metal('hat', (.36, .24, .055), .42, .62, .35, bright=(.62, .50, .22)); FLAME = lit('lamp', (1, .72, .34), 7); DEAD = simple('dead lamp', (.05, .05, .045), .08, Coat_Weight=1.0)
def miner(c, s, yaw, roll, lit_, ph):
    with moving(sway_of(c, ph)), at(move(*c), turn('Z', roll), turn('Y', yaw), turn('X', .10), grow(s)):
        ab = lambda p: np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1)
        def head(p): a = ab(p); d = smin(ell(p, (0, .0, 0), (.80, .92, .85)), ell(a, (.44, -.52, .32), (.36, .36, .40)), .28); d = smax(d, -ell(a, (.36, .02, .86), (.24, .22, .28)), .10); return smax(d, -ell(p, (0, -.60, .75), (.27, .24, .5)), .12) + .035*lumps(p, 3.4, ph*9) + .012*lumps(p, 9)
        skull = carve(head, (-1.05, -1.2, -1.1), (1.05, 1.1, 1.05), .040, PALE, 'head')
        for x, y, r in ((-.35, .02, .215), (.35, .02, .215)): EYES.append((State.X[:3, :3] @ [x, y, .66] + State.X[:3, 3], r*s, State.X[:3, :3] @ [x*.2, 0, 1.0], sway_of(c, ph), True))
        for x, y, r in ((-.66, -.14, .09), (.66, -.12, .09), (0, -.12, .07), (-.14, -.24, .055), (.15, -.25, .055)): EYES.append((State.X[:3, :3] @ [x, y, .80 - .5*x*x] + State.X[:3, 3], r*s, State.X[:3, :3] @ [x*.5, 0, 1.0], sway_of(c, ph), False))
        for e in (1, -1):
            jaw([(e*.44, -.42, .55), (e*.60, -.80, .82), (e*.34, -1.06, .96), (e*.04, -1.08, .98)], [.13, .14, .09, .008], CLAW, ((.55, .12), (.72, .10)), 40, ridge=.02)
            with at(move(e*.30, -.64, .74), turn('Z', e*.4)): tube(curve([(0, 0, 0), (0, -.22, .16), (-e*.10, -.40, .18)], 24), np.linspace(.055, .02, 24), LIMB, 10, 'palp')
        T, P = np.meshgrid(np.linspace(0, math.pi/2, 26), np.linspace(0, TAU, 70, endpoint=False), indexing='ij'); dome = np.stack([np.sin(T)*np.cos(P)*.90, np.cos(T)*.70*(1 - .04*np.sin(P*3 + ph*9)), np.sin(T)*np.sin(P)*1.02], -1)
        with at(move(0, .46, -.10), turn('X', -.20)):
            mesh('hat', dome.reshape(-1, 3), grid(26, 70, True), HAT); a = np.linspace(0, TAU, 90, endpoint=False)[None]; k = np.linspace(0, 1, 8)[:, None]; brim = mesh('hat', np.stack([np.cos(a)*(.88 + .34*k), -.10*k**2 + .02*np.sin(a*5 + ph*9)*k, np.sin(a)*(1.0 + .40*k)], -1).reshape(-1, 3), grid(8, 90, True), HAT); brim.modifiers.new('thick', 'SOLIDIFY').thickness = .05
            for x in (-.24, 0, .24): q = np.linspace(-1.25, 1.25, 30); tube(np.stack([0*q + x, .71*np.cos(q)*math.sqrt(1 - x*x), 1.03*np.sin(q)*math.sqrt(1 - x*x)], -1), .045, HAT, 10, 'hat')
            lathe((0, .34, .84), (0, .14, 1), [(-.05, .20), (.16, .24), (.24, .27), (.27, .27), (.27, .22), (.20, .16)], WRECK, 36, .012); lathe((0, .34, .84), (0, .14, 1), [(.12, .20), (.215, .205)], FLAME if lit_ else DEAD, 30, .01); box((0, .10, .92), (.14, .10, .06), WRECK, .02)
            if lit_: at_ = State.X[:3, :3] @ [0, 1.02, 1.12] + State.X[:3, 3]; glow(at_, 13*s*s, (1, .62, .28), .10, .30 if ph > .4 else .12, 5, ph)
        return skull
EYES = []
def sway_of(c, ph): return lambda p, q, t: swing(swing(p, np.array(c), (0, 1, 0), .16*wave(t, 1, ph)), np.array(c), (0, 0, 1), .07*wave(t, 2, ph + .2))
crew = [((.02, .72, .42), .86, .10, -.08, 1, .1), ((-1.22, -.62, .15), .66, -.30, .20, 0, .45), ((1.24, -.72, .20), .68, .34, -.22, 1, .7), ((-.16, -1.86, .62), .66, .06, .14, 1, .3), ((1.62, 1.12, -.55), .56, .45, .10, 0, .9), ((-1.60, 1.20, -.50), .58, -.45, -.16, 1, .6)]
for one in crew: skull = miner(*one); bristles(skull, 70, .16, .006, lambda p, n: n[:, 2] > 0)
for c, r, look, how, big in EYES:
    with moving(how): eye(c, r, look, BROW if big else None, .95, GLARE if big else EYE)
for i, (x, y, lean, reach) in enumerate(((-.62, -1.05, .50, 1.0), (.62, -1.15, -.42, 1.0), (-1.72, -1.75, .10, .85), (1.62, -1.90, -.14, .9))):  # the picks, worn down to stubs
    foot = np.array([x, y - .55, .95]); d = unit([math.sin(lean)*.6, math.cos(lean), .10]); chop = lambda t, i=i: .10*wave(t, 2, i*.27); strike = lambda p, q, t, foot=foot, chop=chop: swing(p, foot, (0, 0, 1), chop(t)); top = foot + d*1.45*reach; e = np.array([d[1], -d[0], 0])
    with moving(strike): tube(np.array([foot - d*.45, top]), .055, BOARD, 14, 'pick'); tube(curve([top - e*.66 - d*.24, top - e*.30 + d*.02, top + e*.30 + d*.02, top + e*.66 - d*.24], 40), .085*np.sin(np.linspace(.12, math.pi - .12, 40))**.6, WRECK, 12, 'pick'); lathe(top - d*.10, d, [(0, .10), (.20, .10)], WRECK, 16, .01)
    for j, s in enumerate((1, -1)): grip = foot + d*(.05 + .30*j) + [0, 0, .06]; leg((x + s*1.0, -3.2, .1), (x + s*.52, y - .75 - .1*j, 1.45), grip, .085, .10, lambda h, k, f, t, strike=strike: (h, k, strike(f[None], f[None], t)[0]))
walk(hairs=14); drool((-.02, -.32, 1.25), .5, .016, .05); drool((-.18, -2.62, 1.2), .3, .014, .045); sitting(breath=.004, strength=.85, spores=44)

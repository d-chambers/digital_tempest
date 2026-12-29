# The Concern's proxies: twelve faces for the ordinary pilots. Everybody wears company issue, with a brass tag through one ear. They get their
# names apart from their pictures, so nobody has a beard.
from people import *
me_ = int(JOB['id'].split('-')[1]); H = Person.HAIRLINE
YOUNG_F, YOUNG_M, MID_F, MID_M, OLD_F, OLD_M = 'young_{}_female', 'young_{}_male', 'middleage_{}_female', 'middleage_{}_male', 'old_{}_female', 'old_{}_male'
forward = lambda p, n: np.stack([.25*p[:, 0], -.35 + 0*p[:, 0], .75 + 0*p[:, 0]], -1)
def crop(P, mat, count=16000, long=.13, edge=H, **k): P.hair(mat, count, P.within(edge), forward, long, **{**dict(lift=.55, messy=.35, steps=4, thick=.0060), **k})
PATCH = leather('patch', (.085, .050, .030), .4)
def jacket(P, mat, collar=-1.95, open_=.0, n=4, patches=True):  # a miner's jacket: a stiff collar, a flap down the front, leather on the shoulders
    P.wear(mat, collar, open_, .17, .11); neck = lambda x, z: math.hypot(x, z + .62)
    P.wear(mat, only=lambda x, y, z: y < -1.40 + .10*(z > -.6) and y > -2.12 - .10*(z > -.6) and neck(x, z) < 1.42 and not (z > -.6 and abs(x) < .10 + .32*max(0, y + 2.05)), thick=.27, folds=.03, fine=2, edge=.07)
    if not open_: P.wear(mat, only=lambda x, y, z: z > -.6 and abs(x - .02) < .20 and y < -1.98, thick=.27, folds=.04, fine=2)
    if patches: P.wear(PATCH, only=lambda x, y, z: 1.22 < abs(x) < 2.35 and y > -2.75, thick=.25, folds=.09, fine=2)
    buttons(P, y0=-2.9 if open_ else -2.35, n=n, out=.34 if open_ else .42)
def badge(P, x=-.95, y=-2.95):
    h = P.tree.ray_cast(Vector((x, y, 4)), Vector((0, 0, -1)))[0]
    with P.on('spine01'):
        with at(move(x, y - .1, h[2] + .32), turn('X', -.12)): tally(.26, .40, .05, BRASS)
UNDER = cloth('under', (.12, .11, .095), 70); COAT = [(.085, .10, .070), (.070, .060, .075), (.055, .055, .060), (.12, .065, .040), (.060, .055, .045), (.050, .062, .080)]
issue = lambda k: cloth('issue', COAT[k % 6], worn=.55)

def ginger():
    P = Person(.50, .25, .45, .35, (0, 1, 0), {'x-cheek-bones-incr': .4, 'nose-point-up': .5, 'nose-scale-vert-decr': .3, 'chin-triangle': .5, 'x-ear-wing-incr': .6, 'x-eye-scale-incr': .2}, YOUNG_F.format('caucasian'), 'green', mood={'eyebrows-*-down': .3, 'mouth-compression': .3}, sweat=.4, grime=1.00, tone=(1.0, .86, .78), coarse=.25)
    m = strand(.42, 1.0, odd=.3); P.brows(m, 420, thick=.045); crop(P, m); tag(P); P.wear(UNDER, -1.55, 0, .11, .04); jacket(P, issue(0), -1.95, .7); badge(P); arms_down(P); P.face(.22, .03, .05); P.look(-.12, .0); wall('sheet', (.30, .25, .16), seed=1); day(P, seed=1)
def cap():
    P = Person(.68, 1.0, .70, .70, (0, .10, .90), {'nose-scale-horiz-incr': .3, 'x-cheek-volume-incr': .4, 'x-eye-bag-incr': .6, 'mouth-laugh-lines-in': .4, 'measure-neck-circ-incr': .6}, MID_M.format('african'), 'brown', mood={'mouth-corner-puller': .25}, sweat=.6, grime=0.80, tone=(.80, .74, .70))
    KNIT = cloth('knit', (.52, .30, .030), 64, worn=.6); rib = lambda a: .018*np.abs(np.sin(32*a)); low = lambda a: .53 - .165*np.exp(-(a/1.0)**2) + .13*smoothstep(np.abs(a), 1.8, 2.8); P.brows(strand(.95, .1), 520)
    with P.on('head'): P.shell(KNIT, low, lambda a, t: .10 + rib(a) + .14*(1 - smoothstep(t, 0, .45)), n=(56, 640)); P.shell(KNIT, lambda a: low(a) + .012, lambda a, t: .175 + rib(a) + .03*np.sin(math.pi*np.clip((t - .70)/.30, 0, 1)), start=.70, n=(14, 640), thick=.08)
    tag(P); P.wear(UNDER, -1.5, 0, .11, .04); jacket(P, issue(1), -1.95, 0); badge(P); arms_down(P); P.face(-.20, .02, -.04); P.look(.12, .02); wall('lockers', (.085, .13, .105), seed=2); day(P, seed=2)
def hardhat():
    P = Person(.60, 1.0, .60, .50, (.95, .05, 0), {'x-cheek-bones-incr': .6, 'head-square': .4, 'chin-width-incr': .3, 'x-eye-bag-incr': .5}, MID_M.format('asian'), 'brown', mood={'eyebrows-*-down': .35, 'eye-*-slit': .1}, sweat=.6, grime=1.00, tone=(.95, .84, .74))
    P.brows(strand(.95, .1), 460); crop(P, strand(.93, .1), edge=lambda a: H(a) - .02, count=9000); ORANGE = paintwork('hat', (.60, .16, .015), .8); VEST = cloth('vest', (.68, .17, .012), worn=.6); SHINE = plain('shine', (.62, .62, .56), .35)
    with P.on('head'):
        P.shell(ORANGE, lambda a: .455 - .085*np.cos(a), lambda a, t: .15 + .035*np.exp(-(np.sin(a)/.06)**2)*(t < .9) + .02*np.exp(-(np.sin(a)/.35)**4)*(t < .8)); a = np.linspace(0, 2*np.pi, 160, endpoint=False); k = np.linspace(0, 1, 6); A, K = np.meshgrid(a, k); q = 1.03 + K*(.14 + .30*np.clip(np.cos(A), 0, 1)**2); mesh('brim', np.stack([q*np.sin(A)*.92, .50 + .115*np.cos(A) - .10*K - .08*K*np.clip(np.cos(A), 0, 1), -.64 + q*np.cos(A)*1.14], -1).reshape(-1, 3), grid(6, 160, True), ORANGE).modifiers.new('t', 'SOLIDIFY').thickness = .05
        with at(move(0, .82, .47), turn('X', -.35)): lathe((0, 0, 0), (0, 0, 1), [(-.05, .24), (.10, .24), (.14, .20), (.14, .17), (.08, .15)], BRASS, 36, .01); lathe((0, 0, 0), (0, 0, 1), [(.07, .16), (.09, .001)], lit('lamp', (1, .80, .45), 7), 24, 0)
        [tube(curve([(s*.86, .30, -.55), (s*.80, -.35, -.40), (s*.52, -.95, -.10), (0, -1.28, .10)], 20), .026, IRON, 6) for s in (1, -1)]
    tag(P); P.wear(UNDER, -1.5, 0, .11, .04); P.wear(issue(2), -1.75, .3, .17, .10); P.wear(VEST, only=lambda x, y, z: y < -1.5 and abs(x) < 1.9 and not (z > -.7 and abs(x) < .72 + .26*(y + 2)), thick=.30, folds=.08); P.wear(SHINE, only=lambda x, y, z: abs(abs(x) - 1.18) < .17 and y < -1.4, thick=.375, folds=.08, fine=2, edge=.02); arms_down(P); P.face(.18, .04, -.04); P.look(-.10, .02); wall('pipes', (.17, .060, .030), seed=3); day(P, seed=3)
def kerchief():
    P = Person(.84, 0, .45, .55, (.1, .85, .05), {'x-eye-bag-incr': .8, 'head-age-incr': .6, 'mouth-laugh-lines-in': .7, 'nose-hump-incr': .5, 'x-cheek-volume-decr': .3, 'mouth-angles-down': .4}, OLD_F.format('caucasian'), 'bluegreen', mood={'eyebrows-*-inner-up': .3}, sweat=.25, grime=0.80, tone=(1.0, .88, .80))
    TEAL = cloth('teal', (.055, .20, .21), worn=.55); edge = lambda a: .78 - .41*np.exp(-(np.abs(a)/.95)**4); P.brows(strand(.18, .2), 420); P.hair(strand(.12, .15, odd=.4), 700, P.below(edge, -.03, .02), lambda p, n: np.stack([.9*np.sign(p[:, 0]), .2 - .8*np.abs(p[:, 0]), -.2 + 0*p[:, 0]], -1), .22, lift=.2, messy=.12)
    with P.on('head'):
        P.shell(TEAL, edge, lambda a, t: .11 + .025*np.sin(7*a + 9*t) + .02*np.sin(15*a - 6*t), thick=.05); [tube(curve([(s*.70, -.80, -.55), (s*.50, -1.12, -.18), (s*.10, -1.36, .02)], 16), curve([(.10, 0, 0), (.12, 0, 0), (.07, 0, 0)], 16)[:, 0], TEAL, 12) for s in (1, -1)]; ball((.02, -1.38, .06), .12, TEAL, (1.2, .9, .9)); [tube(curve([(.02, -1.38, .08), (.02 + s*.20, -1.56, .20), (.02 + s*.32, -1.84, .22)]), curve([(.08, 0, 0), (.14, 0, 0), (.04, 0, 0)])[:, 0], TEAL, 12) for s in (1, -1)]
    P.wear(UNDER, -1.6, 0, .11, .04); jacket(P, issue(3), -1.95, .7); badge(P); arms_down(P); P.face(.24, .05, .06); P.look(-.14, .02); wall('tiles', (.33, .33, .25), seed=4); day(P, seed=4)
def welder():
    P = Person(.58, 0, .65, .45, (0, .02, .98), {'x-cheek-bones-incr': .6, 'chin-prominent-incr': .3, 'x-cheek-volume-decr': .3, 'mouth-lowerlip-volume-incr': .2}, YOUNG_F.format('african'), 'brown', mood={'eyebrows-*-down': .25, 'mouth-compression': .15}, sweat=.9, grime=0.70, tone=(.62, .56, .52), coarse=.3)
    P.brows(strand(.98, .05), 440, thick=.045); MASK = paintwork('mask', (.13, .17, .17), .7); GLASS_ = plain('glass', (.004, .008, .006), .04, Coat_Weight=1.0); crop(P, strand(.98, .05, odd=.2), 14000, .09, curl=.8)
    with P.on('head'):
        with at(move(0, .62, -.45), turn('X', -1.12)): a = np.linspace(-1.35, 1.35, 60); k = np.linspace(0, 1, 16); A, K = np.meshgrid(a, k); q = 1.0 + .10*np.sin(K*math.pi); mesh('mask', np.stack([q*np.sin(A)*.98, .55 - 1.85*K, .25 + q*np.cos(A)*.95 - .30*K**3], -1).reshape(-1, 3), grid(16, 60, False), MASK).modifiers.new('t', 'SOLIDIFY').thickness = .05; box((0, -.10, 1.30), (.50, .30, .05), IRON, .02); box((0, -.10, 1.34), (.40, .20, .03), GLASS_, .01); rivets([(s*.45, y, 1.36) for s in (1, -1) for y in (.15, -.35)], (0, 0, 1), BRASS, .035)
        loop(.52, -.62, .94, 1.12, .075, IRON, -.05); [lathe((s*.90, .50, -.62), (s, 0, 0), [(0, .17), (.10, .17), (.14, .13)], BRASS, 24, .01) for s in (1, -1)]
    tag(P); P.wear(UNDER, -1.75, 0, .11, .04); P.wear(leather('apron', (.17, .085, .045), .4), only=lambda x, y, z: (abs(x) < 1.1 and y < -2.7 and z > -.6) or (abs(abs(x) - .86) < .17 and y < -1.3), thick=.24, folds=.03, fine=2); arms_down(P); P.face(-.20, -.02, .03); P.look(.12, -.02); wall('hazard', (.10, .085, .070), seed=5); day(P, seed=5, sparks=12)
def muffs():
    P = Person(.48, 1.0, .40, .30, (0, 1, 0), {'x-ear-wing-incr': .3, 'nose-scale-vert-incr': .3, 'chin-triangle': .4, 'head-oval': .5, 'mouth-lowerlip-volume-incr': .3, 'x-eye-scale-incr': .3}, YOUNG_M.format('caucasian'), 'lightblue', mood={'eyebrows-*-inner-up': .5, 'mouth-part-later': .15}, sweat=.4, grime=0.90, tone=(1.0, .87, .80), coarse=.25)
    m = strand(.12, .55, odd=.35); P.brows(m, 420, thick=.045); crop(P, m, 15000, .22, messy=.45); RED = paintwork('red', (.40, .035, .018), .6)
    with P.on('head'):
        a = np.linspace(-1.60, 1.60, 40); tube(np.stack([1.05*np.sin(a), -.10 + 1.62*np.cos(a), 0*a - .60], -1), .055, STEEL, 10)
        for s in (1, -1): lathe((s*.76, -.12, -.60), (s, 0, 0), [(0, .36), (.10, .40), (.16, .36)], leather('pad', (.02, .018, .016), .6), 36, .03); lathe((s*.92, -.12, -.60), (s, 0, 0), [(0, .37), (.16, .37), (.26, .27), (.28, .12), (.28, .01)], RED, 40, .02); lathe((s*1.19, -.12, -.60), (s, 0, 0), [(0, .09), (.05, .09), (.05, .01)], BRASS, 16, .01)
    P.wear(UNDER, -1.5, 0, .11, .04); jacket(P, issue(5), -1.95, 0); badge(P); arms_down(P); P.face(-.24, .02, -.07); P.look(.14, .03); wall('tally', (.10, .075, .060), seed=6); day(P, seed=6)
def bandage():
    P = Person(.74, 1.0, .50, .30, (.2, .5, .3), {'x-cheek-volume-decr': .8, 'x-cheek-bones-incr': .6, 'nose-hump-incr': .6, 'nose-trans-out': .3, 'x-eye-bag-incr': .7}, MID_M.format('asian'), 'brownlight', mood={'mouth-angles-down' if False else 'mouth-compression': .3, 'eyebrows-*-inner-up': .3}, sweat=.5, grime=0.70, tone=(.88, .76, .68), scars=[((-.42, -.10), (-.60, -.62), .022)])
    P.brows(strand(.85, .2), 440); LINT = cloth('lint', (.66, .60, .48), 0, worn=.72, sheen=.8); GOWN = cloth('gown', (.52, .52, .46), worn=.7)
    with P.on('head'):
        for k in range(5):  # wound round the head and down over one eye
            a = np.linspace(0, 2*np.pi, 140); y = .60 - .13*k + (.30 + .045*k)*np.sin(-a - .35); pts = []
            for v, h in zip(a, y): d = np.array([math.sin(v), 0, math.cos(v)]); c = np.array([0, h, -.60]); hit = P.tree.ray_cast(Vector((c + d*3).tolist()), Vector((-d).tolist())); pts.append(np.array(hit[0]) + d*(.045 + .012*k) if hit[0] else c + d)
            pts = np.array(pts); [setattr(o, 'name', 'lint') for o in [mesh('lint', np.concatenate([pts + [0, .115, 0], pts + (pts - [0, 0, -.6])*[.03, 0, .03], pts - [0, .115, 0]]), grid(3, 140, False), LINT)]]
    tag(P, -1); P.wear(GOWN, -1.9, .35, .12, .13); arms_down(P); P.face(.16, .05, -.08); P.look(-.10, .0); wall('tiles', (.22, .29, .22), seed=7, chips=.7); day(P, seed=7, key=(.92, .95, .82))
def bun():
    P = Person(.62, 0, .55, .45, (.35, .35, .30), {'x-cheek-bones-incr': .5, 'nose-hump-incr': .35, 'chin-prominent-incr': .4, 'x-eye-bag-incr': .5, 'mouth-scale-horiz-incr': .2}, MID_F.format('asian'), 'brown', mood={'eyebrows-*-down': .45, 'mouth-compression': .35}, sweat=.5, grime=0.90, tone=(.86, .72, .62))
    m = strand(.94, .15, odd=.25); P.brows(m, 480); P.hair(m, 15000, P.within(H), lambda p, n: np.stack([-.55*p[:, 0], 1.25 - p[:, 1], -1.0 - .0*p[:, 0]], -1), .62, lift=.05, messy=.06, steps=6, flat=True, thick=.0062)
    r = np.random.default_rng(3); lines = []
    for k in range(3200): b, tw = r.uniform(0, 6.28), r.uniform(-.5, .5); t = np.linspace(0, 1, 14)*3.4 + b; q = .16 + .22*abs(math.cos(tw*2)); lines.append(np.stack([q*np.cos(t), 1.22 + .24*np.sin(tw*2.4) + .05*np.sin(t*2), -1.20 + q*np.sin(t)], -1))
    P.strands(m, np.stack(lines), .0065); tag(P); P.wear(UNDER, -1.55, 0, .11, .04); jacket(P, issue(0), -1.95, 0, patches=False); STRAP = leather('strap', (.18, .085, .040), .7); P.wear(STRAP, only=lambda x, y, z: abs(abs(x) - .92) < .18 and y < -1.3, thick=.27, folds=.02, fine=2)
    with P.on('spine01'): [lathe((s*.92, -2.75, P.tree.ray_cast(Vector((s*.92, -2.75, 4)), Vector((0, 0, -1)))[0][2] + .36), (0, .15, 1), [(0, .24), (.05, .24), (.05, .15), (0, .15)], BRASS, 4, .02) for s in (1, -1)]
    arms_down(P); P.face(-.18, .03, .04); P.look(.12, .0); wall('lockers', (.24, .045, .030), seed=8); day(P, seed=8)
def respirator():
    P = Person(.56, 1.0, .55, .40, (.05, .80, .15), {'x-eye-bag-incr': .6, 'head-rectangular': .5, 'x-cheek-bones-incr': .3}, YOUNG_M.format('caucasian'), 'bluegreen', mood={'eyebrows-*-down': .4, 'eyebrows-*-inner-up': .2}, sweat=.8, grime=1.15, tone=(.92, .78, .68))
    m = strand(.62, .5, odd=.4); P.brows(m, 520); crop(P, m, 16000, .16); RUB = plain('rubber', (.014, .014, .015), .38); STRAP = leather('strap', (.07, .042, .026), .4)
    with P.on('head'):
        a = np.linspace(-math.pi, math.pi, 72, endpoint=False); rings = []
        for q, z in ((1.0, .0), (.98, .10), (.80, .26), (.45, .36), (.02, .38)): rings.append(np.stack([.52*q*np.sin(a), -.66 + (.50*np.cos(a) + .10*np.cos(2*a) - .06)*q, .12 + z - .42*(np.abs(.52*q*np.sin(a))/.52)**2 + .06*np.cos(a)*q], -1))
        mesh('mask', np.concatenate(rings), grid(5, 72, True), RUB).modifiers.new('s', 'SUBSURF').render_levels = 2
        for s in (1, -1):
            lathe((s*.34, -.78, .20), (s*.75, -.15, .62), [(-.05, .20), (.10, .22), (.12, .27), (.30, .27), (.32, .24), (.30, .20), (.31, .01)], BRASS, 40, .012); rivets([np.array([s*.34, -.78, .20]) + unit([s*.75, -.15, .62])*.31 + .13*np.array([math.cos(q)*.6, math.sin(q), -s*math.cos(q)*.7]) for q in np.arange(7)*.9], (s*.75, -.15, .62), IRON, .022)
            tube(curve([(s*.48, -.52, -.05), (s*.78, -.30, -.42), (s*.84, -.1, -.95), (0, .1, -1.75)], 30), .045, STRAP, 4); tube(curve([(s*.20, -.28, .36), (s*.62, .22, .05), (s*.84, .52, -.45), (s*.6, .78, -1.2)], 30), .040, STRAP, 4)
        lathe((0, -.82, .46), (0, -.12, 1), [(-.05, .15), (.10, .15), (.12, .11), (.10, .01)], STEEL, 28, .01)
    tag(P); P.wear(UNDER, -1.55, 0, .11, .04); jacket(P, issue(4), -1.95, 0); badge(P); arms_down(P); P.face(.22, .02, .04); P.look(-.12, .02); wall('pipes', (.10, .095, .055), seed=9); day(P, seed=9, mouth=None)
def hood():
    P = Person(.52, 0, .40, .35, (.05, .95, 0), {'head-oval': .6, 'x-cheek-bones-incr': .5, 'x-eye-scale-incr': .3, 'x-eye-bag-incr': .6, 'nose-scale-horiz-decr': .3}, YOUNG_F.format('caucasian'), 'grey', mood={'eyebrows-*-inner-up': .45}, sweat=.25, grime=0.85, tone=(.95, .88, .85), pale=.18, coarse=.25)
    m = strand(.88, .2, odd=.3); P.brows(m, 420, thick=.045); M = cloth('mustard', (.38, .235, .045), worn=.5); edge = lambda a: .83 - .46*np.exp(-(np.abs(a)/.72)**4)
    with P.on('head'): P.shell(M, edge, lambda a, t: .17 + .20*t*t + .035*np.sin(4*a + 5*t) + .02*np.sin(11*a - 7*t), thick=.09)
    P.wear(UNDER, -1.5, 0, .11, .04); P.wear(M, -1.55, .1, .20, .16); badge(P); arms_down(P); P.face(.26, .06, .05); P.look(-.14, .03); wall('sheet', (.10, .16, .14), seed=10); day(P, seed=10)
def flatcap():
    P = Person(.78, 1.0, .50, .45, (0, .25, .75), {'x-eye-bag-incr': .8, 'nose-scale-horiz-incr': .3, 'mouth-laugh-lines-in': .5, 'x-cheek-volume-decr': .4, 'x-ear-scale-incr': .4}, OLD_M.format('african'), 'brown', mood={'eye-*-slit': .1, 'mouth-corner-puller': .15}, sweat=.4, grime=0.80, tone=(.84, .74, .68))
    g = strand(.30, .05, odd=.9); P.brows(g, 480); P.hair(g, 2600, lambda p: P.within(H)(p)*(p[..., 1] < .45), lambda p, n: n, .07, lift=1, messy=.6, steps=4, curl=.8)
    TW = cloth('tweed', (.105, .100, .105), 0, worn=.6)
    with P.on('head'): P.shell(TW, lambda a: .49 - .12*np.cos(a), lambda a, t: .10 + .22*smoothstep(t, .3, .72)*(1 - smoothstep(t, .86, 1)) + .015*np.sin(8*a), thick=.06); a, k = np.linspace(-1.05, 1.05, 60), np.linspace(0, 1, 8); A, K = np.meshgrid(a, k); q = .98 + K*.42*np.cos(A*1.2)**.7; mesh('peak', np.stack([q*np.sin(A)*.90, .74 - .16*K - .10*(np.sin(A)**2), -.60 + q*np.cos(A)*1.10], -1).reshape(-1, 3), grid(8, 60, False), TW).modifiers.new('t', 'SOLIDIFY').thickness = .05; ball((0, 1.42, -.60), .07, TW, (1, .5, 1)); pencil = np.array([-.80, .02, -.72]); rod(pencil, pencil + [.0, .16, .95], .035, plain('pencil', (.45, .16, .03), .4), 6); lathe(pencil + [0, .16, .95], (0, .166, .986), [(0, .035), (.10, .004)], BONE, 6, 0)
    tag(P); P.wear(UNDER, -1.55, 0, .11, .04); jacket(P, issue(1), -1.95, 0); badge(P); arms_down(P); P.face(-.20, .04, .05); P.look(.12, .02); wall('hazard', (.12, .10, .085), seed=11, chips=.7); day(P, seed=11)
def sleeper():
    P = Person(.55, .5, .30, .20, (.1, .8, .1), {'head-oval': .6, 'x-cheek-volume-decr': .7, 'x-cheek-bones-incr': .5, 'x-eye-bag-incr': .8, 'forehead-temple-decr': .5}, YOUNG_M.format('caucasian'), 'ice', mood={'eye-*-closure': 1.0}, sweat=.7, grime=0.75, tone=(.84, .90, .98), pale=.55, dark=(.05, .045, .06), glow=.28)
    P.brows(strand(.55, .2), 260, thick=.04, long=.08); ORE = metal('ore', (.045, .030, .026), .38, .55, metallic=.4, bright=(.5, .25, .12)); VEIN = lit('vein', (1, .26, .05), 5); r = np.random.default_rng(12); W = P.within(lambda a: .40 + .05*np.cos(3*a)); spots = np.flatnonzero(W(P.places) > 0)
    with P.on('head'):  # the ore has begun to grow on them
        for i in r.choice(spots, 95, replace=False): p, n = P.places[i], P.normals[i]; h = r.uniform(.05, .34)*(1.3 - .5*abs(p[0])); d = unit(n + r.normal(0, .35, 3)); lathe(p - n*.05, d, [(0, r.uniform(.09, .20)), (h*.6, r.uniform(.06, .13)), (h, .012)], ORE, int(r.integers(4, 7)), .012)
        for i in r.choice(spots, 12, replace=False): ball(P.places[i] + P.normals[i]*.03, .035, VEIN, seg=8)
        p = np.array([-.74, .05, -.80]); lathe(p, (-1, .1, .1), [(-.05, .16), (.10, .16), (.12, .10), (.22, .10)], BRASS, 24, .01)
        q = curve([p + [-.2, .02, .02], (-1.35, -.35, -.55), (-1.55, -1.4, -.2), (-1.25, -2.3, .55), (-1.5, -3.6, .9)], 80); tube(q, .065, plain('cable', (.012, .012, .014), .45), 12); [tube(q[j:j + 2], .085, BRASS, 12) for j in range(6, 78, 5)]
    P.wear(cloth('gown', (.50, .52, .50), worn=.7), -1.95, .30, .12, .13); arms_down(P); P.face(.14, .14, .10); wall('tally', (.10, .14, .125), seed=12); day(P, seed=12, key=(.85, .95, 1.0), blinks=(), glance=None, sway=(.02, .012, .02))
(ginger, cap, hardhat, kerchief, welder, muffs, bandage, bun, respirator, hood, flatcap, sleeper)[me_]()

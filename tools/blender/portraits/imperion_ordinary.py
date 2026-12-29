# Imperion's echoes: twelve masks for the ordinary pilots. It is the same calm face each time, worn or mended in its own way.
from masks import *
me_ = int(JOB['id'].split('-')[1]); T = 2*math.pi

def shut_eyes():  # one eye opens, looks, and closes again
    E = Echo(seed=4, pieces=8, wide=('left',), man=.35).build().stand('rings').bust(); E.inside(); E.pose(-.42, .05, .06)
    echo(E, far='pipes', opens=(.40, .22), looks=(-.16, -.02), passes=(.72, .26))
def lamp_in_brow():  # somebody left a lamp on in there
    E = Echo(seed=11, pieces=8, man=.65).open(shard(.42, .66, .40, 5)).build().stand('bellows').bust(seed=8); E.inside(bare=[((.42, .60, -.05), .85)]); E.comb((.42, .60, -.15), (.45, .42, .80), wide=.95, live=.10); hot, dim = shining('filament', (.55, .90, 1.0), 38)
    with at(parent=E.head), at(move(.42, .46, .06), turn('Z', -.12), turn('X', .15), grow(1.25)):
        lathe((0, 0, 0), (0, 1, 0), [(-.12, .085), (.05, .085), (.06, .10), (.10, .10), (.11, .07)], GOLD, 24, .008); ball((0, .24, 0), .135, plain('bulb', (.95, .98, 1), .01, Transmission_Weight=1.0, IOR=1.05), (1, 1.2, 1), 28); a = np.linspace(0, 6*T, 90); tube(np.stack([.045*np.cos(a), .16 + .13*np.linspace(0, 1, 90), .045*np.sin(a)], -1), .009, hot, 6)
    g = glimmer((.44, .66, .12), 9, parent=E.head); E.pose(-.12, .10, -.07)
    def more(t): k = falter(t, .45, 3); dim(k); g.data.energy = 9*k; SOUL.node_tree.nodes['all'].outputs[0].default_value = .3 + .7*k
    echo(E, far='cells', colour=(.05, .065, .095), more=more, seed=2)
def half():  # only half of it was found
    E = Echo(seed=6, pieces=9, man=.6); jag = lambda p: -(p[:, 0] - .06 - .16*p[:, 1] + .10*np.abs(((p[:, 1]*2.1) % 1) - .5) + .07*np.abs(((p[:, 1]*4.7 + .3) % 1) - .5)); E.open(jag); E.build().stand('cables').bust(seed=3); eyes = E.kit['Eyes']; eyes.hide_render = False; E.wide = ('left',)
    with at(parent=E.head):
        for k, y in enumerate(np.linspace(1.02, -.86, 8)):  # ribs where the other half should be
            a = np.linspace(-.10, 2.5, 26); p = []
            for q in a: d = Vector((math.sin(q), 0, math.cos(q))); c = Vector((0, y*.93 + .05, -.55 if y > -.5 else -.25)); h = E.seen.ray_cast(c + d*3, -d); p.append(np.array(h[0]) - np.array(d)*.10 if h[0] is not None else np.array(c) + np.array(d)*.5)
            tube(np.array(p), .026, GOLD if k % 2 else GRAPHITE, 8); lathe(p[0], p[1] - p[0], [(-.03, .055), (.05, .055)], GOLD, 14, .008)
        a = np.linspace(-.85, .95, 20); tube(np.stack([.50 - .20*a**2, a, -.12 - .25*np.abs(a)], -1), .030, GRAPHITE, 8); hoop((.33, 0, -.22), (0, 0, 1), [(-.1, .22), (.12, .22), (.16, .19), (.16, .165), (0, .165)], GRAPHITE, 36, .01); ball((-.05, .1, -.75), .52, PIT, (1.0, 1.6, .9)); lathe((.30, -.62, -.20), (.2, -1, .15), [(-.3, .05), (.35, .05)], STEEL, 16, .01); lathe((.30, -.62, -.20), (.2, -1, .15), [(.05, .075), (.30, .075)], GOLD, 16, .01)
    E.comb((.42, .55, -.25), (.75, .35, .55), wide=.50, live=.35, seed=9); E.comb((.52, -.42, -.35), (.85, -.1, .5), wide=.34, live=.25, seed=4); E.pose(-.16, .05, .05)
    echo(E, far='slats', colour=(.045, .085, .080), more=lambda t: E.look(.30*once(t, .30, .30, .04) - .12*once(t, .72, .12, .03), .0), seed=3)
def announcer():  # a voice for announcements, through a brass grille
    E = Echo(seed=9, pieces=8, man=.75); c = (0, -.66); E.open(ellipse(*c, .31, .31)).build().stand('rings').bust(seed=12); E.inside(bare=[((0, -.66, 0), .45)]); m, dim = shining('voice', (.35, .82, 1.0), 6)
    with at(parent=E.head), at(move(0, -.66, .16), turn('X', .05)):
        hoop((0, 0, -.30), (0, 0, 1), [(0, .29), (.24, .29), (.24, .36), (.36, .37), (.40, .34), (.38, .29), (.10, .27)], BRASS, 64, .012); lathe((0, 0, -.26), (0, 0, 1), [(0, .27), (.02, .27)], m, 40, 0); rivets([(.335*math.sin(a), .335*math.cos(a), .10) for a in np.arange(12)*T/12], (0, 0, 1), GOLD, .022)
        bars = []
        for k in range(-3, 4): w = math.sqrt(.285**2 - (k*.078)**2); bars.append((box((0, k*.078, .035), (w, .017, .030), BRASS, .010), k))
        [box((x, 0, .01), (.012, .27, .02), GRAPHITE, .004) for x in (-.13, .13)]
    g = glimmer((0, -.66, .55), 1.4, parent=E.head); E.pose(.34, -.05, .02); says = lambda t: sum(abs(math.sin(t*170 + k))*once(t, a, w, .012) for k, (a, w) in enumerate(((.20, .10), (.34, .05), (.43, .16), (.66, .07))))
    def more(t):
        k = says(t); dim(.18 + .9*k); g.data.energy = .3 + 2.4*k
        for o, i in bars: o.location.z = .006*k*math.sin(t*900 + i*1.7)
    echo(E, far='slats', more=more, seed=4)
def weather_eye():  # one eye for the weather
    E = Echo(seed=13, pieces=9, man=.45); E.open(ellipse(.33, .0, .235, .235)).build().stand('post').bell(); E.inside(bare=[((.33, 0, 0), .42)]); blades = group('blades', E.head)
    with at(parent=E.head), at(move(.33, .0, .06), turn('Y', .10)):
        hoop((0, 0, -.30), (0, 0, 1), [(0, .23), (.20, .23), (.20, .30), (.27, .31), (.29, .265), (.52, .255), (.53, .285), (.60, .285), (.61, .25), (.60, .215), (.34, .19)], BRASS, 64, .010); hoop((0, 0, -.30), (0, 0, 1), [(.36, .235), (.36, .27), (.44, .27), (.44, .235)], GRAPHITE, 48, .008); rivets([(.262*math.sin(a), .262*math.cos(a), -.02) for a in np.arange(8)*T/8], (0, 0, 1), GOLD, .020); [box((.268*math.sin(a), .268*math.cos(a), .10), (.006, .006, .035), GOLD, 0) for a in np.arange(36)*T/36]
        ball((0, 0, .02), .215, GLASS, (1, 1, .62), 40); ball((.0, .0, .10), .055, COLD, (1, 1, .4), 20)
    move_blades = move(.33, 0, .06) @ turn('Y', .10) @ move(0, 0, .165)
    with at(parent=blades): [mesh('blade', [(.205*math.cos(a), .205*math.sin(a), k*.002), (.205*math.cos(a + .9), .205*math.sin(a + .9), k*.002), (.085*math.cos(a + 1.35), .085*math.sin(a + 1.35), k*.002), (.10*math.cos(a + .5), .10*math.sin(a + .5), k*.002)], [[0, 1, 2, 3]], GRAPHITE, smooth=False) for k, a in enumerate(np.arange(9)*T/9)]
    E.pose(-.36, .04, -.06); turned = lambda t: 1.3*once(t, .18, .24, .05) - .7*once(t, .60, .16, .04); blades.matrix_local = to_blender(move_blades)
    echo(E, far='isobars', colour=(.08, .10, .11), sway=(.05, .02, .01), more=lambda t: setattr(blades, 'matrix_local', to_blender(move_blades @ turn('Z', turned(t)))), seed=5)
def mended():  # dropped once, and put together again with gold
    E = Echo(seed=21, pieces=15, man=.25, mat=porcelain('warm', (.55, .52, .47), .35, .2)).build(thick=.05, uneven=.014); E.mend(wide=.027, high=.034); E.stand('bellows').bust(seed=14, pieces=12); E.pose(.22, .10, .07); g = lamp('AREA', (0, 3, 9), (0, 0, 0), 0, (1, .85, .6), .5)
    def more(t): u = float(np.clip((t - .30)/.45, 0, 1)); g.location = Vector(B(np.array([-7 + 14*u, 2.0, 8.0]))); g.rotation_euler = (-g.location).to_track_quat('-Z', 'Y').to_euler(); g.data.energy = 900*math.sin(math.pi*u)**2
    echo(E, far='cells', colour=(.085, .075, .060), light=(1.0, .72, .42), glow=1.3, rimc=(2.4, 1.6, .95), more=more, seed=6)
def hanged():  # on its hooks, waiting for somebody to need it
    E = Echo(seed=17, pieces=9, man=.5).build(lost=[(-.6, .75, -.2)]); E.inside(bare=[((-.55, .75, -.1), .60)]); E.comb((-.45, .70, -.20), (-.70, .50, .55), wide=.6, live=.4, seed=2)
    with at(parent=E.head):
        for k, (x, z) in enumerate(((-.42, -.35), (.42, -.35), (0, -1.05), (.18, .02), (-.20, .0))):
            h = E.seen.ray_cast(Vector((x, 4, z)), Vector((0, -1, 0))); p = np.array(h[0]); lathe(p, np.array(h[1]), [(-.03, .10), (.03, .10), (.05, .06), (.16, .05)], GOLD, 24, .01); q = curve([p + np.array(h[1])*.12, p + [x*.1, .5, 0], (x*.7, 2.0, -.5 + z*.4), (x*.6, 4.5, -.6)], 40); tube(q, .035 if k < 3 else .022, BRAID if k < 3 else COPPER, 10)
        r = np.random.default_rng(4); lathe((0, -1.0, -.66), (0, -1, -.12), [(0, .40), (.10, .46), (.18, .46), (.22, .40), (.22, .2)], GOLD, 56, .012)
        for k in range(17): a = k*T/17; w = r.uniform(.12, .36); long = r.uniform(.5, 1.7); p = curve([(w*math.sin(a), -1.15, -.68 + w*math.cos(a)), (w*1.3*math.sin(a + .3), -1.25 - long*.5, -.70 + w*1.3*math.cos(a + .3)), (w*1.5*math.sin(a + .8), -1.25 - long, -.72 + w*1.5*math.cos(a + .8))], 30); c = r.choice([.030, .045, .055]); tube(p, c, (RUBBER, BRAID, COPPER)[k % 3], 10); lathe(p[-1], p[-1] - p[-2], [(-.10, c*1.25), (.04, c*1.25), (.05, c*.5), (.17, c*.4)], GOLD, 14, .006)
    E.PIVOT = np.array([0, 2.6, -.6]); E.pose(.24, .14, .16); echo(E, aim=(0, -.25, -.3), far='pipes', colour=(.055, .070, .105), sway=(.07, .012, .035), passes=(.40, .35), seed=7)
def tide_gauge():  # the marks show how high the water came
    glaze = porcelain('gauge', (.47, .50, .51), .9, .6, tide=-.32); E = Echo(seed=24, pieces=8, man=.4, mat=glaze).build(); BLUE = plain('blue', (.018, .070, .13), .35); on = lambda y, w, h: (lambda p: p[:, 2] + .5, lambda p: w - np.abs(p[:, 0] + .33), lambda p: h - (p[:, 1] - y), lambda p: h + (p[:, 1] - y))
    for k in range(17): y = -1.0 + .125*k; x0, x1 = -.64, (-.10 if k % 8 == 4 else -.34 if k % 2 == 0 else -.46); E.paint(BLUE, lambda p: p[:, 2] + .60, lambda p: p[:, 0] - x0, lambda p: x1 - p[:, 0], lambda p: .017 + y - p[:, 1], lambda p: .017 - y + p[:, 1])
    E.inside(); E.stand('rings').bust(mat=glaze, seed=6); level = glaze.node_tree.nodes['level'].outputs[0]; E.pose(-.14, .02, -.05); echo(E, far='isobars', colour=(.045, .085, .11), more=lambda t: setattr(level, 'default_value', -.32 + .58*math.sin(math.pi*t)**2 + .008*math.sin(3*T*t)), seed=8)
def barnacled():  # it stood in the sea for a long time
    E = Echo(seed=27, pieces=8, man=.55, mat=porcelain('sea', (.36, .42, .37), 1.0, 1.0)).build(); E.inside(soul('deep', 5, .25, (.10, .80, .60))); r = np.random.default_rng(5); SHELL = metal('shell', (.36, .33, .27), .75, .0, metallic=0, wear=.4, bright=(.62, .58, .50), soot=.2); v, t = E.full; c = v[t][:, :, REST].mean(1); o = rows(v[t][:, :, OUT].mean(1)); grow_ = smoothstep(.9*c[:, 0] - .75*c[:, 1] + .25*np.sin(c[:, 1]*5 + c[:, 2]*4), .05, .75)*(c[:, 2] > -.9)*(np.hypot(c[:, 0] - .33, c[:, 1]) > .27)*(np.hypot(c[:, 0]*.7, c[:, 1] + .74) > .16)*(o @ np.array([.2, 0, 1]) > -.2); placed, fans = [], []
    for i in r.choice(len(t), 9000, p=grow_/grow_.sum()):
        w = r.uniform(.028, .10)*(.6 + .4*grow_[i])
        if any(np.linalg.norm(c[i] - q) < .85*(w + u) for q, u in placed): continue
        placed.append((c[i], w))
        if len(placed) > 330: break
    n = 14; a = np.arange(n)*T/n; verts, faces = [], []
    for q, w in placed:
        i = np.argmin(np.linalg.norm(c - q, axis=1)); M = frame_to(o[i] + r.normal(0, .16, 3))[:3, :3]; h = w*r.uniform(.8, 1.5); b = len(verts)*n
        for y, u in ((-.02, 1.0), (h*.35, .82), (h, .50), (h*.96, .36), (h*.35, .28)): f = w*u*(1 + .13*np.cos(a*7 + q[0]*30)*(u > .4)); verts.append(np.stack([f*np.cos(a), np.full(n, y) + .10*h*np.sin(a*2 + q[1]*9)*(u < .6), f*np.sin(a)], -1) @ M.T + q)
        faces += [[b + j for j in f] for f in grid(5, n, True)]
        if w > .066 and len(fans) < 16 and o[i][2] > .4: fans.append((q, M, w, r.random()))
    with at(parent=E.head):
        mesh('shells', np.concatenate(verts), [f[::-1] for f in faces], SHELL); weed = plain('weed', (.030, .085, .045), .30, Coat_Weight=.6)
        for k in range(9): p, d = E.ray(.10 + .07*k, -.86 - .03*(k % 3), .02); long = r.uniform(.45, 1.1); tube(curve([p, p + [.02, -.15, .07], p + [r.uniform(-.1, .1), -long*.6, .02], p + [r.uniform(-.1, .1), -long, -.02]], 24), np.linspace(.030, .006, 24), weed, 8)
    feathers = []
    for q, M, w, ph in fans:
        g = group('fan', E.head); X = np.eye(4); X[:3, :3] = M; X[:3, 3] = q; g.matrix_local = to_blender(X)
        with at(parent=g): [tube(curve([(0, 0, 0), (math.sin(b)*w*.35, w*1.4, .3*w), (math.sin(b)*w*1.1, w*2.1, w*.9)], 9), np.linspace(.0065, .002, 9), weed, 5) for b in np.linspace(-1.1, 1.1, 7)]
        feathers.append((g, X, ph))
    def more(t):
        for g, X, ph in feathers: u = max(0, math.sin(T*(2*t + ph)))**.6; g.matrix_local = to_blender(X @ grow(.35 + .65*u, .25 + .75*u, .35 + .65*u))
    more(0); E.stand('post').bell(mat=E.mat); E.pose(-.28, .05, -.07); echo(E, far='slats', colour=(.022, .055, .046), light=(.25, .80, .62), glow=1.3, rimc=(.7, 2.3, 1.7), fill=(.07, .34, .27), more=more, seed=9)
def wind_cups():  # cups to count the wind with
    E = Echo(seed=30, pieces=8, man=.30).build().stand('rings').bust(seed=17); E.inside(); g = group('cups', E.head); foot = np.array([0, 1.18, -.55])
    with at(parent=E.head): lathe(foot, (0, 1, 0), [(-.10, .26), (.04, .24), (.08, .14), (.30, .05), (.42, .05), (.43, .085), (.50, .085), (.52, .04)], GOLD, 40, .012); a = np.linspace(0, T, 80); rivets([foot + [.20*math.sin(q), .07, .20*math.cos(q)] for q in np.arange(8)*T/8], (0, 1, 0), BRASS, .022)
    with at(parent=g):
        lathe((0, 0, 0), (0, 1, 0), [(-.06, .07), (.06, .07), (.10, .03)], BRASS, 24, .01)
        for k in range(3):
            q = k*T/3; d = np.array([math.sin(q), 0, math.cos(q)]); side = np.array([d[2], 0, -d[0]]); rod((0, 0, 0), d*.80, .020, GOLD, 10); u = np.linspace(0, np.pi/2, 12); R = .235; out, back = [(R*math.sin(b), -R*math.cos(b)) for b in u][::-1], [(R*.92*math.sin(b), -R*.92*math.cos(b)) for b in u]; glazed(lathe(d*.86, side, [(z, w) for w, z in out + back], WHITE, 40, 0)); tube(np.stack([d*.86 + d*R*math.cos(b)*.97 + np.array([0, 1, 0])*R*math.sin(b)*.97 for b in np.linspace(0, T, 40)]), .014, GOLD, 8)
    put_ = lambda t: setattr(g, 'matrix_local', to_blender(move(*(foot + [0, .55, 0])) @ turn('Y', .5 + T*(t + .10*math.sin(T*t))))); put_(0); E.pose(.20, .05, .02); echo(E, aim=(0, -.05, -.3), dist=17.0, far='isobars', colour=(.08, .10, .11), more=put_, passes=(.55, .35), seed=10)
def nursery():  # from a programme for children
    E = Echo(seed=33, pieces=7, wide=('right',), man=.10, age=.42, weight=.55, calm=.55, shape={'nose-scale-vert-decr': .5, 'x-cheek-volume-incr': .5, 'head-round': .4}, mat=porcelain('nursery', (.56, .54, .50), .55, .25)).build(); cheek = lambda s_: lambda p: np.where(p[:, 2] > -.5, .155 - np.hypot(p[:, 0] - s_*.47, p[:, 1] + .42), -1); E.paint(RED, cheek(1)); E.paint(RED, cheek(-1)); lips = lambda p: np.where(p[:, 2] > -.1, .062 + .018*np.cos(p[:, 0]*22) - np.hypot(p[:, 0]*.31, p[:, 1] + .735 - .30*p[:, 0]**2), -1); E.paint(RED, lips)
    for s in (1, -1):
        for k in range(4): x, y = s*(.22 + .085*k), -.155 + .012*(k - 1.5)**2; d = np.array([s*(k - 1.2)*.28, -1.0]); d /= np.linalg.norm(d); n = np.array([d[1], -d[0]]); E.paint(INK, lambda p: p[:, 2] + .5, lambda p: .016 - (p[:, :2] - [x, y]) @ n, lambda p: .016 + (p[:, :2] - [x, y]) @ n, lambda p: (p[:, :2] - [x, y]) @ d, lambda p: .13 - (p[:, :2] - [x, y]) @ d)
        E.paint(INK, lambda p: p[:, 2] + .5, lambda p: .15 - np.abs(p[:, 0] - s*.34), lambda p: .016 - (p[:, 1] - .30 + 1.3*(p[:, 0] - s*.34)**2), lambda p: .016 + (p[:, 1] - .30 + 1.3*(p[:, 0] - s*.34)**2))
    E.inside(); FELT = cloth('felt', (.46, .040, .030), 0, worn=.6); FRILL = cloth('frill', (.62, .58, .50), 0, worn=.6); lean = turn('Z', -.22) @ turn('X', -.18)
    with at(parent=E.head), at(move(-.12, 1.02, -.52), lean): ob = lathe((0, 0, 0), (0, 1, 0), [(0, .56), (.02, .60), (.10, .59), (.12, .54), (.6, .30), (1.15, .05), (1.18, .02)], FELT, 48, .01); ball((0, 1.22, 0), .12, FRILL, (1, 1, 1), 20); tube(np.stack([.585*np.cos(np.linspace(0, T, 60)), np.full(60, .06), .585*np.sin(np.linspace(0, T, 60))], -1), .055, FRILL, 12); [ball((.44*math.cos(a), .32, .44*math.sin(a)), .055, GOLD, seg=14) for a in np.arange(7)*T/7]
    E.stand('post').bell(mat=E.mat)
    with at(parent=E.body):
        for y, w0, w1, n in ((-1.62, .30, 1.16, 13), (-1.78, .34, 1.42, 15)): a = np.linspace(0, T, 480, endpoint=False); k = np.linspace(0, 1, 10); A, K = np.meshgrid(a, k); R = w0 + (w1 - w0)*K; Y = y - .30*K**1.6 + .115*K*np.sin(A*n); mesh('frill', np.stack([R*np.sin(A), Y, -.72 + R*np.cos(A)*.92], -1).reshape(-1, 3), grid(10, 480, True), FRILL).modifiers.new('t', 'SOLIDIFY').thickness = .02; tube(np.stack([(w1 + .0)*np.sin(a), y - .30 + .115*np.sin(a*n), -.72 + w1*np.cos(a)*.92], -1), .016, RED, 6)
    E.pose(.14, .03, -.16); echo(E, aim=(0, -.18, -.3), dist=16.2, far='cells', colour=(.085, .055, .075), light=(1.0, .55, .62), glow=1.4, key=(3.0, 2.8, 2.6), opens=(.34, .24), looks=(.14, .02), seed=11)
def blank():  # nobody has decided whose face this one gets
    E = Echo(seed=36, pieces=7, man=.45); C = np.array([0, .05, -.58]); n, m = 220, 400; A, B_ = np.meshgrid(np.linspace(.002, np.pi - .002, n), np.linspace(0, T, m, endpoint=False), indexing='ij'); d = np.stack([np.sin(A)*np.sin(B_), np.cos(A), np.sin(A)*np.cos(B_)], -1); r = np.array([(lambda h: 3 - h[3] if h[0] is not None else .9)(E.seen.ray_cast(Vector((C + q*3).tolist()), Vector((-q).tolist()))) for q in d.reshape(-1, 3)]).reshape(n, m)
    for _ in range(260): r = (r + np.roll(r, 1, 1) + np.roll(r, -1, 1) + np.vstack([r[:1], r[:-1]]) + np.vstack([r[1:], r[-1:]]))/5
    p = (C + d*(r + .02)[..., None]).reshape(-1, 3); q = np.array(grid(n, m, True)); t = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); w = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); sign = np.sign((w*(p[t[:, 0]] - C)).sum(1).mean()); t, w = (t, w) if sign > 0 else (t[:, ::-1], -w); o = np.zeros_like(p); [np.add.at(o, t[:, k], w) for k in range(3)]; v, t = sheet(p, t, rows(o)); E.whole = cut(v, t, p[:, 1] + 1.12 - .30*smoothstep(-p[:, 2], .3, 1.3)); E.known()
    slit = lambda p: np.where(p[:, 2] > -.3, np.hypot(np.maximum(np.abs(p[:, 0]) - .17, 0), p[:, 1] + .70) - .016, 1.0); E.open(slit); E.build(); LEAD = plain('lead', (.035, .037, .042), .45); front = lambda p: p[:, 2] + .5; line_ = lambda f, w=.0055: (front, lambda p: w - f(p), lambda p: w + f(p))
    E.paint(LEAD, *line_(lambda p: p[:, 0]), out=.002); [E.paint(LEAD, *line_(lambda p, y=y: p[:, 1] - y - .02*p[:, 0]**2), out=.002) for y in (0, -.36)]; E.paint(LEAD, *line_(lambda p: p[:, 1] + .70), lambda p: np.abs(p[:, 0]) - .24, out=.002)
    for s in (1, -1): E.paint(LEAD, *line_(lambda p: (np.hypot(p[:, 0] - s*.33, (p[:, 1])*1.7) - .17)), out=.002); E.paint(LEAD, *line_(lambda p: p[:, 0] - s*.33), lambda p: .24 - np.abs(p[:, 1]), out=.002)
    for k in range(-4, 11): E.paint(LEAD, *line_(lambda p: p[:, 1] - k*.09), lambda p: (.075 if k % 5 == 0 else .04) - np.abs(p[:, 0]), out=.002)
    E.inside(soul('within', 7, .8), deep=.14); E.stand('bellows').bust(seed=19); E.pose(.18, .0, .05); echo(E, far='slats', colour=(.075, .080, .085), sway=(.07, .015, .02), passes=(.40, .3), seed=12)

(shut_eyes, lamp_in_brow, half, announcer, weather_eye, mended, hanged, tide_gauge, barnacled, wind_cups, nursery, blank)[me_]()

# Steady Drizzle told gardeners how much rain to expect. Now it grows runner beans, and one of them has taken.
from masks import *
T = 2*math.pi; E = Echo(seed=46, pieces=8, wide=('left',), man=.45, calm=.4, age=.6).open(shard(-.46, .74, .34, 9)).build().stand('cables'); E.inside(bare=[((-.55, .68, -.15), .70)]); E.comb((-.45, .62, -.25), (-.65, .45, .60), wide=.75, live=.12, seed=7); r = np.random.default_rng(4)
LEAF, nt = material('leaf'); n = N(nt); co = n('UVMap'); x, y = n('SeparateXYZ', 0, Vector=co), n('SeparateXYZ', 1, Vector=co); mid = n.math('ABSOLUTE', n.math('SUBTRACT', x, .5)); vein = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.times(n.math('SUBTRACT', y, n.times(mid, .75)), 7.0)), .5)); line_ = n.math('MAXIMUM', n.step(mid, .035, .010), n.times(n.step(vein, .07, .02), n.step(mid, .5, .1))); patch = n('TexNoise', Vector=n('TexCoord', 3), Scale=3.0, Detail=5.0); c = n.mix(n.step(patch, .3, .7), (.028, .085, .022), (.060, .150, .030)); c = n.mix(n.times(line_, .6), c, (.16, .26, .09)); c = n.mix(n.times(n.step(patch, .62, .75), .7), c, (.20, .13, .03)); n.end(n('BsdfPrincipled', Base_Color=c, Roughness=.42, Coat_Weight=.35, Coat_Roughness=.2, Subsurface_Weight=.2, Subsurface_Radius=(.3, .8, .1), Subsurface_Scale=.1, Normal=n('Bump', Strength=.6, Distance=.03, Height=n.times(line_, -1.0))))
STEM = plain('stem', (.075, .15, .035), .5); PETAL = plain('petal', (.62, .030, .018), .45, Subsurface_Weight=.3, Subsurface_Scale=.05); CLAY = metal('clay', (.30, .105, .050), .85, .0, metallic=0, wear=.6, bright=(.50, .24, .14), soot=.4); SOIL = metal('soil', (.030, .020, .014), .95, .0, metallic=0, wear=0); things = []
def grown(make, M): g = group('leaf', E.head); q = at(parent=g); q.__enter__(); make(); q.__exit__(None, None, None); things.append((g, M, r.uniform(0, 6), r.uniform(.05, .12))); g.matrix_local = to_blender(M)
def leaf():
    u, v = np.meshgrid(np.linspace(0, 1, 15), np.linspace(0, 1, 22), indexing='ij'); w = .30*np.clip(v, 0, 1)**.42*np.clip(1 - v, 0, 1)**.80*1.75; s = (u - .5)*2; p = np.stack([s*w, v*.62 - .05*np.abs(s)*(v < .15), .16*np.abs(s)**1.5*w*3 - .22*v**2 + .018*np.sin(v*22 + 0*s)*np.abs(s)], -1); o = mesh('leaf', p.reshape(-1, 3), grid(15, 22, False), LEAF, uv=np.stack([u, v], -1).reshape(-1, 2)); o.modifiers.new('t', 'SOLIDIFY').thickness = .008; tube(curve([(0, -.16, -.06), (0, -.06, 0), (0, .05, 0)], 8), .010, STEM, 6)
def bloom():
    for s in (1, -1): ball((s*.055, .035, .0), .075, PETAL, (.85, 1.1, .45), 16)
    ball((0, -.045, .05), .060, PETAL, (1.0, 1.1, .8), 16); ball((0, .02, .055), .026, plain('heart', (.55, .16, .08), .5), seg=10); lathe((0, .10, -.02), (0, -1, .2), [(0, .008), (.05, .035), (.09, .030)], STEM, 10, .004)
stems = []
with at(parent=E.head):
    for s, phase, turns in ((1, .3, 1.35), (-1, 3.4, 1.2), (1, 4.6, .95), (-1, 1.9, 1.1)):
        a = np.linspace(0, turns*T, 130); u = a/a[-1]; y = -1.55 + 2.65*u; g = a*s + phase; p = []
        for yy, gg in zip(y, g):
            d = np.array([math.sin(gg), 0, math.cos(gg)]); c = np.array([0, min(yy, 1.0), -.55]); h = E.seen.ray_cast(Vector((c + d*3).tolist()), Vector((-d).tolist())); w = 3 - h[3] if h[0] is not None else .55; p.append(np.array([0, yy, -.55]) + d*(max(w, .50) + .055))
        p = np.array(p); q = p.copy()
        for _ in range(10): q[1:-1] = (q[:-2] + q[2:])/2*.6 + q[1:-1]*.4
        tube(q, np.linspace(.036, .013, 130), STEM, 10); stems.append(q)
for q in stems:
    for i in r.choice(np.arange(16, 128), 15, replace=False):
        o = q[i] - np.array([0, q[i][1], -.55]); o /= np.linalg.norm(o); front = abs(q[i][0]) < .60 and q[i][2] > -.4 and -1.0 < q[i][1] < .80
        if front and r.random() < .93: continue
        side = math.atan2(o[0], o[2]); grown(leaf, move(*(q[i] + o*.03)) @ turn('Y', side) @ turn('X', r.uniform(.35, .95)) @ turn('Z', r.uniform(-2.4, 2.4)) @ move(0, .12, .02) @ grow(r.uniform(.60, 1.20)))
for q, i in ((stems[0], 60), (stems[1], 96), (stems[2], 100), (stems[0], 118), (stems[1], 40)):
    o = q[i] - np.array([0, q[i][1], -.55]); o /= np.linalg.norm(o)
    for k in range(3): grown(bloom, move(*(q[i] + o*(.10 + .03*k) + [.07*(k - 1), .10*k, 0])) @ turn('Y', math.atan2(o[0], o[2]) + r.uniform(-.4, .4)) @ grow(1.35 - .16*k))
def pod(): p = curve([(0, 0, 0), (.02, -.25, .04), (0, -.55, .05), (-.04, -.80, .02)], 40); tube(p, .048 + .005*np.cos(np.linspace(0, 7*T, 40)), STEM, 10)
grown(pod, move(*(stems[1][70]*[1.05, 1, 1.05])))
with at(parent=E.body): lathe((0, -4.0, -.60), (0, 1, 0), [(0, 1.15), (1.25, 1.42), (1.27, 1.56), (1.62, 1.62), (1.66, 1.58), (1.66, 1.46), (1.45, 1.42)], CLAY, 96, .02); lathe((0, -2.55, -.60), (0, 1, 0), [(-.1, 1.45), (0, 1.44), (.10, .7), (.12, .1)], SOIL, 60, 0); [ball((w*math.sin(a), -2.46, -.6 + w*math.cos(a)), s_, SOIL, (1, .7, 1), 10) for a, w, s_ in zip(r.uniform(0, 6.3, 60), r.uniform(.6, 1.4, 60), r.uniform(.03, .10, 60))]; q = at(move(0, -3.05, .90), turn('X', -.10)); q.__enter__(); mark(.17, GOLD, .02); q.__exit__(None, None, None); lathe((.95, -2.5, .25), (.12, 1, .1), [(0, .02), (.62, .02)], GOLD, 8, 0); q = at(move(1.04, -1.80, .32), turn('Z', .08)); q.__enter__(); box((0, 0, -.014), (.24, .14, .012), WHITE, .01); names(1, 2, .40, .20, INK, 9); q.__exit__(None, None, None)
run = drops(E, [(.38, -.10, -1.0, .15), (-.30, -.12, -1.0, .60), (.05, .60, -.30, .85), (.55, .3, -.8, .40)], .028)
def more(t):
    run(t)
    for g, M, ph, w in things: g.matrix_local = to_blender(M @ turn('X', w*(math.sin(T*t + ph) + .4*math.sin(T*3*t + ph*2))) @ turn('Z', w*.5*math.sin(T*2*t + ph)))
more(0); E.pose(.20, .06, .06); echo(E, aim=(0, -.40, -.3), dist=16.0, far='cells', colour=(.055, .085, .065), light=(.75, 1.0, .75), glow=1.2, key=(2.9, 3.0, 2.8), rimc=(1.2, 2.1, 2.0), opens=(.46, .22), looks=(-.12, -.05), more=more, seed=26)

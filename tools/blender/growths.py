# What the Hiveswarm's portraits are made of. A rhythm is nobody, so its picture is the thing it remembers, as the body has regrown it:
# wet flesh with light behind it, shells, eyes, legs and slime. The camera sees 4.4 across and 5.5 up and down around the middle.
from hive import *
from camera import *
TAU = 2*math.pi; dice = np.random.default_rng(11)

# ---- Shapes that run into each other. f(points) tells how far outside a point lies, and carve() makes the surface where that is 0.
def ell(p, c, r): q = p - np.array(c, float); r = np.broadcast_to(np.array(r, float), 3); a = np.linalg.norm(q/r, axis=-1); return a*(a - 1)/np.maximum(np.linalg.norm(q/r**2, axis=-1), 1e-6)
def caps(p, a, b, r, s=None): a, b = np.array(a, float), np.array(b, float); d = b - a; k = np.clip((p - a) @ d/(d @ d), 0, 1); return np.linalg.norm(p - a - d*k[..., None], axis=-1) - (r + ((s if s is not None else r) - r)*k)
def ring3(p, c, R, r): q = p - np.array(c, float); return np.hypot(np.hypot(q[..., 0], q[..., 1]) - R, q[..., 2]) - r
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0)/k; return np.minimum(a, b) - h*h*k/4
def smax(a, b, k): return -smin(-a, -b, k)
def lumps(p, scale, seed=0): x, y, z = (p[..., i]*scale + seed*1.7 + i for i in range(3)); return (np.sin(x + 1.3*np.sin(y*.9 + z*.4))*np.sin(y*1.1 + 1.1*np.sin(z*.8)) + .5*np.sin(2.1*x + z)*np.sin(1.9*z + 1.4*np.sin(y*1.7)))/1.5
def carve(f, lo, hi, step, mat, name='carved'):
    lo, hi = np.array(lo, float), np.array(hi, float); n = np.ceil((hi - lo)/step).astype(int) + 1; d = f(np.stack(np.meshgrid(*(lo[i] + step*np.arange(n[i]) for i in range(3)), indexing='ij'), -1)); inside = d < 0
    side = lambda o: d[tuple(slice(o[i], n[i] - 1 + o[i]) for i in range(3))]; total, count = np.zeros((*(n - 1), 3)), np.zeros(n - 1)
    for i in range(3):
        for o in ((0, 0), (0, 1), (1, 0), (1, 1)):
            a = [*o[:i], 0, *o[i:]]; b = [*o[:i], 1, *o[i:]]; u, v = side(a), side(b); cross = (u < 0) != (v < 0); t = np.where(cross, u/np.where(cross, u - v, 1), 0); count += cross
            for k in range(3): total[..., k] += cross*(a[k] + (t if k == i else 0))
    live = count > 0; index = np.full(n - 1, -1); index[live] = np.arange(live.sum()); v = lo + step*(np.argwhere(live) + total[live]/count[live][:, None]); faces = []
    for i in range(3):
        j, k = (i + 1) % 3, (i + 2) % 3; a, b = (inside[tuple(slice(s, n[x] - 1 + s) if x == i else slice(None) for x in range(3))] for s in (0, 1)); q = np.argwhere(a != b); q = q[(q[:, j] > 0) & (q[:, j] < n[j] - 1) & (q[:, k] > 0) & (q[:, k] < n[k] - 1)]; e = np.eye(3, dtype=int)
        f4 = np.stack([index[tuple((q - x*e[j] - y*e[k]).T)] for x, y in ((1, 1), (0, 1), (0, 0), (1, 0))], -1); out = a[tuple(q.T)]; faces.append(np.where(out[:, None], f4, f4[:, ::-1]))
    return mesh(name, v, np.concatenate(faces).tolist(), mat)
def pick(ob, count, keep=None):  # places on a skin, and which way is out there
    p, n = G(points(ob).astype(float)), G(points(ob, 'normal').astype(float)); i = np.arange(len(p)) if keep is None else np.nonzero(keep(p, n))[0]; i = dice.choice(i, min(count, len(i)), replace=False); return p[i], n[i]
def front(ob, x, y): p, n = G(points(ob).astype(float)), G(points(ob, 'normal').astype(float)); i = np.argmax(p[:, 2] - 40*((p[:, 0] - x)**2 + (p[:, 1] - y)**2)); return p[i], n[i]  # the skin seen at x, y

# ---- Skins
def film(name, pale, blush, vein, thin=.6, veins=.9, shine=(1, .34, .12), relief=1.0, rough=.22):
    """A skin so thin that light from behind comes through it, and its veins stay dark."""
    m, nt = material(name); n = N(nt); co = rest(n); w = stir(n, co, 1.2, .7); low = n('TexNoise', Vector=co, Scale=.8, Detail=4.0); fine = n('TexNoise', Vector=co, Scale=7.0, Detail=6.0); big = cracks(n, w, veins, .055); small = n.times(cracks(n, stir(n, co, 2.0, .4), veins*3.1, .08), n.step(low, .36, .58)); dark = n.math('MAXIMUM', big, n.times(small, .6))
    c = n.mix(n.step(low, .35, .65), pale, blush); c = n.mix(n.times(dark, .85), c, vein); through = n.mix(n.times(dark, .9), n.mix(n.step(fine, .35, .7), shine, tuple(v*.6 for v in shine)), tuple(v*.12 for v in shine))
    b = n('BsdfPrincipled', Base_Color=c, Roughness=n('MapRange', Value=fine, From_Min=.3, From_Max=.7, To_Min=rough*.6, To_Max=rough*1.5), Subsurface_Weight=.25, Subsurface_Radius=(1.0, .35, .15), Subsurface_Scale=.3, Coat_Weight=1.0, Coat_Roughness=.05, Coat_IOR=1.4)
    n.end(n('MixShader', Fac=thin, i1=b, i2=n('BsdfTranslucent', Color=through)), height=n.times(n.plus(n.times(low, .08), n.times(big, .030), n.times(small, .012), n.times(fine, .014)), relief)); return m
PALE = flesh('pale', (.70, .50, .36), (.60, .27, .20), (.20, .060, .050), (.24, .015, .030), veins=.75, boils=.35, folds=.7, thin=.75)
SORE = flesh('sore', (.52, .24, .17), (.42, .11, .085), (.10, .018, .016), (.17, .008, .022), veins=.8, boils=.45, thin=.6)
MURK = flesh('murk', (.110, .040, .030), (.075, .020, .018), (.014, .005, .005), (.040, .004, .006), veins=.7, boils=.3, thin=.3)
SLATE = shell('slate', (.016, .010, .009), (.060, .026, .017), (.26, .12, .050), marks=0, rough=.20)
OX = shell('ox', (.045, .013, .008), (.150, .042, .020), (.46, .22, .09), rough=.16)
LIMB = shell('limb', (.020, .010, .007), (.095, .036, .016), (.42, .22, .10), rings=2.0, relief=.35)
BONE = simple('bone', (.60, .47, .29), .24, Subsurface_Weight=.4, Subsurface_Radius=(.5, .3, .15), Subsurface_Scale=.2, Coat_Weight=1.0, Coat_Roughness=.06)
BROW = flesh('brow', (.50, .22, .16), (.40, .11, .085), (.12, .020, .018), (.22, .010, .022), boils=0, veins=2.2, relief=.10, thin=.5)
SPIT = simple('spit', (.86, .82, .30), .03, Transmission_Weight=.90, IOR=1.36, Emission_Color=(.75, .62, .12), Emission_Strength=.045, Coat_Weight=1.0, Coat_Roughness=.02)
CLAW = horn('claw', (.030, .011, .007), (.62, .34, .13), relief=.2); FANG = horn('fang', (.20, .075, .030), (.78, .62, .38), relief=.15)
YOUNG = simple('young', (.46, .27, .14), .20, Subsurface_Weight=.4, Subsurface_Radius=(1.0, .5, .2), Subsurface_Scale=.25, Coat_Weight=1.0, Coat_Roughness=.05); EMBER = lit('ember', (1, .36, .08), 7)
def glare():  # an eye with something in it: a slit in a ring of dull gold, far down under the gleam. u runs from the middle of the look
    m, nt = material('glare'); n = N(nt); uv = n('UVMap'); u, v = n('SeparateXYZ', 0, Vector=uv), n('SeparateXYZ', 1, Vector=uv); streak = n('TexNoise', Vector=n('CombineXYZ', X=n.times(u, 3.0), Y=n.times(v, 60.0)), Scale=1.0, Detail=4.0); slit = n.plus(.045, n.times(n.math('POWER', n.math('ABSOLUTE', n.math('SINE', n.times(v, TAU))), 5.0), .10)); d = n.math('SUBTRACT', u, slit)
    iris = n.times(n.step(d, 0, .012), n.math('SUBTRACT', 1, n.step(u, .20, .25))); c = n.mix(n.times(iris, n.step(streak, .30, .68)), (.006, .003, .002), (.62, .27, .035)); n.end(n('BsdfPrincipled', Base_Color=c, Roughness=.25, Emission_Color=c, Emission_Strength=.25, Coat_Weight=1.0, Coat_Roughness=.01, Coat_IOR=1.6)); return m
GLARE = glare()

def larva():  # what turns over in an egg of radius 1: a ringed grub, curled up, with a head and small hooked legs
    a = np.linspace(-2.7, 1.75, 90); k = np.linspace(0, 1, 90); fat = .235*np.clip(np.sin(np.pi*np.clip(k*.84 + .12, 0, 1)), 0, 1)**.55*(1 + .11*np.abs(np.sin(k*32)) - .05); tube(np.stack([np.cos(a)*.50, np.sin(a)*.50, .10*np.sin(a*2)], -1), fat, YOUNG, 26, 'larva'); c = np.array([math.cos(1.95), math.sin(1.95), 0])*.50; ball(c, .215, GRUBHEAD, (1, 1, .95), 26, 'larva')
    for s in (1, -1): ball(c + [-.05 + .02*s, .05 + .06*s, .19], .045, EMBER, seg=12, name='larva'); jaw([c + [-.17, .02 + .07*s, .05], c + [-.30, .02 + .10*s, .08], c + [-.36, .02 + .01*s, .10]], [.035, .03, .004], GRUBHEAD, (), 14, name='larva')
    for i in (.95, .55, .15, -.25): tube(np.array([[.30*math.cos(i), .30*math.sin(i), .10], [.16*math.cos(i + .2), .16*math.sin(i + .2), .20], [.06*math.cos(i), .06*math.sin(i), .14]]), [.030, .022, .006], GRUBHEAD, 8, 'larva')
# ---- What moves, and how. Everything heaves with the breath, unless it is made inside still(); what is made inside moving(f) goes where f(points, points at rest, t) puts it first.
MOVES, STILL, LEGS, PULSES = {}, set(), [], []
@contextlib.contextmanager
def fresh(use): was = set(scene.objects); yield; use([o for o in scene.objects if o not in was])
def moving(f): return fresh(lambda made: [MOVES.setdefault(o, []).append(f) for o in made])
def still(): return fresh(STILL.update)
def wave(t, n, k=0.0): return np.sin(TAU*(n*t + k)) - np.sin(TAU*np.asarray(k))  # n times in a loop, and 0 when it starts
def ease(x, a, b): k = np.clip((x - a)/(b - a), 0, 1); return k*k*(3 - 2*k)
def once(t, a, long, soft): return ease(t, a, a + soft)*(1 - ease(t, a + long, a + long + soft))
def hum(at_, axis, much, n=1, k=0.0): return moving(lambda p, q, t: swing(p, np.array(at_, float), axis, much*wave(t, n, k)))  # sways about a point
def eye(c, r, look=(0, 0, 1), lids=None, wide=.85, mat=EYE, blinks=None, socket=True, bare=False):
    """A wet eye. lids: what its two lids are of, or None if it never shuts; wide: how far they are open; bare: only the lids."""
    c, z = np.array(c, float), unit(look); x = unit(np.cross([0, 1, 0], z)); y = np.cross(z, x); f = np.eye(4); f[:3, 0], f[:3, 1], f[:3, 2], f[:3, 3] = x, y, z, c; blinks = blinks or (dice.uniform(.06, .45), dice.uniform(.5, .92))
    if not bare:
        with at(f, turn('X', math.pi/2)): ball((0, 0, 0), r, mat, seg=40, name='eye')
    if lids is None: return
    k = np.linspace(0, TAU, 41); T, P = np.meshgrid(np.linspace(0, math.pi/2, 14), np.linspace(0, TAU, 40, endpoint=False), indexing='ij'); cap = np.stack([np.sin(T)*np.cos(P), np.cos(T), np.sin(T)*np.sin(P)], -1).reshape(-1, 3)*r*1.09
    if socket:
        with at(f): tube(np.stack([np.cos(k)*1.12*r, np.sin(k)*1.12*r, 0*k - .18*r], -1), r*.24*(1 + .12*np.sin(k*4 + r*70)), lids, 14, 'lid')
    for s in (1, -1):
        w = wide*(1.0 if s > 0 else .62)
        with moving(lambda p, q, t, s=s, w=w: swing(p, c, x, s*w*min(1, sum(max(0, 1 - ((t - b)/.028)**2)**2 for b in blinks)))), at(f, turn('X', -s*w), grow(1, s, 1)): mesh('lid', cap, grid(14, 40, True), lids); tube(np.stack([np.cos(k)*1.10*r, 0*k, np.sin(k)*1.10*r], -1), r*.10*(1 + .15*np.sin(k*7 + r*50)), lids, 10, 'lid')
def drool(a, long, r=.022, bead=.075, at_=None, lean=0.0):
    """A string of slime that stretches until the drop at its end falls. at_: how far it has got when the loop starts."""
    a = np.array(a, float); long, r, bead = long*1.25, r*1.4, bead*1.35; at_ = dice.uniform(.15, .55) if at_ is None else at_; FALL = .70; v = np.linspace(0, TAU, 16, endpoint=False); circle = np.stack([np.cos(v), 0*v, np.sin(v)], -1); T = np.linspace(0, np.pi, 18)
    length = lambda u: long*(.35 + .85*(u/FALL)**2.2) if u < FALL else long*(1.2 - .85*ease(u, FALL, FALL + .12)*(1 + .25*math.sin((u - FALL)*60)*math.exp(-(u - FALL)*14)))
    size = lambda u: bead*(.55 + .45*ease(u, 0, FALL)) if u < FALL else bead*.55*ease(u, FALL - .02, 1)
    def thread(u):
        L, b = length(u), max(size(u), r*1.05); s = np.concatenate([np.linspace(L, 3.2*b, 40, endpoint=False), 3.2*b*(1 - np.linspace(0, 1, 34)**.8)]); rad = r*(.32 + .9*np.exp(-(L - s)/(5*r)) + .35*np.exp(-s/(3*b))); rad = np.maximum(rad*np.minimum(1, np.sqrt(np.maximum(s, 0)/(.4*b))), b*np.sqrt(np.maximum(0, 1 - ((s - b)/b)**2))); rad = np.maximum(rad, b*.9*np.exp(-np.maximum(s - 1.35*b, 0)/(.55*b))*(s > b)); down = L - s
        return (a + np.stack([lean*down**1.5, -down, 0*down], -1))[:, None] + rad[:, None, None]*circle
    def drop(u): s = max(0, u - FALL); fallen = u >= FALL; k = np.stack([np.sin(T)*(1 - .25*np.cos(T)), np.cos(T)*(1.25 + 3*s) + .35*np.maximum(np.cos(T), 0)**3], -1)*bead*(.9 if fallen and s < .29 else .001); c = a + (np.array([lean*length(FALL)**1.5, -length(FALL) + bead - 70*s*s, 0]) if fallen else 0*a); return c + np.stack([k[:, None, 0]*circle[:, 0], np.repeat(k[:, 1:], 16, 1), k[:, None, 0]*circle[:, 2]], -1)
    for make, n in ((thread, 74), (drop, 18)): place_ = State.X.copy(); o = mesh('slime', make(at_).reshape(-1, 3), grid(n, 16, True), SPIT); MOVES[o] = [lambda p, q, t, make=make, X=place_: make((at_ + t) % 1).reshape(-1, 3) @ X[:3, :3].T + X[:3, 3]]
def beads(p, ways, r, name='bead'):  # drops standing on a wet skin
    T, P = np.meshgrid(np.linspace(0, np.pi, 8), np.linspace(0, TAU, 12, endpoint=False), indexing='ij'); b = np.stack([np.sin(T)*np.cos(P), np.cos(T)*.75, np.sin(T)*np.sin(P)], -1).reshape(-1, 3); g = grid(8, 12, True); r = np.broadcast_to(r, len(p)); return mesh(name, np.concatenate([c + (b*k) @ frame_to(w)[:3, :3].T for c, w, k in zip(p, ways, r)]), [[i + h*96 for i in f] for h in range(len(p)) for f in g], SLIME)
def bristles(ob, count, long=.3, r=.008, keep=None, lay=(0, .2, .6), droop=.2, mat=HAIR): p, w = pick(ob, count, keep); w = w + np.array(lay) + dice.normal(0, .18, w.shape); return spikes(p - .02*unit(w[0]), w, long*dice.uniform(.45, 1.5, len(p)), r, mat, droop)
def feeler(line, r=.06, mat=None, tip=False, n=90):  # a jointed feeler; tip: ends in a hook
    k = np.linspace(0, 1, n); p = curve(line, n); long = np.linalg.norm(np.diff(p, axis=0), axis=1).sum(); w = r*(1 - .62*k)*(1 + .24*np.abs(np.sin(k*long*8/r**.25*.35)) - .1); tube(p, w, mat or LIMB, 14, 'feeler'); i = np.arange(4, n - 4, 4); spikes(p[i], dice.normal(0, 1, (len(i), 3)), r*2.2, .006)
    if tip: d = unit(p[-1] - p[-6]); jaw([p[-1], p[-1] + d*r*2, p[-1] + d*r*2.6 + [0, 0, r*1.6]], [r*.42, r*.34, .004], CLAW, (), 16)
def leg(h, k, f, r=.09, thorn=.10, how=None):  # a leg from hip to foot, bent at the knee. how(h, k, f, t): how it moves, if not only a twitch
    X = State.X; LEGS.append((*(X[:3, :3] @ np.array(p, float) + X[:3, 3] for p in (h, k, f)), r, thorn, how, dice.random())); return len(LEGS) - 1
def stance(t):  # the legs as the kit wants to know them, at t
    out = dict(hips=[], knees=[], feet=[])
    for h, k, f, r, thorn, how, ph in LEGS:
        if how: h, k, f = how(h.copy(), k.copy(), f.copy(), t)
        else: j = np.array([wave(t, 2, ph), wave(t, 3, ph + .3), wave(t, 2, ph + .7)])*.022 + np.array([1, -1, 1])*(ph - .4)*.10*once(t, .05 + .7*ph, .13, .02); k, f = k + j*.5, f + j
        h, k, f = (heave(p[None], t)[0] for p in (h, k, f)); out['hips'] += [*h, r]; out['knees'] += [*k, thorn]; out['feet'] += [*f, 1]
    return out
def walk(mat=LIMB, which=None, **k):  # builds the legs that have been asked for so far
    JOB.setdefault('poses', {})['stand'] = stance(0); done = {i for _, i, *_ in LIMBS}; legs(mat, which=[i for i in which or range(len(LEGS)) if i not in done], **{**dict(claw=CLAW, hairs=22, hair=.5), **k})
BREATH = dict(much=.012, times=2, about=np.array([0, 0, -1.2]))
def heave(p, t): return p + (p - BREATH['about'])*(BREATH['much']*wave(t, BREATH['times'], p[..., 1]*.16 + p[..., 0]*.10))[..., None]

# ---- Light
def glow(at_, energy, colour=(1, .36, .10), size=.25, beat=.22, times=2, k=0.0):  # a light inside the body, which swells and sinks
    o = lamp('POINT', at_, (0, 0, 0), energy, colour); o.data.shadow_soft_size = size; PULSES.append((o.data, energy, beat, times, k)); return o
def motes(count=26, colour=(1, .46, .14), strength=3.0, seed=3):  # spores that drift up through the light
    r = np.random.default_rng(seed); mat = lit('mote', colour, strength)
    def mote():
        x, z, w, h, n, s = r.uniform(-2.6, 2.6), r.uniform(-3, 3.5), r.uniform(0, TAU), r.random(), int(r.integers(1, 3)), r.uniform(.05, .25); up = lambda t: (h + n*t) % 1; path = lambda t: np.array([x + s*math.sin(TAU*up(t) + w), -3.6 + 7.2*up(t), z]); start = path(0); size = r.uniform(.006, .016)
        with moving(lambda p, q, t: p + path(t) - start): ball(start, size, mat, seg=8, name='mote')
    for _ in range(count): mote()
def sitting(breath=.012, breaths=2, key=(1, .86, .68), fill=(.52, .62, .50), rimc=(1, .30, .10), back=(.45, .66, 1), strength=1.0, rims=1.0, behind=130, gain=.25, aim=(0, 0, 0), spores=26, more=None, about=None, **kw):
    """Lights the thing and draws it. breath: how far it heaves, and breaths how often in a loop; behind: the glow on what is behind it; more(t): anything else that moves."""
    BREATH.update(much=breath, times=breaths, **({} if about is None else dict(about=np.array(about, float))))
    if spores: motes(spores)
    lamp('AREA', (-5.5, 6.0, 7.0), (0, 0, .2), 1050*strength, key, 2.2); lamp('AREA', (6.5, -.5, 7), (0, -.2, 0), 170*strength, fill, 5); lamp('AREA', (6.0, 3.0, -4.5), (0, 0, 0), 1700*strength*rims, rimc, 2.4); lamp('AREA', (-6.0, 2.5, -4.5), (0, 0, 0), 620*strength*rims, back, 2.2); lamp('AREA', (0, 5.5, -1.5), (0, -.5, -6), behind*strength, rimc, 5); lamp('AREA', (.9, 1.2, 12), (0, 0, 0), 190*strength, (1, .95, .88), .8)
    limbs = {o for o, *_ in LIMBS}; body = [o for o in beast.children_recursive if o.type == 'MESH' and o not in limbs]; at_rest = remember(body); soft = [o for o in body if o not in STILL or o in MOVES]
    if LIMBS: place(stance(0))
    def show(t):
        for o in soft:
            q = at_rest[o]; p = q
            for f in MOVES.get(o, ()): p = f(p, q, t)
            o.data.vertices.foreach_set('co', B(p if o in STILL else heave(p, t)).astype('f').ravel()); o.data.update()
        if LIMBS: place(stance(t))
        for l, e, beat, n, k in PULSES: l.energy = e*(1 + beat*wave(t, n, k))
        if more: more(t)
    expose(lambda: show, aim, gain=gain, night=(.010, .005, .005), **kw)

# ---- Where it lives
def scales(R, count=11, rows=3, z=-1.2, mat=None, size=.80, seed=2):  # shells laid like slates around an opening
    r = np.random.default_rng(seed); q, b = np.linspace(0, 1, 22)[:, None], np.linspace(-1, 1, 25)[None]
    for j in range(rows):
        n = count + 3*j
        for i in range(n):
            a = TAU*(i + .5*(j % 2) + r.uniform(-.14, .14))/n; s = size*r.uniform(.85, 1.2)*(1 + .12*j); w = s*.62*(1 - .30*np.abs(2*q - .8)**2.4)*np.sqrt(np.maximum(1 - (np.maximum(q - .62, 0)/.40)**2, .02)); p = np.stack(np.broadcast_arrays(b*w, q*s*1.5, .20*s*(1 - b**2)*np.sin(np.pi*np.clip(q*.9 + .08, 0, 1)) + .04*np.sin(b*7 + i)*q), -1)
            with at(turn('Z', -a), move(0, R + .62*j*size + r.uniform(-.05, .05) + s*1.30, z - .30*j + r.uniform(-.05, .05)), turn('X', r.uniform(-.62, -.30)), turn('Z', math.pi + r.uniform(-.2, .2)), move(0, 0, 0)): o = mesh('scale', p.reshape(-1, 3), [f[::-1] for f in grid(22, 25, False)], mat or SLATE, np.stack(np.broadcast_arrays(q, b*.5 + .5), -1).reshape(-1, 2)); m = o.modifiers.new('thick', 'SOLIDIFY'); m.thickness = .07; m.offset = -1
def den(z=-3.4, mat=None, seed=1, embers=6, deep=.55, wide=5.5):  # the inside of the nest, out of focus: folds of dark wet flesh with something warm in the clefts
    r = np.random.default_rng(seed); g = np.linspace(-wide, wide, 170); X, Y = np.meshgrid(g, g, indexing='ij'); P = np.stack([X, Y, 0*X], -1); f = np.sin(1.5*X + 1.7*np.sin(.9*Y + seed) + .8*np.sin(2.1*Y + X*.6)); h = np.abs(f)**.7*deep + .22*lumps(P, 1.3, seed) + .06*lumps(P, 4.0, seed) + .028*(X*X + Y*Y); mesh('den', np.stack([X, Y, z + h - deep], -1).reshape(-1, 3), grid(170, 170, False), mat or MURK)
    for _ in range(embers): x, y = r.uniform(-2.6, 2.6), r.uniform(-2.9, 2.9); ball((x, y, z + r.uniform(-.1, .5)), r.uniform(.05, .13), EMBER, seg=14, name='den')
def comb(z=-1.5, size=.52, grubs=(), seed=5, wide=(5, 6)):  # cells of wax and spit, some of them taken
    r = np.random.default_rng(seed); h = np.arange(6)*TAU/6 + TAU/12; hexa = np.stack([np.cos(h), np.sin(h)], -1)
    for i in range(-wide[0], wide[0] + 1):
        for j in range(-wide[1], wide[1] + 1):
            c = np.array([(i + .5*(j % 2))*size*1.74, j*size*1.50]); zz = z + .16*lumps(np.array([*c, 0.]), .9, seed) + r.uniform(-.05, .05)
            with at(move(*c, zz)):
                k = np.linspace(0, 6, 61); e = np.stack([np.interp(k, range(7), [*hexa[:, a], hexa[0, a]]) for a in (0, 1)], -1); e *= (1 - .05*(1 - np.abs((k % 1) - .5)*2)**2)[:, None]; tube(np.c_[e*size*.93, .03*np.sin(k*2 + i)], size*.115*(1 + .2*np.sin(k*5 + j)), WAX, 10, 'comb'); depth = np.linspace(0, 1, 8)[:, None]; mesh('comb', np.stack(np.broadcast_arrays(e[None, :60, 0]*size*(.92 - .16*depth), e[None, :60, 1]*size*(.92 - .16*depth), -depth*.9), -1).reshape(-1, 3), grid(8, 60, True) + [list(range(420, 480))], WAX)
                if (i, j) in grubs: ball((0, 0, -.35), size*.55, EMBER, (1, 1, .6), 20, 'comb')
                elif r.random() < .24: ball((0, 0, -.42), size*.66, CAUL, (1, 1, .8), 24, 'comb'); grub((0, 0, -.42), size*.60, (0, 0, 1), GRUB)
WAX = flesh('wax', (.24, .13, .045), (.15, .070, .026), (.040, .016, .008), (.09, .03, .012), boils=0, veins=1.4, thin=.5, folds=.4)
def gorge(R=1.75, z=-.5, deep=6.0, rings=11, mat=None, seed=1):  # looking down a gullet
    k, v = np.linspace(0, 1, 200)[:, None], np.linspace(0, TAU, 180, endpoint=False)[None]; fold = np.abs(np.sin(np.pi*rings*k**.8 + .5*np.sin(2*v + seed) + .3*np.sin(5*v))); r = R*(1 + .9*(1 - k)**6)*(1 - .62*k**1.1) + .16*fold**.6*-1 + .05*np.sin(7*v + 9*k); c = .35*np.sin(k*2.2 + seed); mesh('gorge', np.stack([r*np.cos(v) + c, r*np.sin(v)*1.12 + .25*np.sin(k*1.7), np.broadcast_to(z + .9*(1 - k)**4 - deep*k, r.shape)], -1).reshape(-1, 3), [f[::-1] for f in grid(200, 180, True)], mat or SORE)

# ---- What people have left behind
def worked(name, colour, rough=.5, streak=(1, 1, 1), scuff=.6, relief=1.0):  # old leather or old wood, scuffed pale; streak: how the grain is drawn out
    m, nt = material(name); n = N(nt); co = rest(n); g = n('VectorMath', _set={'operation': 'MULTIPLY'}, i0=co, i1=streak); a = n('TexNoise', Vector=g, Scale=3.2, Detail=8.0, Roughness=.65); b = n('TexNoise', Vector=g, Scale=1.0, Detail=5.0); crack = n.times(cracks(n, stir(n, g, 4.0, .2), 9.0, .06), n.step(b, .45, .65)); c = n.mix(n.step(b, .35, .65), tuple(v*.35 for v in colour), colour); c = n.mix(n.times(n.step(a, .54, .70), scuff), c, tuple(min(1, v*2.2 + .03) for v in colour)); c = n.mix(n.times(crack, .8), c, tuple(v*.12 for v in colour))
    n.end(n('BsdfPrincipled', Base_Color=c, Roughness=n.plus(rough, n.times(a, .25)), Normal=n('Bump', Strength=.6, Distance=.03, Height=n.plus(n.times(a, .8), n.times(crack, -.8))))); return m
HIDEBOUND = worked('leather', (.15, .070, .030), .38); BLACKBOOT = worked('boot', (.050, .036, .028), .34); SOLE = worked('sole', (.060, .038, .022), .7); BOARD = worked('board', (.16, .100, .055), .62, (.45, 5.0, 3.0), .5); LACE = simple('lace', (.52, .44, .30), .8)
def shoe(mat, shaft=.42, step=.020, laces=4, loose=True):  # an empty one, 1.7 long: its toe at +x, the ground at y=-.38
    def upper(p):
        d = smin(ell(p, (.50, -.13, 0), (.40, .24, .29)), caps(p, (.40, -.08, 0), (-.30, .06, 0), .24, .27), .16); d = smin(d, caps(p, (-.50, -.08, 0), (-.52, shaft, 0), .29, .27), .20); d = smax(smax(d, -.30 - p[..., 1], .04), p[..., 1] - shaft - .06*np.cos(p[..., 0]*6), .03); d = smax(d, -caps(p, (-.51, .02, 0), (-.52, shaft + .5, 0), .20, .22), .03); return d + .010*np.sin(p[..., 0]*22 + 4*np.sin(p[..., 1]*9))*np.exp(-((p[..., 0] - .05)/.22)**2)
    carve(upper, (-.95, -.42, -.45), (1.0, shaft + .15, .45), step, mat, 'shoe'); under = lambda p: smax(np.minimum(ell(p*[1, 0, 1], (.42, 0, 0), (.52, 1, .33)), smin(ell(p*[1, 0, 1], (-.48, 0, 0), (.40, 1, .29)), ell(p*[1, 0, 1], (0, 0, 0), (.6, 1, .23)), .1)), np.maximum(p[..., 1] + .27, np.where(p[..., 0] < -.12, -.46, -.36) - p[..., 1]), .03); carve(under, (-1.0, -.52, -.45), (1.05, -.22, .45), step, SOLE, 'shoe')
    spots = [(.30 - .145*i, .155 + .052*i + .02*i*i) for i in range(laces)]
    for i, (x, y) in enumerate(spots):
        for s in (1, -1): z = s*.15; tube(curve([(x, y - .035, z), (x - .06, y + .055, 0), (x - .13, y + .015, -z)], 16), .017, LACE, 8, 'shoe'); lathe((x, y - .045, z), (0, 1, .35*s), [(-.02, .035), (.02, .035)], WRECK, 14, .006)
    if loose:
        x, y = spots[-1]
        for s in (1, -1): tube(curve([(x - .05, y + .05, .05*s), (x + .05, y + .12, .24*s), (x + .14, y - .25, .33*s), (x + .06 + .06*s, y - .62, .36*s)], 40), .015, LACE, 8, 'lace')

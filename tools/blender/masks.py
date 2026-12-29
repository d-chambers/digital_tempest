# Imperion's echoes for the portraits: a calm face in old porcelain, broken along its cracks, with dark works and a cold light behind it.
# Measures are those of people.py: one unit is ten centimetres, the origin lies between the eyes, and they face +z.
import people
from people import *
from imperion import GOLD, GRAPHITE, mark, halo, pill, names, tilted
CLOSED = {'eye-*-closure': 1.0, 'mouth-compression': .0}

# ---- Materials
def porcelain(name='porcelain', base=(.50, .52, .53), age=.5, stain=.4, tide=None):
    """Old glaze: a net of fine crazing gone brown, water stains that run down, dust in the hollows, and flakes that have come off."""
    m, nt = material(name); n = N(nt); a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'rest'; co = a.outputs['Vector']; d = nt.nodes.new('ShaderNodeAttribute'); d.attribute_name = 'crack'; d = d.outputs['Fac']
    warp = n('VectorMath', _set={'operation': 'ADD'}, i0=co, i1=n('VectorMath', _set={'operation': 'SCALE'}, i0=n('TexNoise', 1, Vector=co, Scale=4.0, Detail=3.0), Scale=.16)); big = n('TexNoise', Vector=co, Scale=1.3, Detail=6.0, Roughness=.62); fine = n('TexNoise', Vector=co, Scale=11.0, Detail=7.0, Roughness=.65)
    e1 = n('TexVoronoi', _set={'feature': 'DISTANCE_TO_EDGE'}, Vector=warp, Scale=4.6); e2 = n('TexVoronoi', _set={'feature': 'DISTANCE_TO_EDGE'}, Vector=warp, Scale=13.0); where = n.step(big, .56 - .22*age, .74 - .20*age); near = n.step(d, .30, .0)
    craze = n.math('MAXIMUM', n.times(n.step(e1, .030, .006), n.step(big, .36, .52), .9), n.times(n.step(e2, .050, .012), n.math('MAXIMUM', where, n.times(near, .5)), .75))
    runs = n('TexNoise', Vector=n('VectorMath', _set={'operation': 'MULTIPLY'}, i0=co, i1=(3.2, .30, 3.2)), Scale=1.5, Detail=5.0, Roughness=.6); shut = n.math('SUBTRACT', 1.0, n('AmbientOcclusion', 1, _set={'samples': 8}, Distance=.30))
    off = n.step(n.plus(n('TexNoise', Vector=warp, Scale=3.1, Detail=8.0, Roughness=.58), n.times(near, .10), .10*age - .05), .665, .672); rimmed = n.times(n.step(n.plus(n('TexNoise', Vector=warp, Scale=3.1, Detail=8.0, Roughness=.58), n.times(near, .10), .10*age - .05), .640, .668), n.math('SUBTRACT', 1.0, off))
    c = n.mix(n.step(big, .30, .72), base, tuple(v*w for v, w in zip(base, (.90, .87, .80)))); c = n.mix(n.times(n.step(runs, .50, .74), stain, .8), c, (.20, .20, .165)); c = n.mix(n.times(n.step(d, .10, .0), .55*stain + .15), c, (.13, .095, .065)); c = n.mix(n.times(n.step(n.plus(shut, n.times(fine, .25)), .42, .95), .85), c, (.055, .055, .055))
    c = n.mix(n.times(craze, .8), c, (.075, .058, .045)); c = n.mix(n.times(rimmed, .7), c, (.10, .08, .06)); c = n.mix(off, c, n.mix(fine, (.17, .135, .10), (.36, .31, .25)))
    wet = 0.0
    if tide is not None:  # what is under water, up to a line that E.tide moves
        lv = nt.nodes.new('ShaderNodeValue'); lv.name = 'level'; lv.outputs[0].default_value = tide; y = n.plus(n('SeparateXYZ', 1, Vector=co), n.times(n('TexNoise', Vector=co, Scale=2.5), .05)); h = n.math('SUBTRACT', lv.outputs[0], y); wet = n.step(h, -.004, .012); c = n.mix(n.times(wet, .62), c, n.mix(n.step(h, .0, .9), (.045, .13, .15), (.012, .040, .052))); c = n.mix(n.times(n.step(h, -.006, .004), n.step(h, .030, .012)), c, (.55, .75, .78))
    n.end(n('BsdfPrincipled', Base_Color=c, Roughness=n.plus(n.times(wet, -.14), .24, n.times(off, .5), n.times(n.step(runs, .5, .7), .16), n.times(fine, .10)), Specular_IOR_Level=.5, Coat_Weight=n.times(.75, n.math('SUBTRACT', 1.0, off)), Coat_Roughness=.05, Subsurface_Weight=.10, Subsurface_Radius=(.6, .7, .8), Subsurface_Scale=.12, Normal=n('Bump', Strength=.55, Distance=.02, Height=n.plus(n.times(craze, -.45), n.times(off, -1.6), n.times(big, .5), n.times(fine, .12))))); return m
def soul(name='soul', strength=9.0, rest=.35, colour=(.22, .74, 1.0), wide=.55):  # light behind the cracks; E.passing moves the bright part of it
    m, nt = material(name); n = N(nt); co = n('TexCoord', 3); v = nt.nodes.new('ShaderNodeValue'); v.name = 'at'; v.outputs[0].default_value = 9.0; b = nt.nodes.new('ShaderNodeValue'); b.name = 'all'; b.outputs[0].default_value = 1.0; q = n.math('SUBTRACT', n('SeparateXYZ', 2, Vector=co), v.outputs[0]); q = n.times(q, 1/wide)
    n.end(n('Emission', Color=colour, Strength=n.times(strength, b.outputs[0], n.plus(rest, n.math('POWER', 2.7, n.times(q, q, -1.0)))))); return m
def film(name, tint, ior, rough=.02):  # thin and clear, with a bright reflection
    m, nt = material(name); n = N(nt); n.end(n('MixShader', i0=n('Fresnel', IOR=ior), i1=n('BsdfTransparent', Color=tint), i2=n('BsdfGlossy', Roughness=rough))); return m
WHITE = porcelain(); OLD = porcelain('old porcelain', (.47, .475, .455), 1.0, .85); BISCUIT = plain('biscuit', (.30, .27, .235), .9); SOUL = soul(); INK = plain('ink', (.012, .014, .017), .5)
RUBBER = plain('rubber', (.014, .015, .017), .42, Coat_Weight=.3, Coat_Roughness=.35); BRAID = cloth('braid', (.05, .055, .065), 0, worn=.6); COPPER = metal('copper', (.42, .15, .065), .30, .10, bright=(.85, .42, .24)); COLD = lit('cold', (.45, .88, 1.0), 7); FAINT = lit('faint', (.16, .55, .75), .9); WATER = film('water', (.93, .97, .98), 1.7); GLASS = plain('glass', (.004, .007, .010), .03, Coat_Weight=1.0); RED = plain('red', (.42, .030, .022), .35); PIT = plain('pit', (.004, .005, .007), .6)

# ---- Cutting a surface. v: its points, with whatever else belongs to each of them in further columns; t: its triangles
def cut(v, t, f):  # keeps what lies where f > 0, with a clean edge
    f = np.where(np.abs(f) < 1e-7, 1e-7, f); s = f[t] > 0; c = s.sum(1); ones, twos = t[c == 1], t[c == 2]
    turned = lambda a, i: a[np.arange(len(a))[:, None], (i[:, None] + [0, 1, 2]) % 3]
    ones, twos = turned(ones, s[c == 1].argmax(1)), turned(twos, s[c == 2].argmin(1)); e = np.sort(np.concatenate([ones[:, [0, 1]], ones[:, [0, 2]], twos[:, [0, 1]], twos[:, [0, 2]]]), 1)
    if len(e): u, at_ = np.unique(e, axis=0, return_inverse=True); a, b = u.T; w = (f[a]/(f[a] - f[b]))[:, None]; at_ = at_.ravel() + len(v); v = np.concatenate([v, v[a] + (v[b] - v[a])*w]); p, q, r, s_ = np.split(at_, np.cumsum([len(ones), len(ones), len(twos)])); t = np.concatenate([t[c == 3], np.stack([ones[:, 0], p, q], 1), np.stack([r, twos[:, 1], twos[:, 2]], 1), np.stack([r, twos[:, 2], s_], 1)])
    else: t = t[c == 3]
    used, t = np.unique(t, return_inverse=True); return v[used], t.reshape(-1, 3)
def wander(p, much=1.0):  # the way a crack strays from a straight line
    return p + much*np.array([.10*np.array(noise.noise_vector(Vector(q)*1.7)) + .035*np.array(noise.noise_vector(Vector(q)*6)) + .012*np.array(noise.noise_vector(Vector(q)*17)) for q in p.tolist()])
REST, NOW, OUT, OPEN, OPENOUT = slice(0, 3), slice(3, 6), slice(6, 9), slice(9, 12), slice(12, 15); CRACK = 15  # the columns: where a point lies on the face, where it is now and with the eyes open, which way is out, and how far the next crack is

def broken(v, t, seeds, gap):  # each piece by itself, its edges this far from the crack
    w = wander(v[:, REST]); own = np.argmin(np.linalg.norm(w[:, None] - seeds[None], axis=2), 1); columns = np.concatenate([v, w], 1)
    for k, a in enumerate(seeds):
        q, u = columns, t[(own[t] == k).any(1)]; used, u = np.unique(u, return_inverse=True); q, u = q[used], u.reshape(-1, 3)
        for j, b in enumerate(seeds):
            if j == k or not len(u): continue
            f = lambda q: (2*q[:, -3:] @ (a - b) + b @ b - a @ a)/(2*np.linalg.norm(a - b)) - gap
            q, u = cut(q, u, f(q)); q[:, CRACK] = np.minimum(q[:, CRACK], f(q))
        if len(u): yield k, q[:, :-3], u
def sheet(v, t, o): return np.concatenate([v, v, o, v, o, np.full((len(v), 1), 9.0)], 1), t  # a surface with all its columns
def glazed(ob):  # lets a shape made in another way take the porcelain
    p = G(Person.points(ob)); a = ob.data.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', p.astype('f').ravel()); a = ob.data.attributes.new('crack', 'FLOAT', 'POINT'); a.data.foreach_set('value', [9.0]*len(p)); return ob

class Echo(Person):
    """A mask. seed: how it is broken; pieces: into how many; gap: how far they have come apart; wide: these eyes can open, by the name of the side."""
    PIVOT = np.array([0, -1.0, -.70]); HOLD = [(.33, 0, .0), (-.33, 0, .0), (.20, -.02, .1), (-.20, -.02, .1), (.47, 0, -.1), (-.47, 0, -.1), (0, -.74, .2), (.15, -.72, .15), (-.15, -.72, .15)]  # its eyes and its mouth, which stay whole
    def __init__(s, seed=1, pieces=9, gap=.007, wide=(), man=.40, age=.50, weight=.34, race=(.30, .55, .15), shape=None, mood=None, calm=.12, mat=None, eyes='lightblue', droop=.30):
        super().__init__(age, man, .40, weight, race, {'head-oval': .45, 'x-cheek-bones-incr': .45, 'nose-scale-horiz-decr': .25, 'x-ear-scale-decr': .3, **(shape or {})}, 'young_caucasian_female', eyes, mood={**CLOSED, 'mouth-corner-puller': calm, **(mood or {})}, lashes=None, bright=2.2)
        s.mat = mat or WHITE; s.pick = np.random.default_rng(seed); s.kit['Teeth'].hide_render = True; s.kit['Eyes'].hide_render = not wide; s.wide = wide; s.gap = gap
        v, t, o = s.surface(2); keys = s.base.data.shape_keys.key_blocks; was = {k: keys[f'mood eye-{k}-closure'].value for k in wide}
        for k in wide: keys[f'mood eye-{k}-closure'].value = droop
        v2, _, o2 = s.surface(2) if wide else (v, t, o)
        for k, q in was.items(): keys[f'mood eye-{k}-closure'].value = q
        full = np.concatenate([v, v, o, v2, o2, np.full((len(v), 1), 9.0)], 1); full, t = cut(full, t, v[:, 1] + 1.18 - .30*smoothstep(-v[:, 2], .3, 1.3))
        s.whole = s.full = s.outside(full, t); s.head = group('head', beast); s.neck = group('neck', beast); s.body = group('body', beast); s.seeds = s.scatter(pieces); s.lifts = []; s.shift = {}; s.made = []; s.clothed = False; s.known()
    def known(s): s.full = s.whole; s.seen = BVHTree.FromPolygons(s.full[0][:, REST].tolist(), s.full[1].tolist())  # what E.ray() finds
    def surface(s, fine, pose=0):  # its points, triangles and normals as the picture will have them
        s.shaped(pose, fine); s.fine.levels = fine; me = s.base.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); v, o, t = np.empty(len(me.vertices)*3, 'f'), np.empty(len(me.vertices)*3, 'f'), np.empty(len(me.loop_triangles)*3, 'i'); me.vertices.foreach_get('co', v); me.vertices.foreach_get('normal', o); me.loop_triangles.foreach_get('vertices', t); s.shaped(); return G(v.reshape(-1, 3) - s.mid).astype(float), t.reshape(-1, 3), G(o.reshape(-1, 3)).astype(float)
    def outside(s, v, t):  # leaves out the inside of the mouth and what else no light reaches
        tree = BVHTree.FromPolygons(v[:, REST].tolist(), t.tolist()); c = v[t][:, :, REST].mean(1); o = rows(v[t][:, :, OUT].mean(1)); r = np.random.default_rng(1); ways = rows(r.normal(size=(24, 3))); seen = np.zeros(len(t), bool)
        inner = (np.abs(c[:, 0]) < .62) & (c[:, 1] < -.30) & (c[:, 2] < .45); inner |= (np.abs(c[:, 0]) < .75) & (np.abs(c[:, 1]) < .5) & (c[:, 2] < .35) & (c[:, 2] > -.6)
        for i in np.flatnonzero(inner): p = Vector((c[i] + o[i]*.004).tolist()); seen[i] = any(tree.ray_cast(p, Vector((w if w @ o[i] > 0 else -w).tolist()))[0] is None for w in ways)
        t = t[~inner | seen]; used, t = np.unique(t, return_inverse=True); return v[used], t.reshape(-1, 3)
    def scatter(s, count):  # where the pieces have their middles, so that no crack runs through an eye or the mouth
        hold = wander(np.array(s.HOLD)); best = None
        for _ in range(4000):
            d = rows(s.pick.normal(size=(count, 3)) + [0, .1, .45]); q = d*[.85, 1.35, 1.1] + [0, .15, -.55]; k = np.linalg.norm(q[:, None] - q[None], axis=2) + 9*np.eye(count); far = np.linalg.norm(hold[:, None] - q[None], axis=2); two = np.sort(far, 1); score = min((two[:, 1] - two[:, 0]).min(), .22) + .30*min(k.min(), .75)
            if best is None or score > best[0]: best = score, q
        return best[1]
    def near(s, *points): kept = {int(np.argmin(np.linalg.norm(s.seeds - p, axis=1))) for p in wander(np.array(s.HOLD))}; d = lambda p: np.linalg.norm(s.seeds - np.array(p, float), axis=1) + [9.0*(k in kept) for k in range(len(s.seeds))]; return [int(np.argmin(d(p))) for p in points]  # which pieces these places belong to; never the eyes or the mouth
    def pieces(s, gap): return broken(*s.whole, s.seeds, gap)
    def make(s, name, v, t, mat, thick=.05, parent=None, rough=None):
        """A sheet of this thickness, its broken edges unglazed."""
        e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); key = np.sort(e, 1); _, i, c = np.unique(key, axis=0, return_index=True, return_counts=True); e = e[i[c == 1]]; n, m = len(v), len(e); body = lambda p, o: np.concatenate([p, p - o*thick, p[e[:, 0]], p[e[:, 1]], (p - o*thick)[e[:, 0]], (p - o*thick)[e[:, 1]]]); k = np.arange(m) + 2*n
        with at(parent=parent or s.head): ob = mesh(name, body(v[:, NOW], v[:, OUT]), t.tolist() + (t[:, ::-1] + n).tolist() + np.stack([k, k + 2*m, k + 3*m, k + m], 1).tolist(), mat)
        ob.data.materials.append(rough or BISCUIT); ob.data.polygons.foreach_set('material_index', [0]*len(t) + [1]*(len(t) + m)); ob.data.polygons.foreach_set('use_smooth', [True]*(2*len(t)) + [False]*m); a = ob.data.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', body(v[:, REST], v[:, OUT]).astype('f').ravel()); a = ob.data.attributes.new('crack', 'FLOAT', 'POINT'); c = v[:, CRACK]; a.data.foreach_set('value', np.concatenate([c, c, c[e[:, 0]], c[e[:, 1]], c[e[:, 0]], c[e[:, 1]]]).astype('f'))
        if s.wide and np.abs(v[:, OPEN] - v[:, NOW]).max() > 1e-4: ob.shape_key_add(name='Basis'); k = ob.shape_key_add(name='open'); k.data.foreach_set('co', B(body(v[:, OPEN], v[:, OPENOUT])).astype('f').ravel()); k.value = 0; s.lifts.append(k)
        return ob
    def build(s, lost=(), thick=.05, uneven=.010):
        """Makes the mask. lost: the places of pieces that are missing."""
        gone = s.near(*lost)
        for k, v, t in s.pieces(s.gap):
            if k in gone: continue
            s.shift[k] = rows(v[:, OUT].mean(0))*s.pick.uniform(-uneven, uneven); s.settle(k, v); s.made.append((v, t))
            s.make('piece', v, t, s.mat, thick)
        return s
    def settle(s, k, v): d = s.shift.get(k, 0); v[:, NOW] += d; v[:, OPEN] += d  # no piece sits quite where it was, and what is on it goes with it
    def paint(s, mat, *fields, out=.004, thick=.006, lost=()):  # what is painted or inlaid on the face where all of the fields, which take its points, are above 0
        gone = s.near(*lost)
        for k, v, t in s.pieces(s.gap):
            if k in gone: continue
            for f in fields:
                if len(t): v, t = cut(v, t, f(v[:, REST]))
            if len(t): s.settle(k, v); v[:, NOW] += v[:, OUT]*out; v[:, OPEN] += v[:, OPENOUT]*out; s.make('paint', v, t, mat, thick, rough=mat)
    def mend(s, mat=None, wide=.030, high=.028, lost=()):  # the cracks filled with metal
        gone = s.near(*lost)
        for k, v, t in s.pieces(0.0):
            if k in gone: continue
            s.settle(k, v); v, t = cut(v, t, wide*(1 + .5*np.sin(v[:, 0]*9 + v[:, 1]*13)*np.sin(v[:, 1]*7 + 2)) - v[:, CRACK]); h = high*(1 - np.clip(v[:, CRACK]/wide, 0, 1)**2) - .002; v[:, NOW] += v[:, OUT]*h[:, None]; v[:, OPEN] += v[:, OPENOUT]*h[:, None]
            if len(t): s.make('mend', v, t, mat or GOLD, .05, rough=mat or GOLD)

    # ---- behind the mask
    def inside(s, soul=None, deep=.10, bare=()):  # a smooth skull of light that touches the mask nowhere
        tree = BVHTree.FromPolygons(s.whole[0][:, NOW].tolist(), s.whole[1].tolist()); n, m = 48, 96; T, A = np.meshgrid(np.linspace(0, np.pi, n), np.linspace(0, 2*np.pi, m, endpoint=False), indexing='ij'); d = np.stack([np.sin(T)*np.sin(A), np.cos(T), np.sin(T)*np.cos(A)], -1); r = np.array([(lambda h: h[3] if h[3] is not None else .8)(tree.ray_cast(Vector(s.INNER), Vector(q.tolist()))) for q in d.reshape(-1, 3)]).reshape(n, m)
        for f in (np.minimum, np.minimum, np.minimum, lambda a, b: (a + b)/2, lambda a, b: (a + b)/2, lambda a, b: (a + b)/2):
            r = f(r, np.roll(r, 1, 1)); r = f(r, np.roll(r, -1, 1)); r[1:] = f(r[1:], r[:-1]); r[:-1] = f(r[:-1], r[1:])
        p = (np.array(s.INNER) + d*np.minimum(r - deep, .97)[..., None]).reshape(-1, 3); f = [q for q in grid(n, m, True) if not any(np.linalg.norm(p[q].mean(0) - np.array(c)) < w for c, w in bare)]  # bare: (where, how wide), for holes that have something else in them
        with at(parent=s.head): return mesh('skull', p, f, soul or SOUL)
    INNER = (0, .10, -.62)
    def open(s, *fields):  # a hole wherever one of these, which take the points of the face, is below 0
        for f in fields: v, t = s.whole; s.whole = cut(v, t, f(v[:, REST]))
        return s
    def ray(s, x, y, out=0.0):  # the face at x and y as seen from in front: where, and which way it looks
        h = s.seen.ray_cast(Vector((x, y, 5)), Vector((0, 0, -1))); p, o = (np.array(h[0]), np.array(h[1])) if h[0] is not None else (np.array([x, y, -.6]), np.array([0, 0, 1.])); return p + o*out, o
    def write(s, x, y, w, h, columns, rows_, mat=None, seed=3):  # names, set into the face
        with at(parent=s.head): ob = names(columns, rows_, w, h, mat or INK, seed)
        p = G(s.points(ob)); trees = [BVHTree.FromPolygons(v[:, NOW].tolist(), t.tolist()) for v, t in s.made]; top = lambda a, b: max((h[0][2] for h in (q.ray_cast(Vector((a, b, 5)), Vector((0, 0, -1))) for q in trees) if h[0] is not None), default=-9); p = np.array([(x + a, y + b, top(x + a, y + b) + .004) for a, b, _ in p]); ob.data.vertices.foreach_set('co', B(p).astype('f').ravel()); ob.data.update(); return ob
    def fix(s, o, bone): o.parent = s.head if bone == 'head' else s.body; o.matrix_parent_inverse.identity(); o.matrix_basis = Matrix()
    def dressed(s, lift=.34):  # in clothes from wear(), with nobody in them
        arms_down(s); s.clothed = True; s.rig.location.z += lift; s.body.location.z = lift; return s
    def comb(s, c, d, wide=.55, r=.062, deep=.10, live=.30, seed=3):
        """A field of small cells about the point c, open to the direction d, a few of them still lit."""
        r_ = np.random.default_rng(seed); kinds = {}; a = np.arange(6)*math.pi/3 + math.pi/6; h = np.stack([np.cos(a), np.sin(a)], -1); walls, faces = [], []; tree = s.seen; d = rows(np.array(d, float)); M = frame_to(d) @ turn('X', -math.pi/2); n = int(wide/r/1.5) + 1
        for i in range(-n, n + 1):
            for j in range(-n, n + 1):
                q = np.array([r*1.80*(i + .5*(j % 2)), r*1.56*j])
                if np.hypot(*q) > wide: continue
                p = np.array(c) + M[:3, :3] @ [q[0], q[1], 0]; hit = tree.ray_cast(Vector((p + d*2).tolist()), Vector((-d).tolist())); back = 0 if hit[0] is None else (np.array(hit[0]) - p) @ d
                if hit[0] is None or back < -1.0: continue
                z = back - .13 + r_.uniform(-.02, .02); k = len(walls)*24; ring_ = lambda w, z: np.c_[q + h*w, np.full(6, z)]; walls.append(np.concatenate([ring_(r, z), ring_(r*.80, z), ring_(r*.80, z - deep), ring_(r, z - deep)])); faces += [[k + a_*6 + b, k + a_*6 + (b + 1) % 6, k + (a_ + 1) % 4*6 + (b + 1) % 6, k + (a_ + 1) % 4*6 + b][::-1] for a_ in range(3) for b in range(6)]; u = r_.random(); kinds.setdefault('a' if u < live*.4 else 'b' if u < live else 'c', []).append(ring_(r*.82, z - deep*.7))
        with at(parent=s.head), at(move(*c), M): mesh('comb', np.concatenate(walls), faces, GRAPHITE, smooth=False, solid=True); [mesh('cells', np.concatenate(p), [[6*i + b for b in range(6)] for i in range(len(p))], dict(a=COLD, b=FAINT, c=PIT)[k], smooth=False) for k, p in kinds.items()]

    # ---- what carries it
    def stand(s, kind='bellows'):
        """What it has for a neck: bellows, rings, post or cables."""
        a, b = np.array([0, -1.05, -.66]), np.array([0, -2.62, -.92]); d = rows(b - a); long = np.linalg.norm(b - a)
        with at(parent=s.neck):
            if kind == 'bellows':
                n = 9; prof = [(long*(k/(n*8)), .50 + .085*(1 - abs(math.cos(math.pi*k/8))**.7*2) + .05*(k/(n*8))) for k in range(n*8 + 1)]; lathe(a, d, prof, RUBBER, 72, 0); [hoop(a + d*long*k/n, d, [(-.018, .455 + .05*k/n), (-.018, .490 + .05*k/n), (.018, .490 + .05*k/n), (.018, .455 + .05*k/n)], GOLD, 64, .006) for k in range(1, n)]
                for q in (1, -1): p = curve([(q*.42, -.95, -.30), (q*.72, -1.5, -.25), (q*.66, -2.1, -.22), (q*.85, -2.8, -.30)], 40); tube(p, .045, COPPER, 12); [lathe(p[i], p[i + 1] - p[i], [(0, .066), (.09, .066)], GOLD, 14, .01) for i in (6, 20, 34)]
            if kind == 'rings':
                lathe(a, d, [(0, .36), (long, .40)], GRAPHITE, 40, 0)
                for k in range(8): y = .10 + long*k/8; r = .46 + .02*k; hoop(a + d*y, d, [(-.062, r*.8), (-.062, r), (-.035, r + .045), (.035, r + .045), (.062, r), (.062, r*.8)], WHITE if k % 2 == 0 else GOLD, 64, .012)
                for q in np.linspace(-1.2, 1.2, 7): rod(a + [.40*math.sin(q), 0, .40*math.cos(q)], b + [.46*math.sin(q), 0, .46*math.cos(q)], .018, GOLD, 8)
            if kind == 'post':
                lathe(a, d, [(-.2, .13), (long, .13)], STEEL, 32, 0); lathe(a + d*.35, d, [(0, .22), (.04, .27), (.36, .27), (.40, .22)], BRASS, 32, .015); rod(a + d*.55 + [0, 0, .1], a + d*.55 + [.55, -.02, .42], .045, BRASS, 16); lathe(a + d*.55 + [.55, -.02, .42], (.55, -.02, .32), [(0, .05), (.02, .13), (.09, .13), (.11, .05)], BRASS, 24, .01)
                for k in range(12): lathe(a + d*(.86 + .075*k), d, [(0, .135), (.03, .155), (.045, .155), (.06, .135)], STEEL, 28, 0)
                for q in (1, -1): p = curve([(q*.22, -.9, -.55), (q*.50, -1.45, -.35), (q*.30, -2.0, -.45), (q*.20, -2.8, -.80)], 36); tube(p, .035, BRAID, 10)
                for q in range(5): lathe((-.5 + .25*q, -1.02 - .05*(q % 2), -.45 - .06*abs(q - 2)), (0, -1, 0), [(0, .045), (.10, .05), (.22, .05), (.26, .02)], GOLD, 14, .006)
            if kind == 'cables':
                r = np.random.default_rng(5)
                for k in range(15):
                    q = 2*math.pi*k/15; w = r.uniform(.8, 1.2); p = curve([(.34*math.sin(q), -.85, -.62 + .30*math.cos(q)), (.40*w*math.sin(q + .5), -1.45, -.68 + .36*math.cos(q + .5)), (.46*math.sin(q + .9), -2.05, -.76 + .40*w*math.cos(q + .9)), (.62*math.sin(q + 1.0), -2.85, -.90 + .52*math.cos(q + 1.0))], 50); c = r.choice([.05, .065, .085]); m = (RUBBER, BRAID, GOLD, RUBBER, COPPER)[k % 5]; tube(p, c*(.6 if m in (GOLD, COPPER) else 1), m, 12)
                    if m is RUBBER: [lathe(p[i], p[i + 1] - p[i], [(0, c*1.3), (.07, c*1.3)], GOLD, 14, .008) for i in (8, 30)]
                lathe((0, -1.72, -.72), d, [(0, .50), (.02, .545), (.12, .545), (.14, .50)], GOLD, 48, .012); lathe(a, d, [(0, .22), (long, .26)], PIT, 24, 0)
        return s
    def bust(s, mat=None, seed=5, pieces=9, gap=.006, low=1.02, sign=True, collar=True, lift=.34):
        """Porcelain shoulders, as broken as the face."""
        if not s.posed: arms_down(s)
        for m in s.base.modifiers: m.show_viewport = True  # posing had switched them off
        v, t, o = s.surface(1, 1); keep = (np.abs(v[t][:, :, 1].mean(1) + 3.4) < 2.4) & (np.abs(v[t][:, :, 0]).max(1) < 3.2); t = t[keep]; v = v + o*.03; full, t = sheet(v, t, o); q = lambda p: np.hypot(p[:, 0], (p[:, 2] + .92)*1.30); full, t = cut(full, t, q(full) - low); full, t = cut(full, t, -1.2 - full[:, 1])
        face, s.whole, was, s.seeds = s.whole, (full, t), s.seeds, np.random.default_rng(seed).uniform([-2.6, -4.2, -.3], [2.6, -2.0, .5], (pieces, 3)); wide, s.wide = s.wide, ()
        for k, w, u in s.pieces(gap): w[:, NOW] += rows(w[:, OUT].mean(0))*s.pick.uniform(-.012, .012); s.make('shoulder', w, u, mat or s.mat, .07, s.body)
        if sign:
            tree = BVHTree.FromPolygons(full[:, REST].tolist(), t.tolist()); h = tree.ray_cast(Vector((0, -2.86, 5)), Vector((0, 0, -1)))
            if h[0] is not None:
                with at(parent=s.body), at(move(0, -2.86, h[0][2] + .02), turn('X', -math.asin(max(-1, min(1, h[1][1])))*.9)): mark(.25, GOLD, .02)
        if collar: v, t = cut(full, t, low + .10 - q(full)); v[:, NOW] += v[:, OUT]*.035; s.make('trim', v, t, GOLD, .10, s.body, GOLD)
        s.whole, s.seeds, s.wide = face, was, wide
        with at(parent=s.body): lathe((0, -2.95, -.92), (0, 1, .06), [(0, .9), (.10, .9), (.12, .2)], PIT, 48, 0)
        s.body.location.z = lift
        return s
    def bell(s, mat=None):  # or no shoulders at all, only a stand like a bell with their sign on it
        with at(parent=s.body):
            glazed(lathe((0, -4.15, -.85), (0, 1, 0), [(0, 2.25), (.5, 2.02), (1.0, 1.62), (1.45, 1.18), (1.75, .88), (1.95, .74), (2.02, .70), (2.02, .58), (1.7, .56)], mat or s.mat, 128, .02))
            lathe((0, -4.15, -.85), (0, 1, 0), [(1.72, .92), (1.76, .945), (1.84, .885), (1.80, .86)], GOLD, 96, .01); lathe((0, -4.15, -.85), (0, 1, 0), [(1.02, 1.63), (1.06, 1.645), (1.14, 1.575), (1.10, 1.54)], GOLD, 96, .01)
            with at(move(0, -2.57, .54), turn('X', -.72)): mark(.20, GOLD, .02)
        return s

    # ---- how it is drawn
    def pose(s, yaw=0, tilt=0, roll=0):
        s.facing = yaw, tilt, roll; r = lambda k: move(*s.PIVOT) @ turn('Y', yaw*k) @ turn('X', tilt*k) @ turn('Z', roll*k) @ move(*-s.PIVOT); s.head.matrix_local = to_blender(r(1)); s.neck.matrix_local = to_blender(r(.45))
        if s.wide: s.kit['Eyes'].parent = s.head; s.kit['Eyes'].matrix_parent_inverse.identity(); s.kit['Eyes'].location = -Vector(s.mid.tolist()); [s.kit['Eyes'].modifiers.remove(m) for m in list(s.kit['Eyes'].modifiers) if m.type == 'ARMATURE']
        return s
    def lids_up(s, much):
        for k in s.lifts: k.value = much
def once(t, at_, long, soft=.03): return float(smoothstep(t, at_, at_ + soft)*(1 - smoothstep(t, at_ + long, at_ + long + soft)))  # 0, then 1 for a while, then 0 again
def falter(t, at_=.55, seed=1):  # a lamp that nearly goes out for a moment
    r = np.random.default_rng(seed); return 1 - max(0.0, sum(w*max(0, 1 - abs(t - at_ - d)/.014) for d, w in zip(np.cumsum(r.uniform(.012, .035, 6)), r.uniform(.35, .95, 6))))
def still_life(E, sway=(.030, .012, .012), opens=None, looks=(.10, .0), passes=None, more=None, seed=1):
    """Hardly any movement, and one thing that happens. opens: (when, how long) its eyes are open; passes: (when, how long) a light goes by behind the cracks, from below to above; more(t): anything else."""
    r = np.random.default_rng(seed); ph = r.uniform(0, 2*math.pi, 3); yaw, tilt, roll = E.facing; wave = lambda t, k: math.sin(2*math.pi*t + ph[k]) - math.sin(ph[k])
    def show_(t):
        up = once(t, *opens, .045) if opens else 0; E.pose(yaw + sway[0]*wave(t, 0), tilt + sway[1]*wave(t, 1), roll + sway[2]*wave(t, 2)); E.lids_up(up)
        if opens: k = once(t, opens[0] + opens[1]*.35, opens[1]*.40, .03); E.look(looks[0]*k, looks[1]*k)
        if passes: SOUL.node_tree.nodes['at'].outputs[0].default_value = -3.0 + 6.0*float(np.clip((t - passes[0])/passes[1], 0, 1))
        if more: more(t)
    return show_
people.life = still_life
def far_off(kind='pipes', colour=(.055, .085, .095), light=(.30, .75, 1.0), strength=2.2, z=-9.5, seed=1):  # what stands behind them, far out of focus
    r = np.random.default_rng(seed); wall_ = plain('far wall', tuple(v*.35 for v in colour), .9); thing = plain('far thing', colour, .6); glow_ = lit('far light', light, strength); weak = lit('far weak', light, strength*.22); box((0, 0, z - 1), (14, 12, .1), wall_, 0)
    if kind == 'pipes':
        for k in range(15): x = (k - 7)*.92; h = 1.4 + 1.6*abs(math.cos(k*.45)); lathe((x, -7, z), (0, 1, 0), [(0, .36), (7 + h, .36), (7 + h, .30)], thing, 24, .02); box((x, -1.4 - .35*math.cos(k*.45), z + .33), (.17, .10, .06), glow_ if r.random() < .5 else weak, 0)
    if kind == 'cells':
        for i in range(9):
            for j in range(6):
                x, y = (i - 4)*1.5, (j - 2.5)*2.3
                with at(move(x, y - .95, z)): rim(pill(.58, 1.9), pill(.46, 1.66) + [0, .12], .30, thing, .03)
                box((x, y - .15, z + .05), (.05, .55, .02), glow_ if r.random() < .45 else weak, 0)
    if kind == 'slats':
        box((0, 0, z - .5), (12, 10, .02), weak, 0)
        for k in range(17):
            with at(move(0, (k - 8)*.62, z), turn('X', .6)): box((0, 0, 0), (12, .05, .36), thing, .02)
        [box((x, 0, z + .3), (.16, 10, .1), thing, .02) for x in (-4.2, 0, 4.2)]
    if kind == 'isobars':
        with at(move(.6, .5, z)):
            for k in range(6): q = 1.2 + 1.15*k; rim(tilted(q*1.35, q*.95, .22*k, -.12*k, 96), tilted(q*1.35 - .13, q*.95 - .13, .22*k, -.12*k, 96), .2, thing, 0); [ball((*tilted(q*1.35 - .06, q*.95 - .06, .22*k, -.12*k, 96)[i], .25), .07, glow_, seg=10) for i in r.integers(0, 96, 4)]
def echo(E, aim=(0, -.36, -.3), dist=15.2, far='pipes', colour=(.055, .085, .095), light=(.30, .75, 1.0), key=(2.85, 3.0, 3.1), fill=(.10, .26, .45), rimc=(.95, 2.0, 2.7), strength=.40, glow=2.2, seed=1, **life_):  # draws it
    E.base.hide_render = True; E.body.rotation_euler.z = 0 if E.clothed else -.35*E.facing[0]; far_off(far, colour, light, glow, seed=seed); sitting(aim=aim, far=dist, key=key, fill=fill, rimc=rimc, back=light, strength=strength, E=E, seed=seed, **life_)

# ---- Small things some of them share
def hoop(c, axis, profile, mat, seg=64, bevel=.01):  # turned like lathe(), but the profile closes on itself and the middle stays open
    p = np.array(profile, float); a = np.linspace(0, 2*np.pi, seg, endpoint=False); n = len(p); v = np.stack([p[:, None, 1]*np.cos(a), np.repeat(p[:, :1], seg, 1), p[:, None, 1]*np.sin(a)], -1).reshape(-1, 3)
    with at(move(*c), frame_to(axis)): return mesh('hoop', v, [[i*seg + j, i*seg + (j + 1) % seg, (i + 1) % n*seg + (j + 1) % seg, (i + 1) % n*seg + j] for i in range(n) for j in range(seg)], mat, bevel=bevel, solid=True)
def shard(x, y, w, seed=1, sides=8, tall=1.0):  # a hole with straight, broken edges, about w across
    r = np.random.default_rng(seed); a = np.arange(sides)*2*math.pi/sides + r.uniform(-.25, .25, sides); d = r.uniform(.72, 1.12, sides)*w; return lambda p: np.where(p[:, 2] > -.75, np.max(np.stack([(p[:, 0] - x)*math.cos(q) + (p[:, 1] - y)*math.sin(q)/tall - k for q, k in zip(a, d)]), 0) + .012*np.sin(p[:, 0]*31 + p[:, 1]*23), 1.0)
def ellipse(x, y, w, h): return lambda p: np.where(p[:, 2] > -.55, np.hypot((p[:, 0] - x)/w, (p[:, 1] - y)/h) - 1, 1.0)*min(w, h)  # above 0 outside it, on the front of the head
def within(f): return lambda p: -f(p)
def facing(o, p): return move(*p) @ frame_to(o) @ turn('X', -math.pi/2)  # what is made to face +z, set at p to look along o
def glimmer(where, energy, colour=(.45, .85, 1.0), size=.12, parent=None):  # a small lamp that goes with the mask
    l = bpy.data.lights.new('small', 'POINT'); l.energy = energy; l.color = colour; l.shadow_soft_size = size; o = bpy.data.objects.new('small', l); scene.collection.objects.link(o); o.parent = parent; o.location = Vector(B(np.array(where, float))); return o
def shining(name, colour, strength): m = lit(name, colour, strength); e = next(n for n in m.node_tree.nodes if n.type == 'EMISSION').inputs['Strength']; return m, lambda k: setattr(e, 'default_value', strength*k)  # a light, and how to dim it
def drops(E, lines, size=.045, seed=2):
    """Water that runs down the mask. lines: [(x, from, to, when)]; gives what moves it."""
    r = np.random.default_rng(seed); out = []
    for x, y0, y1, when in lines: y = np.linspace(y0, y1, 40); wob = .03*np.sin(y*7 + when*20); out.append((ball((0, 0, 0), size*r.uniform(.8, 1.15), WATER, (.9, 1.35, .7), 20), np.array([E.ray(x + w, q, .012)[0] for q, w in zip(y, wob)]), when)); out[-1][0].parent = E.head
    def run(t):
        for o, p, when in out: u = (t + when) % 1; q = .08*u/.35 if u < .35 else .08 + .92*((u - .35)/.65)**1.6; i = q*39; k = min(38, int(i)); o.location = Vector(B(p[k] + (p[k + 1] - p[k])*(i - k))); w = min(1, u/.2)*min(1, (1 - u)/.03); o.scale = (w, w, w*(1 + .5*(u > .4)))
    run(0); return run
def cloth_piece(shape, mat, parent, n=(16, 12)):  # a light cloth: shape(u, v, t) gives its points; gives what moves it
    U, V = np.meshgrid(np.linspace(0, 1, n[0]), np.linspace(0, 1, n[1]), indexing='ij')
    with at(parent=parent): ob = mesh('cloth', shape(U, V, 0.0).reshape(-1, 3), grid(n[0], n[1], False), mat, uv=np.stack([U, V], -1).reshape(-1, 2))
    return lambda t: (ob.data.vertices.foreach_set('co', B(shape(U, V, t).reshape(-1, 3)).astype('f').ravel()), ob.data.update())

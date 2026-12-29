# People for the portraits. MPFB makes the body, its skin and its bones (public domain, CC0); everything they wear, and their hair, is ours.
# One unit is ten centimetres. The point between the eyes is the origin, and they face +z until they are posed.
# Dress somebody before posing them, and put things in their hands after.
import glob, importlib, addon_utils
from caldian import *
from camera import *
from mathutils import noise
from mathutils.bvhtree import BVHTree
MPFB = 'bl_ext.user_default.mpfb'; addon_utils.enable(MPFB, default_set=True)
part = lambda name: importlib.import_module(f'{MPFB}.services.{name}')
Human, Target, Where = part('humanservice').HumanService, part('targetservice').TargetService, part('locationservice').LocationService
SHAPES, STORE = Where.get_mpfb_data('targets'), Where.get_user_data()
find = lambda name: next(f for f in glob.glob(SHAPES + '/**/' + name + '.target*', recursive=True))
G = lambda p: np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)  # Blender's axes to the game's
smoothstep = lambda x, lo, hi: (lambda t: t*t*(3 - 2*t))(np.clip((x - lo)/(hi - lo), 0, 1))
rows = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def arc(a, b):  # the smallest rotation that takes a to b
    return np.array(Vector(a).rotation_difference(Vector(b)).to_matrix())

def flesh(texture, eyes_at, tone=(1, 1, 1), sweat=.35, grime=.35, scars=(), pale=0, stubble=0, dark=(.030, .020, .014), glow=.16, coarse=.45):
    """Skin: MPFB's photograph of it, with pores, grease, dirt in the creases, and scars [(from, to, width)] as they are seen from in front, (x, y)."""
    m, nt = material('flesh'); n = N(nt); img = nt.nodes.new('ShaderNodeTexImage'); img.image = bpy.data.images.load(texture)
    rest = nt.nodes.new('ShaderNodeAttribute'); rest.attribute_name = 'rest'; co = n('VectorMath', _set={'operation': 'SUBTRACT'}, i0=rest.outputs['Vector'], i1=tuple(eyes_at))
    c = n('Mix', 2, _set=dict(data_type='RGBA', blend_type='MULTIPLY'), i0=1.0, i6=img.outputs[0], i7=(*tone, 1)); c = n('HueSaturation', Saturation=1 - pale, Value=1.0, Color=c)
    pores = n('TexVoronoi', Vector=co, Scale=22.0); fine = n('TexNoise', Vector=co, Scale=9.0, Detail=8.0); big = n('TexNoise', Vector=co, Scale=1.4, Detail=5.0, Roughness=.62); hollow = n.math('SUBTRACT', 1.0, n('AmbientOcclusion', 1, _set={'samples': 8}, Distance=.35))
    if not pale: c = n.mix(n.times(n.step(n('TexNoise', Vector=co, Scale=2.2, Detail=3.0), .5, .75), .28), c, (.42, .10, .06))
    lump = n.plus(n.times(pores, -.35), n.times(fine, .8), n.times(big, .5)); front = n.step(n('SeparateXYZ', 1, Vector=co), .5, .2)
    for a, b, w in scars:
        a, b = (Vector((p[0], 0, p[1])) for p in (a, b)); d = b - a; shaky = n('VectorMath', _set={'operation': 'SCALE'}, i0=n('VectorMath', _set={'operation': 'SUBTRACT'}, i0=n('TexNoise', 1, Vector=co, Scale=2.5), i1=(.5, .5, .5)), Scale=.18)
        q = n('VectorMath', _set={'operation': 'SUBTRACT'}, i0=n('VectorMath', _set={'operation': 'MULTIPLY'}, i0=n('VectorMath', _set={'operation': 'ADD'}, i0=co, i1=shaky), i1=(1, 0, 1)), i1=tuple(a))
        t = n('Clamp', Value=n.math('MULTIPLY', n('VectorMath', 1, _set={'operation': 'DOT_PRODUCT'}, i0=q, i1=tuple(d)), 1/d.length_squared)); r = n('VectorMath', 1, _set={'operation': 'LENGTH'}, i0=n('VectorMath', _set={'operation': 'SUBTRACT'}, i0=q, i1=n('VectorMath', _set={'operation': 'SCALE'}, i0=tuple(d), Scale=t)))
        mark = n.times(front, n.step(r, w, w*.35)); c = n.mix(n.times(front, n.step(r, w*3.4, w), .75), c, (.30, .045, .035)); c = n.mix(n.times(mark, .8), c, (.66, .40, .33)); lump = n.plus(lump, n.times(mark, -2.4))
    if stubble: z = n('SeparateXYZ', 2, Vector=co); y = n('SeparateXYZ', 1, Vector=co); jaw = n.times(n.step(z, -.45, -.85), n.step(z, -2.2, -1.5), n.step(y, .3, -.4)); c = n.mix(n.times(jaw, stubble, n.step(n('TexNoise', Vector=co, Scale=30.0, Detail=2.0), .42, .56)), c, (.030, .026, .024))
    dirt = n.times(n.step(n.plus(n.times(big, .8), n.times(hollow, .75), n.times(fine, .25)), .62, .98), grime); c = n.mix(dirt, c, dark); smear = n.times(n.step(n('TexNoise', Vector=n('VectorMath', _set={'operation': 'MULTIPLY'}, i0=co, i1=(1.0, 1.0, 1.7)), Scale=1.25, Detail=7.0, Roughness=.70, Distortion=.6), .50, .70), n.step(fine, .25, .60), .62*grime); c = n.mix(smear, c, dark)  # soot, wiped with the back of a hand
    rough = n.plus(.46 - .16*sweat, n.times(n.math('SUBTRACT', fine, .5), .5), n.times(dirt, .35)); bump = n('Bump', Strength=coarse, Distance=.024, Height=lump)
    n.end(n('BsdfPrincipled', Base_Color=c, Roughness=n.plus(rough, .06), Subsurface_Weight=glow, Subsurface_Radius=(1.0, .28, .12), Subsurface_Scale=.10, Specular_IOR_Level=.42, Coat_Weight=.22*sweat, Coat_Roughness=.22, Normal=bump)); return m
def cloth(name, colour, rib=0, worn=.45, sheen=.5):  # rough wool, ribbed if knitted: rib is how many ribs go round
    m, nt = material(name); n = N(nt); co = n('TexCoord', 3); a = n('TexNoise', Vector=co, Scale=2.0, Detail=6.0); weave = n('TexNoise', Vector=co, Scale=38.0, Detail=3.0); h = n.plus(n.times(weave, .5), n.times(a, .5))
    if rib: h = n.plus(h, n.times(n('TexWave', _set={'bands_direction': 'X'}, Vector=n('UVMap'), Scale=rib*math.pi/10, Distortion=.4), 1.4))
    c = n.mix(n.step(a, .35, .7), tuple(v*worn for v in colour), colour); n.end(n('BsdfPrincipled', Base_Color=n.mix(n.times(weave, .5), c, tuple(v*.5 for v in colour)), Roughness=.92, Sheen_Weight=sheen, Sheen_Roughness=.5, Normal=n('Bump', Strength=.9, Distance=.05, Height=h))); return m
def leather(name, colour, shine=.5):  # cracked and rubbed pale where it is handled
    m, nt = material(name); n = N(nt); co = n('TexCoord', 3); a = n('TexNoise', Vector=co, Scale=1.6, Detail=8.0); crack = n('TexVoronoi', _set={'feature': 'DISTANCE_TO_EDGE'}, Vector=n('VectorMath', _set={'operation': 'ADD'}, i0=co, i1=n('VectorMath', _set={'operation': 'SCALE'}, i0=n('TexNoise', 1, Vector=co, Scale=5.0), Scale=.25)), Scale=17.0); c = n.mix(n.step(a, .4, .7), tuple(v*.4 for v in colour), colour); c = n.mix(n.times(n.step(crack, .06, .0), n.step(a, .42, .62), .55), c, tuple(v*.3 for v in colour)); point = nt.nodes.new('ShaderNodeNewGeometry').outputs['Pointiness']
    c = n.mix(n.times(n.step(point, .52, .60), .5), c, tuple(min(1, v*2.6 + .05) for v in colour)); n.end(n('BsdfPrincipled', Base_Color=c, Roughness=n.plus(.72 - .3*shine, n.times(a, .25)), Normal=n('Bump', Strength=.45, Distance=.02, Height=n.plus(n.times(n.step(crack, 0, .08), n.step(a, .38, .60)), n.times(a, 2.2))))); return m
def strand(melanin, red=.4, tint=(1, 1, 1), rough=.35, odd=.35):
    m, nt = material('hair'); n = N(nt); n.end(n('BsdfHairPrincipled', _set=dict(parametrization='MELANIN'), Melanin=melanin, Melanin_Redness=red, Tint=tint, Roughness=rough, Radial_Roughness=.45, Random_Color=odd, Random_Roughness=.3)); return m

class Person:
    def __init__(s, age, man, muscle, weight, race, shape, skin, eyes='brown', mood=None, lashes='eyelashes01', bright=1.7, **skin_more):
        """age: .5 is 25 years, .75 about 55, 1 about 90. race: how much (asian, caucasian, african). shape and mood: { MPFB's name of a target: how much }; 'x-' or '*' in a name means both sides."""
        for m in bpy.data.materials: m.use_fake_user = True  # MPFB throws away what nobody uses yet
        s.base = b = Human.create_human(feet_on_ground=False, scale=1.0, macro_detail_dict=dict(gender=man, age=age, muscle=muscle, weight=weight, proportions=.5, height=.5, cupsize=.4, firmness=.5, race=dict(zip(('asian', 'caucasian', 'african'), race))))
        for name, much in shape.items():
            for side in ('l-', 'r-') if name.startswith('x-') else ('',): Target.load_target(b, find(name.replace('x-', side)), weight=float(much), name=name.replace('x-', side))
        s.mood = {}
        for name, much in {**dict.fromkeys(('eye-*-closure', 'mouth-open', 'eyebrows-*-up'), 0), **(mood or {})}.items():
            for side in ('left', 'right') if '*' in name else ('',): key = name.replace('*', side); Target.load_target(b, find('caucasian/' + key), weight=float(much), name='mood ' + key); s.mood[key] = float(much)
        s.kit = {kind: Human.add_mhclo_asset(f'{STORE}/{folder}/{name}/{name}.mhclo', b, kind, subdiv_levels=1, material_type='MAKESKIN', set_up_rigging=False, interpolate_weights=False, import_subrig=False, import_weights=False) for kind, name, folder in (('Eyes', 'high-poly', 'eyes'), ('Eyelashes', lashes, 'eyelashes'), ('Teeth', 'teeth_base', 'teeth')) if name}
        s.rig = Human.add_builtin_rig(b, 'default'); s.bones = s.rig.pose.bones; e = s.points(s.kit['Eyes']); s.mid = (e.min(0) + e.max(0))/2; s.rig.location = -Vector(s.mid.tolist()); s.rig.parent = beast
        for o in s.kit.values(): o.parent = s.rig; o.matrix_parent_inverse.identity(); o.location = (0, 0, 0); s.weigh(o, 'head')
        s.armature = next(m for m in b.modifiers if m.type == 'ARMATURE'); s.fine = b.modifiers.new('smooth', 'SUBSURF'); s.fine.levels = s.fine.render_levels = 2
        rest = b.data.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); s.shaped(0, 0); s.calm = s.read(moody=False)[0]; mixed = np.empty(len(b.data.vertices)*3, 'f'); b.shape_key_add(name='mix', from_mix=True).data.foreach_get('co', mixed); b.shape_key_remove(b.data.shape_keys.key_blocks['mix']); rest.data.foreach_set('vector', mixed); s.shaped()
        b.data.materials.clear(); b.data.materials.append(flesh(glob.glob(f'{STORE}/skins/{skin}/*diffuse*.png')[0], s.mid.tolist(), **skin_more))
        # its eyes; the clear front of the eye is a part of its own
        m, nt = material('iris'); n = N(nt); img = nt.nodes.new('ShaderNodeTexImage'); img.image = bpy.data.images.load(f'{STORE}/eyes/materials/{eyes}_eye.png'); ball_ = n('BsdfPrincipled', Base_Color=n('HueSaturation', Value=bright, Color=img.outputs[0]), Roughness=.35, Subsurface_Weight=.05, Subsurface_Scale=.05); clear = n('MixShader', i0=n('Fresnel', IOR=1.45), i1=n('BsdfTransparent'), i2=n('BsdfGlossy', Roughness=.02)); n.end(n('MixShader', i0=img.outputs[1], i1=clear, i2=ball_)); s.kit['Eyes'].data.materials.clear(); s.kit['Eyes'].data.materials.append(m)
        s.places, s.tris, s.normals = s.read(); s.tree = BVHTree.FromPolygons(s.places.tolist(), s.tris.tolist()); s.skull = s.eyes = None; s.posed = False; s.facing = 0, 0, 0; s.looking = 0, 0; s.lids()

    # ---- its surface, before it is posed; in the game's axes, with the eyes at the origin
    points = staticmethod(lambda o: (lambda e: (o.data.vertices.foreach_get('co', e), e.reshape(-1, 3))[1])(np.empty(len(o.data.vertices)*3, 'f')))
    def shaped(s, pose=0, fine=0): s.armature.show_viewport = bool(pose); s.fine.show_viewport = bool(fine); s.fine.levels = max(1, fine)  # what the scripts see; the picture always gets all of it
    def read(s, moody=True):
        keys = s.base.data.shape_keys.key_blocks
        for k, v in s.mood.items(): keys['mood ' + k].value = v if moody else 0
        s.shaped(); me = s.base.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); s.at_rest = np.arange(len(s.base.data.vertices))[:len(me.vertices)]; me.calc_loop_triangles(); v = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('co', v); t = np.empty(len(me.loop_triangles)*3, 'i'); me.loop_triangles.foreach_get('vertices', t); n = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('normal', n)
        for k, v_ in s.mood.items(): keys['mood ' + k].value = v_
        return G(v.reshape(-1, 3) - s.mid), t.reshape(-1, 3), G(n.reshape(-1, 3))
    def weigh(s, o, bone):  # moves with one bone, all of it
        o.vertex_groups.clear(); o.vertex_groups.new(name=bone).add(range(len(o.data.vertices)), 1.0, 'REPLACE'); o.modifiers.new('bones', 'ARMATURE').object = s.rig
    @contextlib.contextmanager
    def on(s, bone):  # everything made inside is fixed to this bone
        g = group(bone, s.rig)
        with at(parent=g): yield g
        s.fix(g, bone)
    def fix(s, o, bone): o.parent = s.rig; o.parent_type = 'BONE'; o.parent_bone = bone; bpy.context.view_layer.update(); o.matrix_world = Matrix(); bpy.context.view_layer.update()

    def lids(s):  # the lashes go down with the lids
        o = s.kit.get('Eyelashes'); keys = s.base.data.shape_keys.key_blocks
        if not o: return
        co = s.points(o); near = BVHTree.FromPolygons(s.places.tolist(), s.tris.tolist()); own = G(co - s.mid); tri = [near.find_nearest(Vector(p.tolist()))[2] for p in own]; o.shape_key_add(name='Basis')
        for side in ('left', 'right'):
            name = f'mood eye-{side}-closure'; d = np.empty(len(s.base.data.vertices)*3, 'f'); e = d.copy(); keys[name].data.foreach_get('co', d); keys[0].data.foreach_get('co', e); d = (d - e).reshape(-1, 3)
            k = o.shape_key_add(name=name); k.data.foreach_set('co', (co + d[s.at_rest[s.tris[tri]]].mean(1)).astype('f').ravel()); k.value = s.mood[f'eye-{side}-closure']

    # ---- what they wear
    def wear(s, mat, collar=-2.05, open_=0.0, thick=.10, folds=.10, low=-7.5, only=None, fine=1, edge=.08):
        """A garment cut from the body itself, from the neck down. collar: how high it reaches on the neck, and it lies over the shoulders whatever that is; open_: how far it falls open in front. only(x, y, z): another cut, such as an apron or straps."""
        s.shaped(0, fine); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(s.base.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); s.shaped(); bm = bmesh.new(); bm.from_mesh(me); mid = Vector(s.mid.tolist())
        cuff = Vector(B(s.rest_at('wrist.L')).tolist()); arm = (cuff - Vector(B(s.rest_at('lowerarm01.L')).tolist())).normalized()  # sleeves end at the wrist
        def off(v):
            c = v.co - mid; wide = abs(c.x)
            if c.z > -1.2 or c.z < low or (wide > 3 and (Vector((wide, c.y, c.z)) - cuff).dot(arm) > -.12): return True
            if only: return not only(c.x, c.z, -c.y)
            return c.z > collar + .55*float(smoothstep(math.hypot(c.x, c.y - .62), .72, 1.05)) - open_*max(0, 1 - wide/.9)*(c.y < .75)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if off(v)], context='VERTS')
        for _ in range(12):  # a cut runs along the body's own squares, so its hem is drawn smooth
            hem = {v: [e.other_vert(v) for e in v.link_edges if e.is_boundary] for v in bm.verts if v.is_boundary}; to = {v: (v.co + sum((o.co for o in near), Vector())/len(near))/2 for v, near in hem.items() if near}
            for v, c in to.items(): v.co = c
        bm.normal_update()
        for v in bm.verts: q = (v.co - mid)*.9; v.co += v.normal*(thick + folds*(noise.noise(q) + .6*noise.noise(Vector((q.x*2.2, q.y*2.2, q.z*.8)))))
        bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(mat); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.polygons.foreach_set('material_index', [0]*len(me.polygons)); o = bpy.data.objects.new('coat', me); scene.collection.objects.link(o); o.parent = s.rig
        for g in s.base.vertex_groups: o.vertex_groups.new(name=g.name)
        o.modifiers.new('bones', 'ARMATURE').object = s.rig; m = o.modifiers.new('thick', 'SOLIDIFY'); m.thickness = edge; m.offset = 1; m = o.modifiers.new('smooth', 'SUBSURF'); m.levels = m.render_levels = 1; return o
    CENTRE = np.array([0, .28, -.66])
    def shell(s, mat, edge, out, start=0.0, n=(56, 288), thick=.05, name='hat'):
        """Something worn on the head and shaped by the skull under it. edge(a): how far down it comes in each direction, from 0 at the crown to 1 straight down (a = 0 is the front, pi/2 their left); out(a, t): how far it stands off, t running from 0 to 1 at its edge."""
        if s.skull is None:
            a, t = np.linspace(0, 2*np.pi, 144, endpoint=False), np.linspace(0, 1, 97); A, T = np.meshgrid(a, t*np.pi); d = np.stack([np.sin(T)*np.sin(A), np.cos(T), np.sin(T)*np.cos(A)], -1); r = np.array([(lambda h: h[3] if h[3] is not None else 1.0)(s.tree.ray_cast(Vector((s.CENTRE + v*4).tolist()), Vector((-v).tolist()))) for v in d.reshape(-1, 3)]).reshape(A.shape); r = np.clip(4 - r, .6, 1.75); soft = r.copy()
            for _ in range(14): soft = (soft + np.roll(soft, 1, 1) + np.roll(soft, -1, 1) + np.vstack([soft[:1], soft[:-1]]) + np.vstack([soft[1:], soft[-1:]]))/5
            soft[:4] = soft[:4].mean(); s.skull = np.maximum(soft, .5*soft + .5*r)
        a = np.linspace(0, 2*np.pi, n[1], endpoint=False); k = np.linspace(start, 1, n[0]); A, K = np.meshgrid(a, k); t = np.stack([np.full_like(k, 0) + k*edge((v + np.pi) % (2*np.pi) - np.pi) for v in a], 1)
        x, y = A/(2*np.pi)*144, t*96; i, j = np.floor(x).astype(int), np.minimum(np.floor(y).astype(int), 95); f, g = x - i, y - j; R = lambda q, w: s.skull[w, q % 144]; r = (R(i, j)*(1 - f) + R(i + 1, j)*f)*(1 - g) + (R(i, j + 1)*(1 - f) + R(i + 1, j + 1)*f)*g
        r = r + out((A + np.pi) % (2*np.pi) - np.pi, K); th = t*np.pi; p = s.CENTRE + np.stack([np.sin(th)*np.sin(A), np.cos(th), np.sin(th)*np.cos(A)], -1)*r[..., None]
        o = mesh(name, p.reshape(-1, 3), grid(n[0], n[1], True), mat, uv=np.stack([A/(2*np.pi), t], -1).reshape(-1, 2), solid=False); m = o.modifiers.new('thick', 'SOLIDIFY'); m.thickness = thick; m.offset = 0; return o
    def hair(s, mat, count, where, comb, long, lift=.5, down=.0, messy=.25, clump=0, curl=0, thick=.007, steps=7, over=None, seed=3, off=.012, flat=False):
        """Real strands. where(p) says how likely one grows at each place (0 to 1); comb(p, n) which way it lies; long(p) or a number, its length. over: grows on this thing instead of the skin. flat: lies along the skin."""
        r = np.random.default_rng(seed)
        if over is None: calm, live, tris, nor = s.calm, s.places, s.tris, s.normals; tree = s.tree
        else:
            me = over.data; me.calc_loop_triangles(); live = calm = G(s.points(over)); tris = np.array([t.vertices[:] for t in me.loop_triangles]); nor = G(np.array([v.normal[:] for v in me.vertices])); nor = nor*np.sign(((live - s.CENTRE)*nor).sum(1, keepdims=True)); tris = np.where((np.cross(live[tris[:, 1]] - live[tris[:, 0]], live[tris[:, 2]] - live[tris[:, 0]])*nor[tris[:, 0]]).sum(1, keepdims=True) < 0, tris[:, ::-1], tris); tree = BVHTree.FromPolygons(live.tolist(), tris.tolist())
        c = calm[tris].mean(1); area = np.linalg.norm(np.cross(live[tris[:, 1]] - live[tris[:, 0]], live[tris[:, 2]] - live[tris[:, 0]]), axis=1); w = area*(where(calm[tris]).max(1) > 0); assert w.sum() > 0, 'nowhere to grow'
        i = r.choice(len(tris), count*4, p=w/w.sum()); u = r.random((len(i), 2)); flip = u.sum(1) > 1; u[flip] = 1 - u[flip]; bary = np.stack([1 - u.sum(1), u[:, 0], u[:, 1]], 1)[..., None]; at_ = lambda v: (v[tris[i]]*bary).sum(1); c, p, nn = at_(calm), at_(live), rows(at_(nor)); keep = np.flatnonzero(r.random(len(i)) < where(c))[:count]; c, p, nn, i = c[keep], p[keep], nn[keep], i[keep]; n = len(p)
        L = (long(c) if callable(long) else np.full(n, long))*r.uniform(.7, 1.1, n); step = (L/(steps - 1))[:, None]; way = comb(c, nn); way = rows(way - nn*(way*nn).sum(1, keepdims=True) if flat else way); wild = r.normal(0, messy, (n, 3)); out = [p - nn*.02]; q = p + nn*off
        if clump: lead = np.argmin(np.linalg.norm(p[:, None, :] - p[None, :max(1, int(n*clump)), :], axis=2), axis=1) if n < 12000 else np.arange(n)
        for k in range(1, steps):
            t = k/(steps - 1); d = rows(way + nn*lift*(1 - t) + wild*(.4 + t) + np.array([0, -down*t, 0])); d = rows(d + curl*np.stack([np.sin(t*9 + p[:, 1]*40), np.cos(t*8 + p[:, 0]*40), np.sin(t*7 + p[:, 2]*40)], -1)) if curl else d; q = q + d*step
            for j, v in enumerate(q): hit = tree.find_nearest(Vector(v.tolist()), .5); q[j] = np.array(hit[0]) + np.array(hit[1])*off if hit[0] is not None and (Vector(v.tolist()) - hit[0]).dot(hit[1]) < off and (hit[1].dot(Vector(nn[j].tolist())) > -.2) else v
            if clump: q = q + (q[lead] - q)*.45*t
            out.append(q)
        return s.strands(mat, np.stack(out, 1), thick)
    def strands(s, mat, lines, thick, bone='head'):  # lines: [strand, point, xyz]
        n, k = lines.shape[:2]; hc = bpy.data.hair_curves.new('hair'); hc.add_curves([k]*n); hc.position_data.foreach_set('vector', B(lines).astype('f').ravel()); rad = hc.attributes.get('radius') or hc.attributes.new('radius', 'FLOAT', 'POINT'); rad.data.foreach_set('value', np.tile(thick*np.linspace(1, .25, k), n).astype('f')); hc.materials.append(mat); o = bpy.data.objects.new('hair', hc); scene.collection.objects.link(o); s.fix(o, bone); return o
    def below(s, edge, lo=-.01, hi=.05):  # where hair shows from under something with this edge
        def where(p): d = p - s.CENTRE; a, t = np.arctan2(d[..., 0], d[..., 2]), np.arccos(np.clip(d[..., 1]/np.linalg.norm(d, axis=-1), -1, 1))/np.pi; e = edge(a); return 1.0*((t > e + lo) & (t < e + hi))
        return where
    def within(s, edge):  # everywhere above it
        return lambda p: 1.0*(s.below(edge, -1, 0)(p))
    HAIRLINE = staticmethod(lambda a: .73 - .37*np.exp(-(np.abs(a)/1.02)**3.2) - .20*np.exp(-((np.abs(a) - 1.52)/.42)**2))
    def brows(s, mat, count=340, up=.0, thick=.048, long=.115, wild=.16):
        line_ = lambda x: .195 + up + .085*np.sin(np.clip((x - .10)/.66, 0, 1)*2.4)
        s.hair(mat, count, lambda p: (p[..., 2] > -.45)*(1 - smoothstep(np.abs(p[..., 1] - line_(np.abs(p[..., 0]))), .3*thick, thick*(1.05 - .55*smoothstep(np.abs(p[..., 0]), .25, .58))))*smoothstep(np.abs(p[..., 0]), .09, .16)*(np.abs(p[..., 0]) < .58), lambda p, n: np.stack([np.sign(p[:, 0]), .75 - 1.5*smoothstep(np.abs(p[:, 0]), .1, .55), 0*p[:, 0]], -1), long, lift=.15, messy=wild, thick=.0034, steps=5, off=.006, flat=True)

    # ---- how they hold themselves
    def set(s, bone, R, at_=None):  # R: how far it is turned from where it rests, in the game's axes
        if not s.posed: s.posed = True; s.quick()
        b = s.bones[bone]; Q = Matrix((AXES[:3, :3] @ R @ AXES[:3, :3].T).tolist()); M = (Q @ b.bone.matrix_local.to_3x3()).to_4x4(); M.translation = b.head.copy() if at_ is None else at_; b.matrix = M; bpy.context.view_layer.update()
    head_at = lambda s, bone: G(np.array(s.bones[bone].head) - s.mid)
    rest_at = lambda s, bone, tail=False: G(np.array(s.bones[bone].bone.tail_local if tail else s.bones[bone].bone.head_local) - s.mid)
    def quick(s):  # only the picture needs the smoothing, so posing need not wait for it
        for o in scene.objects:
            for m in o.modifiers: m.show_viewport = False
    def face(s, yaw=0, tilt=0, roll=0):  # turns the neck and head; yaw to their left, tilt down
        s.facing = yaw, tilt, roll
        for k, bone in ((.2, 'neck01'), (.45, 'neck02'), (.7, 'neck03'), (1, 'head')): s.set(bone, (turn('Y', yaw*k) @ turn('X', tilt*k) @ turn('Z', roll*k))[:3, :3])
    def look(s, x=0, y=0):  # where the eyes turn, beside where the head faces
        o = s.kit['Eyes']; s.eyes = s.points(o) if s.eyes is None else s.eyes; co = s.eyes.copy(); side = co[:, 0] > s.mid[0]; s.looking = x, y
        for k in (side, ~side): c = (co[k].min(0) + co[k].max(0))/2; co[k] = (co[k] - c) @ np.array(Matrix.Rotation(x, 3, 'Z') @ Matrix.Rotation(-y, 3, 'X')).T + c
        o.data.vertices.foreach_set('co', co.ravel()); o.data.update()
    def reach(s, side, wrist, elbow, fingers, palm, grip=.9, spread=.0, thumb=.5):
        """Puts a hand somewhere: side 'L' (their left, +x) or 'R'; wrist: where; elbow: the way it points; fingers and palm: which way they face; grip: 0 open, 1.4 a fist. Gives where the hand's hollow is, the way across the knuckles, and the way the palm faces."""
        b = lambda name: f'{name}.{side}'; S, E0, W0 = s.head_at(b('upperarm01')), s.rest_at(b('lowerarm01')), s.rest_at(b('wrist')); S0 = s.rest_at(b('upperarm01')); l1, l2 = np.linalg.norm(E0 - S0), np.linalg.norm(W0 - E0); W = np.array(wrist, float); d = np.linalg.norm(W - S); reach_ = min(d, (l1 + l2)*.995); u = (W - S)/d; W = S + u*reach_; a = (l1*l1 - l2*l2 + reach_*reach_)/(2*reach_); h = math.sqrt(max(0, l1*l1 - a*a)); e = np.array(elbow, float); e = unit(e - u*e.dot(u)); E = S + u*a + e*h
        up = arc(E0 - S0, E - S); s.set(b('upperarm01'), up); low = arc(up @ (W0 - E0), W - E) @ up; s.set(b('lowerarm01'), low)
        k1, k5, kn = s.rest_at(b('finger2-1')), s.rest_at(b('finger5-1')), s.rest_at(b('finger3-1')); f0 = unit(kn - W0); l0 = k5 - k1; l0 = unit(l0 - f0*l0.dot(f0)); n0 = np.cross(f0, l0)*(-1 if side == 'L' else 1); f1 = unit(fingers); n1 = np.array(palm, float); n1 = unit(n1 - f1*n1.dot(f1)); H = np.stack([f1, n1, np.cross(f1, n1)], 1) @ np.stack([f0, n0, np.cross(f0, n0)], 1).T
        axis = unit(W - E); swing = arc(low @ f0, axis); hand = H @ low.T; q = Matrix(hand.tolist()).to_quaternion(); tw = 2*math.atan2(Vector(q[1:]).dot(Vector(axis)), q[0]); tw = (tw + math.pi) % (2*math.pi) - math.pi; s.set(b('lowerarm02'), np.array(Matrix.Rotation(tw*.6, 3, Vector(axis))) @ low); s.set(b('wrist'), H)
        bend = np.cross(f1, n1)
        for f in range(2, 6): s.set(b(f'metacarpal{f - 1}'), H)
        for f in range(2, 6):
            fan = np.array(Matrix.Rotation(spread*(f - 3.5)*(1 if side == 'L' else -1), 3, Vector(n1)))
            for j, k in ((1, .85), (2, 1.0), (3, .7)): s.set(b(f'finger{f}-{j}'), np.array(Matrix.Rotation(grip*sum((.85, 1.0, .7)[:j]), 3, Vector(bend))) @ fan @ H)
        k = -unit(H @ l0); tips = [s.rest_at(b(f'finger1-{j}')) for j in (1, 2, 3)] + [s.rest_at(b('finger1-3'), True)]  # the thumb closes over what they hold
        for j, (f_, p_, k_) in enumerate(((.62, .45, .62), (.80, .62, .02), (.62, .52, -.62)), 1): to = unit(f1*f_ + n1*p_*thumb*1.4 + k*(k_*thumb + (1 - thumb)*.8)); d0 = H @ (tips[j] - tips[j - 1]); s.set(b(f'finger1-{j}'), arc(d0, to) @ H)
        knuckles = s.head_at(b('finger3-1')); return dict(at=knuckles - f1*.12 + n1*.36, along=unit(H @ l0), palm=n1, fingers=f1)

# ---- round about them
def loop(y, z, wide, deep, r, mat, tilt=.10, n=96, sides=20, wave=0):  # a rolled collar or band round the neck
    a = np.linspace(0, 2*math.pi*1.02, n); return tube(np.stack([wide*np.sin(a), y - tilt*np.cos(a) + wave*np.sin(a*5), z + deep*np.cos(a)], -1), r, mat, sides)
RING = metal('ring', (.20, .115, .040), .40, .30, bright=(.62, .44, .19), soot=.8)
def rope(points, r, mat, twist=2.2):  # three strands laid round each other
    p = np.asarray(points, float); t = np.gradient(p, axis=0); t = rows(t); x = rows(np.cross(t, [0, 0, 1.0]) + 1e-6); y = np.cross(t, x); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]/r*twist/2
    for k in range(3): a = l + k*2*math.pi/3; tube(p + (x*np.cos(a)[:, None] + y*np.sin(a)[:, None])*r*.52, r*.56, mat, 8)
def ring(r=2.62, y=.18, z=-2.2, debts=48):  # the ring of what they owe, a notch for every debt and a longer one for each fifth
    a = np.linspace(0, 2*np.pi, 97)[:-1]; circle = lambda q: np.stack([np.cos(a), np.sin(a)], -1)*q
    with at(move(0, y, z)):
        rim(circle(r), circle(r*.76), .16, RING, .03); rim(circle(r*1.03), circle(r*.98), .24, IRON, .02); rim(circle(r*.78), circle(r*.745), .22, IRON, .02)
        for k in range(debts): t = k*2*math.pi/debts; d = np.array([math.sin(t), math.cos(t), 0]); rod(d*r*(.80 if k % 5 == 0 else .83) + [0, 0, .17], d*r*(.96 if k % 5 == 0 else .93) + [0, 0, .17], .034, IRON, 6)
def works(z=-9.5, colour=(1, .36, .08), lights=7, seed=4):  # the dark works behind them, far out of focus
    r = np.random.default_rng(seed); box((0, 0, z), (12, 10, .2), IRON, 0)
    for k in range(9): box(((k - 4)*2.1 + r.uniform(-.3, .3), 0, z + .4), (.22, 9, .25), STEEL, .05)
    for k in range(4): lathe((-9, -5 + 2.9*k + r.uniform(-.5, .5), z + 1.0), (1, 0, 0), [(0, .28), (18, .28)], PLATE, 16, 0)
    glow = lit('far light', colour, 9)
    for k in range(lights): ball((r.uniform(-6, 6), r.uniform(-3.5, 4.5), z + 1.6), r.uniform(.05, .12), glow, seg=10)
def sitting(aim=(0, -.50, 0), far=17.0, lens=140, key=(1, .80, .56), fill=(.35, .5, .8), rimc=(1, .42, .14), strength=1.0, back=(1, .45, .16), below=0, gain=.2, **kw):  # the light and the camera; kw: how they move, for life()
    lamp('AREA', (-6.5, 5.5, 6.5), (0, -.3, .3), 1150*strength, key, 2.6); lamp('AREA', (7, 1, 6), (0, -.5, 0), 170*strength, fill, 6); lamp('AREA', (6.5, 4.5, -5.0), (0, 0, 0), 1500*strength, rimc, 2.2); lamp('AREA', (-5.5, 3, -5.5), (0, 0, 0), 420*strength, (.55, .72, 1), 2.5); lamp('AREA', (0, 5, -5.6), (0, 0, -10), 130*strength, back, 5); lamp('AREA', (-.9, .9, 12), (0, 0, 0), 260*strength, (1, .92, .85), .9)
    if below: lamp('AREA', (1.2, -5.0, 4.0), (0, -.6, 0), below, (1, .42, .12), 1.6)
    expose(lambda: life(**kw), aim, far, lens, gain)
def life(P, seed=1, sway=(.045, .018, .016), breath=.014, breaths=1, blinks=(.13, .71), glance=(.42, .16, .16, .02), mouth=(.62, .22), fire=.16, sparks=8, spark=(1, .34, .06), more=None):
    """How somebody moves, all of it in a loop: t runs from 0 to 1, and at 0 they are as in their picture.
    blinks: when; glance: when, how long, how far across and up; mouth: when its corners move and how far; more(t): anything of their own."""
    r = np.random.default_rng(seed); yaw, tilt, roll = P.facing; ex, ey = P.looking; keys = P.base.data.shape_keys.key_blocks; tau = 2*math.pi; ph = r.uniform(0, tau, 6); wave = lambda t, n, k: math.sin(tau*n*t + ph[k]) - math.sin(ph[k])
    bump = lambda t, at_, w: max(0, 1 - ((t - at_)/w)**2)**2; hold = lambda t, at_, w: float(smoothstep(t, at_, at_ + .03)*(1 - smoothstep(t, at_ + w, at_ + w + .035)))
    lamps = [(o.data, o.data.energy) for o in scene.objects if o.type == 'LIGHT' and o.data.color[0] > 1.7*o.data.color[2]]; glow = lit('spark', spark, 14); bits = []
    for k in range(sparks): o = ball((0, 0, 0), r.uniform(.008, .018), glow, seg=8); bits.append((o, r.uniform(-2.6, 2.6), r.uniform(-2.2, 1.4), r.uniform(-4, 4), r.integers(1, 3), r.random(), r.uniform(.05, .30)))
    lash = P.kit.get('Eyelashes'); extra = {k: P.mood.get(k, 0) for k in ('mouth-corner-puller',)}
    def show(t):
        up = (1 - math.cos(tau*breaths*t))/2; P.set('spine01', turn('X', -breath*up)[:3, :3]); P.bones['spine01'].location = P.chest + Vector((0, breath*1.6*up, 0)); bpy.context.view_layer.update()
        a = hold(t, glance[0], glance[1]) if glance else 0; P.face(yaw + sway[0]*wave(t, 1, 0) + (.35*glance[2]*a if glance else 0), tilt + sway[1]*wave(t, 1, 1) + .4*breath*up, roll + sway[2]*wave(t, 1, 2)); P.look(ex + (.8*glance[2]*a if glance else 0) + .012*wave(t, 3, 3), ey + (glance[3]*a if glance else 0))
        shut = min(1, sum(bump(t, b, .022) for b in blinks))
        for side in ('left', 'right'):
            k = f'mood eye-{side}-closure'; v = P.mood[k[5:]]; v = v + (1 - v)*shut; keys[k].value = v
            if lash: lash.data.shape_keys.key_blocks[k].value = v
        if mouth and 'mood mouth-compression' in keys: keys['mood mouth-compression'].value = P.mood['mouth-compression'] + mouth[1]*bump(t, mouth[0], .09)
        for k, (l, e) in enumerate(lamps): l.energy = e*(1 + fire*.35*(math.sin(tau*5*t + k*2.1) + .7*math.sin(tau*11*t + k) + .5*math.sin(tau*17*t + 3*k) - math.sin(k*2.1) - .7*math.sin(k) - .5*math.sin(3*k)))
        for o, x, z, w, n, p, s_ in bits: q = (p + n*t) % 1; o.location = Vector(B(np.array([x + s_*math.sin(tau*q + w), -4.2 + 7.6*q, z]))); o.scale = (min(1, 5*q, 4*(1 - q)),)*3
        if more: more(t)
    P.chest = P.bones['spine01'].location.copy(); return show

# ---- the company's own: walls, and what everybody is given to wear
def paintwork(name, colour, chips=.5):  # paint on iron, dirty and coming off
    m, nt = material(name); n = N(nt); co = n('TexCoord', 3); a = n('TexNoise', Vector=co, Scale=.9, Detail=9.0, Roughness=.62); b = n('TexNoise', Vector=co, Scale=5.0, Detail=6.0); runs = n('TexNoise', Vector=n('VectorMath', _set={'operation': 'MULTIPLY'}, i0=co, i1=(3.0, 3.0, .25)), Scale=1.6, Detail=5.0); bare = n.step(n.plus(a, n.times(b, .22)), .74 - .16*chips, .765 - .16*chips)
    c = n.mix(n.times(n.step(runs, .42, .75), .75), colour, tuple(v*.22 for v in colour)); c = n.mix(bare, c, n.mix(n.step(b, .3, .7), (.10, .035, .014), (.24, .085, .025))); n.end(n('BsdfPrincipled', Base_Color=c, Roughness=n.plus(.42, n.times(bare, .45), n.times(runs, .15)), Normal=n('Bump', Strength=.5, Distance=.04, Height=n.plus(n.times(bare, -1.0), n.times(b, .5))))); return m
def wall(kind, colour, z=-2.9, seed=1, chips=.5, second=(.035, .034, .032)):
    r = np.random.default_rng(seed); m = paintwork('wall', colour, chips); dark = paintwork('wall2', second, chips)
    if kind == 'tiles': box((0, 0, z - .1), (9, 9, .05), dark, 0); [box(((i - 6 + .5*(j % 2))*1.02, (j - 9)*.52, z + r.uniform(-.015, .015)), (.49, .24, .06), m, .02) for i in range(13) for j in range(18) if r.random() > .025]
    if kind == 'lockers':
        for i in range(8): x = (i - 4)*1.55 + .35; box((x, 0, z), (.74, 9, .10), m, .03); [box((x, y - .13*k, z + .11), (.42, .032, .02), IRON, .005) for y in (2.0,) for k in range(5)]; box((x + .56, -.4, z + .14), (.05, .22, .04), STEEL, .015); box((x, 2.75, z + .11), (.22, .10, .012), BRASS, .005)
    if kind == 'sheet': a = np.linspace(-9, 9, 900); v = np.stack([np.stack([a, 0*a + y, z + .09*np.sin(a*9)], -1) for y in (-9, 9)]).reshape(-1, 3); mesh('sheet', v, grid(2, 900, False), m); [box((0, y, z + .13), (9, .10, .03), dark, .02) for y in (1.7, -1.9)]; rivets([(x, y, z + .17) for x in np.arange(-6, 6, .7) for y in (1.7, -1.9)], (0, 0, 1), IRON, .05)
    if kind == 'hazard':
        box((0, 0, z), (9, 9, .05), m, 0); [slab([(x, .55), (x + .62, .55), (x - .28, 1.75), (x - .90, 1.75)], .01, None or YELLOW, 0) for x in ()]
        with at(move(0, 0, z + .055)): box((0, 1.15, 0), (9, .62, .004), dark, 0); [slab([(x, .55), (x + .62, .55), (x + 1.42, 1.75), (x + .80, 1.75)], .012, paintwork('yellow', (.58, .30, .025), chips), 0) for x in np.arange(-7, 7, 1.24)]
        rivets([(x, y, z + .06) for x in np.arange(-6, 6, 1.1) for y in (2.15, .15)], (0, 0, 1), IRON, .06)
    if kind == 'pipes': box((0, 0, z), (9, 9, .05), m, 0); [lathe((x, -9, z + .32), (0, 1, 0), [(0, w), (18, w)], (PLATE, dark, m)[k % 3], 24, 0) for k, (x, w) in enumerate(((-2.6, .20), (-2.05, .13), (1.9, .28), (2.5, .12), (-3.3, .3), (3.2, .22)))]; [lathe((x, y, z + .32), (0, 1, 0), [(0, w), (.18, w)], IRON, 24, .02) for x, w, y in ((-2.6, .27, 1.1), (1.9, .36, .2), (-2.05, .19, -.8), (2.5, .18, 1.6), (3.2, .29, -.9))]
    if kind == 'tally':  # somebody has counted the days on it
        box((0, 0, z), (9, 9, .05), m, 0); chalk = plain('chalk', (.42, .40, .34), .9)
        for i in range(9):
            for j in range(11):
                if r.random() < .18: continue
                x, y = (i - 4.5)*1.0 + r.uniform(-.1, .1), (j - 5)*.62 + r.uniform(-.08, .08); q = r.uniform(-.05, .05, (6, 2)); [rod((x + .13*k + q[k, 0], y - .17, z + .055), (x + .13*k + q[k, 1], y + .17, z + .055), .014, chalk, 4) for k in range(4)]; rod((x - .10, y - .12, z + .06), (x + .50, y + .14, z + .06), .014, chalk, 4)
YELLOW = None
def tag(P, side=1):  # everybody has a brass tag through one ear
    lobe = P.places[np.argmin(np.linalg.norm(P.places - np.array([side*.80, -.42, -.62]), axis=1) + 10*(np.abs(P.places[:, 0]) < .55))]
    with P.on('head'): c = lobe + [side*.02, -.06, .02]; a = np.linspace(0, 2*np.pi, 24); tube(np.stack([0*a + c[0], c[1] + .075*np.cos(a), c[2] + .075*np.sin(a)], -1), .014, BRASS, 8); box(c + [0, -.22, 0], (.085, .125, .014), BRASS, .015); [box(c + [-.045 + .03*k, -.22, .016], (.005, .05, .004), IRON, 0) for k in range(4)]
def buttons(P, y0=-2.35, n=4, gap=.55, mat=None, out=.30):
    with P.on('spine01'):
        for k in range(n): y = y0 - gap*k; h = P.tree.ray_cast(Vector((0, y, 4)), Vector((0, 0, -1)))[0]; lathe((0, y, h[2] + out), (0, .1, 1), [(-.02, .085), (.03, .085), (.045, .06), (.03, .05)], mat or BRASS, 20, .006)
def arms_down(P): P.reach('L', (3.0, -5.0, .8), (.6, -1, -.4), (0, -1, .2), (-1, 0, 0), .5); P.reach('R', (-3.0, -5.0, .8), (-.6, -1, -.4), (0, -1, .2), (1, 0, 0), .5)
def day(P, **k): sitting(P=P, **{**dict(strength=.80, key=(1, .87, .68), rimc=(1, .55, .28), back=(1, .6, .3), sparks=0, fire=.05), **k})

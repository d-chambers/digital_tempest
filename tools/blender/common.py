# Shared by every machine built in Blender. Shapes are given in the game's axes: x right, y up, z forward.
import os, bpy, bmesh, sys, math, argparse, contextlib, json
import numpy as np
from mathutils import Vector, Matrix
ap = argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('--width', type=int, default=960); ap.add_argument('--samples', type=int, default=64); ap.add_argument('--turn', type=float, default=7); ap.add_argument('--sprites', action='store_true'); ap.add_argument('--only', type=int, default=0); ap.add_argument('--part'); ap.add_argument('--fit', action='store_true'); ap.add_argument('--job'); ap.add_argument('--loop', action='store_true'); ap.add_argument('--store', action='store_true'); ap.add_argument('--close', type=float, default=1); ap.add_argument('--aim', type=float, nargs=2, default=[0, 0])
opt = ap.parse_args(sys.argv[sys.argv.index('--') + 1:]); rng = np.random.default_rng(7)
JOB = json.load(open(opt.job))  # what the game knows of this machine: sizes of its parts, poses, steps, and the pictures it wants
bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene
B = lambda p: np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1)
unit = lambda a: np.asarray(a, float)/np.linalg.norm(a)

def group(name, parent=None): ob = bpy.data.objects.new(name, None); scene.collection.objects.link(ob); ob.parent = parent; return ob
beast = group('beast')
class State: X = np.eye(4); parent = beast
def move(x=0, y=0, z=0): m = np.eye(4); m[:3, 3] = x, y, z; return m
def turn(axis, a): m = np.eye(4); m[:3, :3] = np.array(Matrix.Rotation(a, 3, axis)); return m
def grow(x=1, y=None, z=None): return np.diag([x, x if y is None else y, x if z is None else z, 1.])
@contextlib.contextmanager
def at(*ms, parent=None):  # everything made inside is moved by these, the first applied last
    old = State.X, State.parent
    for m in ms: State.X = State.X @ m
    if parent is not None: State.parent, State.X = parent, np.eye(4)
    yield
    State.X, State.parent = old

def mesh(name, verts, faces, mat, uv=None, smooth=True, bevel=0, solid=False):
    v = np.asarray(verts, float) @ State.X[:3, :3].T + State.X[:3, 3]; me = bpy.data.meshes.new(name); me.from_pydata(B(v).tolist(), [], [list(map(int, f)) for f in faces])
    if uv is not None: layer = me.uv_layers.new(name='uv'); loops = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', loops); layer.data.foreach_set('uv', np.asarray(uv, float)[loops].ravel())
    if solid or np.linalg.det(State.X[:3, :3]) < 0: bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    me.materials.append(mat); ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob); ob.parent = State.parent
    if bevel: b = ob.modifiers.new('bevel', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = .6; b.harden_normals = True
    return ob
def grid(n, m, closed): return [[i*m + j, i*m + (j + 1) % m, (i + 1)*m + (j + 1) % m, (i + 1)*m + j] for i in range(n - 1) for j in range(m if closed else m - 1)]

def box(c, half, mat, bevel=.05, taper=1.0, name='box'):  # taper: how wide the top is beside the bottom
    c, h = np.array(c, float), np.array(half, float); v = np.array([[x*(taper if y > 0 else 1), y, z*(taper if y > 0 else 1)] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)])*h + c
    return mesh(name, v, [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], mat, bevel=min(bevel, h.min()*.6), solid=True)
def frame_to(d):  # turns +y to d
    d = unit(d); s = np.array([1., 0, 0]) if abs(d[0]) < .9 else np.array([0, 0, 1.]); x = unit(np.cross(d, s)); m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2] = x, d, np.cross(x, d); return m
def lathe(c, axis, profile, mat, seg=36, bevel=.02, name='lathe'):  # profile: [(how far along, radius)]
    a = np.linspace(0, 2*np.pi, seg, endpoint=False); p = np.array(profile, float); n = len(p); v = np.stack([p[:, None, 1]*np.cos(a), np.repeat(p[:, :1], seg, 1), p[:, None, 1]*np.sin(a)], -1).reshape(-1, 3)
    with at(move(*c), frame_to(axis)): return mesh(name, v, grid(n, seg, True) + [list(range(seg))[::-1], list(range((n - 1)*seg, n*seg))], mat, bevel=bevel, solid=True)
rod = lambda a, b, r, mat, seg=16, **k: lathe(a, np.subtract(b, a), [(0, r), (float(np.linalg.norm(np.subtract(b, a))), r)], mat, seg, **k)
def slab(outline, depth, mat, bevel=.03, name='slab'):  # an outline in x and y, thickened from z=0 to depth
    p = np.array(outline, float); n = len(p); v = np.concatenate([np.c_[p, np.zeros(n)], np.c_[p, np.full(n, depth)]]); return mesh(name, v, [list(range(n))[::-1], list(range(n, 2*n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)], mat, bevel=bevel, solid=True)
def rim(outer, inner, depth, mat, bevel=.025, name='rim'):  # the same, with a hole; both outlines have as many points
    o, i_ = np.array(outer, float), np.array(inner, float); n = len(o); v = np.concatenate([np.c_[a, np.full(n, z)] for z in (0, depth) for a in (o, i_)]); f = []
    for k in range(n): q = (k + 1) % n; f += [[k, q, n + q, n + k], [2*n + k, 3*n + k, 3*n + q, 2*n + q], [k, 2*n + k, 2*n + q, q], [n + k, n + q, 3*n + q, 3*n + k]]
    return mesh(name, v, f, mat, bevel=bevel, solid=True)
def arch(w, h, n=10, sharp=1.25):  # a pointed arch: half as wide as w, its foot at y=0, its point at y=h
    r = w*sharp*1.0; top = math.sqrt(max(r*r - (r - w)**2, 1e-6)); a = np.linspace(0, math.acos((r - w)/r), n); right = np.stack([w - r + r*np.cos(a), h - top + r*np.sin(a)], -1); left = right[::-1][1:]*[-1, 1]; return np.concatenate([[[-w, 0], [w, 0]], right, left])
def tube(points, radii, mat, sides=14, name='tube'):
    p = np.asarray(points, float); r = np.broadcast_to(np.asarray(radii, float), len(p)); n = len(p); t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; ref = np.array([.31, .2, .93]) if abs(t[0] @ [.31, .2, .93]) < .9 else np.array([1., 0, 0]); a = np.cross(t, ref); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(t, a); v = np.linspace(0, 2*np.pi, sides, endpoint=False)
    return mesh(name, (p[:, None] + r[:, None, None]*(np.cos(v)[None, :, None]*a[:, None] + np.sin(v)[None, :, None]*b[:, None])).reshape(-1, 3), grid(n, sides, True) + [list(range(sides))[::-1], list(range((n - 1)*sides, n*sides))], mat, np.stack(np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, sides), indexing='ij'), -1).reshape(-1, 2), solid=True)
def curve(points, n=24):  # a smooth line through a few points
    p = np.array(points, float); t = np.linspace(0, len(p) - 1, n); d = np.gradient(p, axis=0); i = np.clip(t.astype(int), 0, len(p) - 2); s = (t - i)[:, None]; return (2*s**3 - 3*s**2 + 1)*p[i] + (s**3 - 2*s**2 + s)*d[i] + (-2*s**3 + 3*s**2)*p[i + 1] + (s**3 - s**2)*d[i + 1]
def ball(c, r, mat, squash=(1, 1, 1), seg=24, name='ball'):
    T, P = np.meshgrid(np.linspace(0, np.pi, seg//2 + 1), np.linspace(0, 2*np.pi, seg, endpoint=False), indexing='ij'); return mesh(name, np.stack([np.sin(T)*np.cos(P)*squash[0], np.cos(T)*squash[1], np.sin(T)*np.sin(P)*squash[2]], -1).reshape(-1, 3)*r + np.array(c, float), grid(seg//2 + 1, seg, True), mat, np.stack([T/np.pi, P/6.283], -1).reshape(-1, 2), solid=True)
def rivets(points, out, mat, r=.055):  # small domes, all one mesh
    seg = 8; T, P = np.meshgrid(np.linspace(0, np.pi/2, 4), np.linspace(0, 2*np.pi, seg, endpoint=False), indexing='ij'); dome = np.stack([np.sin(T)*np.cos(P), np.cos(T)*.7, np.sin(T)*np.sin(P)], -1).reshape(-1, 3)*r @ frame_to(out)[:3, :3].T; pts = np.array(points, float); g = grid(4, seg, True)
    return mesh('rivets', (pts[:, None] + dome[None]).reshape(-1, 3), [[i + k*4*seg for i in f] for k in range(len(pts)) for f in g], mat)
def line(a, b, gap): a, b = np.array(a, float), np.array(b, float); n = max(2, round(np.linalg.norm(b - a)/gap) + 1); return [a + (b - a)*k for k in np.linspace(0, 1, n)]
def fuse(name, make, mat, voxel=.035, smooth=6):  # melts everything make() builds into one carved piece
    was = set(scene.objects); make(); obs = [o for o in scene.objects if o not in was]; bm = bmesh.new()
    for o in obs: bm.from_mesh(o.data)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); [bpy.data.objects.remove(o) for o in obs]; me.materials.clear(); me.materials.append(mat); ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob); ob.parent = State.parent
    m = ob.modifiers.new('melt', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.use_smooth_shade = True; s = ob.modifiers.new('smooth', 'SMOOTH'); s.iterations = smooth; s.factor = .5; return ob
AXES = np.array([[1, 0, 0, 0], [0, 0, -1, 0], [0, 1, 0, 0], [0, 0, 0, 1.]])
def to_blender(m): return Matrix((AXES @ m @ AXES.T).tolist())  # a matrix in the game's axes
def copies(ob, places):  # more of the same mesh, each moved by a matrix
    out = []
    for m in places: o = ob.copy(); scene.collection.objects.link(o); o.parent = State.parent; o.matrix_local = to_blender(State.X @ m); out.append(o)
    bpy.data.objects.remove(ob); return out

# ---- Materials
def material(name): m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); return m, nt
class N:
    def __init__(s, nt): s.nt = nt
    def __call__(s, kind, _out=0, _set=None, **inputs):
        n = s.nt.nodes.new('ShaderNode' + kind)
        for k, v in (_set or {}).items(): setattr(n, k, v)
        for k, v in inputs.items():
            key = int(k[1:]) if k[0] == 'i' and k[1:].isdigit() else k.replace('_', ' ')
            if isinstance(v, bpy.types.NodeSocket): s.nt.links.new(v, n.inputs[key])
            else: n.inputs[key].default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 and n.inputs[key].type == 'RGBA' else v
        return n.outputs[_out]
    def mix(s, f, a, b):
        n = s.nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, bpy.types.NodeSocket): s.nt.links.new(v, n.inputs[i])
            else: n.inputs[i].default_value = (*v, 1) if isinstance(v, tuple) else v
        return n.outputs[2]
    def math(s, op, a, b=0.0): return s('Math', _set={'operation': op}, i0=a, i1=b)
    def times(s, *v):
        o = v[0]
        for k in v[1:]: o = s.math('MULTIPLY', o, k)
        return o
    def plus(s, *v):
        o = v[0]
        for k in v[1:]: o = s.math('ADD', o, k)
        return o
    def step(s, x, lo, hi): return s('MapRange', _set={'interpolation_type': 'SMOOTHSTEP'}, Value=x, From_Min=lo, From_Max=hi)
    def end(s, shader, team=None, height=None):  # height: how far the surface itself is pushed out
        o = s.nt.nodes.new('ShaderNodeOutputMaterial'); s.nt.links.new(shader, o.inputs['Surface'])
        if height is not None: s.nt.links.new(s('Displacement', Height=height, Midlevel=0.0, Scale=1.0), o.inputs['Displacement']); next(m for m in bpy.data.materials if m.node_tree == s.nt).displacement_method = 'BOTH'
        if team is not None: a = s.nt.nodes.new('ShaderNodeOutputAOV'); a.aov_name = 'team'; s.nt.links.new(team, a.inputs['Value'])

def metal(name, base, rough=.42, rust=.5, metallic=1.0, wear=1.0, team=False, soot=.5, bright=(.52, .50, .47)):
    """Old metal: bright where edges have rubbed, dark in the corners, with rust that starts at the seams and runs down."""
    m, nt = material(name); n = N(nt); co = n('TexCoord', 3); info = n('ObjectInfo', 5); co = n('VectorMath', _set={'operation': 'ADD'}, i0=co, i1=n('CombineXYZ', X=n.math('MULTIPLY', info, 37.0), Y=n.math('MULTIPLY', info, 91.0)))
    big = n('TexNoise', Vector=co, Scale=.55, Detail=5.0, Roughness=.65); fine = n('TexNoise', Vector=co, Scale=4.5, Detail=9.0, Roughness=.7); run = n('TexNoise', Vector=n('Mapping', Vector=co, Scale=(3.4, 3.4, .22)), Scale=1.6, Detail=6.0, Roughness=.6); grain = n('TexNoise', Vector=co, Scale=26.0, Detail=4.0)
    geo = nt.nodes.new('ShaderNodeNewGeometry'); bev = n('Bevel', _set={'samples': 6}, Radius=.07); flat = n('VectorMath', 1, _set={'operation': 'DOT_PRODUCT'}, i0=bev, i1=geo.outputs['Normal']); edge = n.step(n.plus(n.math('SUBTRACT', 1.0, flat), n.times(n.math('SUBTRACT', fine, .5), .10)), .012, .07)
    shut = n.math('SUBTRACT', 1.0, n('AmbientOcclusion', 1, _set={'samples': 6}, Distance=.9)); up = n('SeparateXYZ', 2, Vector=geo.outputs['Normal'])
    eaten = n.step(n.plus(n.times(big, .75), n.times(run, .55), n.times(fine, .35), n.times(shut, .55)), 1.12 - .50*rust, 1.27 - .50*rust); scab = n.times(eaten, n.step(fine, .40, .58))
    c = n.mix(n.times(n.step(run, .42, .70), .55), base, tuple(v*.42 for v in base)); c = n.mix(n.times(n.step(fine, .5, .72), .35), c, tuple(min(1, v*1.5) for v in base)); c = n.mix(n.times(edge, .85*wear), c, bright)
    red = n.mix(n.step(fine, .35, .65), (.075, .022, .010), (.34, .105, .022)); red = n.mix(n.times(n.step(grain, .5, .7), .55), red, (.50, .20, .045)); c = n.mix(n.times(eaten, .93), c, red); c = n.mix(n.times(n.step(shut, .25, .85), .75), c, (.012, .010, .009)); c = n.mix(n.times(n.step(up, .55, .95), n.step(big, .35, .6), soot), c, (.020, .018, .017))
    met = n.times(metallic, n.math('SUBTRACT', 1.0, n.times(eaten, .92))); met = n.math('MAXIMUM', met, n.times(edge, .8*wear, n.math('SUBTRACT', 1.0, eaten)))
    ro = n.plus(rough, .10, n.times(n.math('SUBTRACT', fine, .45), .55), n.times(n.math('SUBTRACT', grain, .5), .30), n.times(eaten, .42), n.times(n.math('SUBTRACT', run, .5), .25))
    bump = n('Bump', Strength=.55, Distance=.05, Height=n.plus(n.times(fine, .5), n.times(scab, .5), n.times(grain, .12), n.times(big, .8)))
    n.end(n('BsdfPrincipled', Base_Color=c, Metallic=met, Roughness=ro, Normal=bump), n.times(n.math('SUBTRACT', 1.0, eaten), n.math('SUBTRACT', 1.0, n.times(edge, .85))) if team else None); return m
def lit(name, colour, strength, panes=0):
    m, nt = material(name); n = N(nt); co = n('TexCoord', 3); a = n('TexNoise', Vector=co, Scale=1.3, Detail=3.0); c = n.mix(n.step(a, .35, .65), tuple(v*w for v, w in zip(colour, (.75, .45, .3))), colour)
    if panes: cell = n('TexVoronoi', 1, Vector=co, Scale=panes); s = n('SeparateColor', 0, Color=cell); c = n.mix(n.step(s, .70, .74), c, (.75, .06, .015)); c = n.mix(n.step(s, .90, .92), c, (.95, .80, .45))
    n.end(n('Emission', Color=c, Strength=strength)); return m
def plain(name, colour, rough=.8, **k): m, nt = material(name); n = N(nt); n.end(n('BsdfPrincipled', Base_Color=colour, Roughness=rough, **k)); return m

# ---- The picture for the menus
def lamp(kind, a, to, energy, colour, size=1.0, angle=.1):
    l = bpy.data.lights.new('lamp', kind); l.energy = energy; l.color = colour
    if kind == 'AREA': l.size = size
    ob = bpy.data.objects.new('lamp', l); scene.collection.objects.link(ob); a, b = Vector(B(np.array(a, float))), Vector(B(np.array(to, float))); ob.location = a; ob.rotation_euler = (b - a).to_track_quat('-Z', 'Y').to_euler(); return ob
def device():
    """Draws on an NVIDIA card if there is one, and says so; else, or with BLENDER_CPU set, on the processor."""
    if os.environ.get('BLENDER_CPU'): return False
    prefs = bpy.context.preferences.addons['cycles'].preferences
    try: prefs.compute_device_type = 'OPTIX'
    except TypeError: return False  # this Blender was built without it
    prefs.get_devices(); found = False
    for d in prefs.devices: d.use = d.type == 'OPTIX'; found |= d.use
    if found: scene.cycles.device = 'GPU'
    return found
def ground(k=1):
    m, nt = material('ground'); n = N(nt); co = n('TexCoord', 3); w = n('VectorMath', _set={'operation': 'ADD'}, i0=co, i1=n('VectorMath', _set={'operation': 'SCALE'}, i0=n('TexNoise', 1, Vector=co, Scale=.35, Detail=3.0), Scale=1.6)); e = n('TexVoronoi', _set={'feature': 'DISTANCE_TO_EDGE'}, Vector=w, Scale=.26); lvl = n('SeparateColor', 0, Color=n('TexVoronoi', 1, Vector=w, Scale=.26)); a = n('TexNoise', Vector=co, Scale=1.1, Detail=9.0, Roughness=.62); e2 = n('TexVoronoi', _set={'feature': 'DISTANCE_TO_EDGE'}, Vector=w, Scale=1.0)
    top = n.step(e, .012, .10); crack = n.math('SUBTRACT', 1, n.step(e2, 0, .03)); height = n.plus(n.times(top, n.plus(.85, n.times(lvl, .35))), n.times(a, .22), n.times(crack, -.10), -1.10); hot = n.math('SUBTRACT', 1, n.step(e, .0, .055)); patch = n.step(n('TexNoise', Vector=co, Scale=.12), .42, .62)
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(n('BsdfPrincipled', Base_Color=n.mix(a, (.030, .029, .031), (.115, .104, .10)), Roughness=n('MapRange', Value=a, To_Min=.35, To_Max=.8), Emission_Color=(1, .27, .035), Emission_Strength=n.times(n.math('POWER', hot, 2.0), patch, 13.0)), o.inputs['Surface']); nt.links.new(n('Displacement', Height=height, Midlevel=0.0, Scale=1.0), o.inputs['Displacement']); m.displacement_method = 'BOTH'
    G = 520; gx = np.linspace(-1, 1, G); X, Z = np.meshgrid(np.sign(gx)*(np.abs(gx)*18 + np.abs(gx)**4*62)*k, (17 - 100*np.linspace(0, 1, G)**1.7)*k, indexing='ij'); ob = mesh('ground', np.stack([X, np.zeros_like(X), Z], -1).reshape(-1, 3), [f[::-1] for f in grid(G, G, False)], m); ob.parent = None
def picture(height, far=1.0, aside=0):
    """Stands the machine on the burning plain and draws it. height: how tall it is; far: how much further back to stand for a long one."""
    k = height/7.2; beast.rotation_euler = (0, 0, opt.turn/48*2*math.pi); ground(max(1, k*.8)); e = k*k
    lamp('AREA', (-8*k, 11*k, 15*k), (0, height*.45, 0), 2900*e, (1, .82, .60), 3.5*k); lamp('AREA', (12*k, 10*k, -12*k), (0, height*.5, 0), 5200*e, (.50, .70, 1), 7*k); lamp('AREA', (-14*k, 6*k, 2*k), (0, height*.5, 0), 1100*e, (.62, .78, 1), 8*k); lamp('AREA', (13*k, 3*k, 9*k), (0, height*.4, 0), 520*e, (1, .42, .16), 6*k); lamp('AREA', (0, 5*k, -36*k), (0, 3, 0), 3600*e, (1, .36, .12), 26*k); lamp('AREA', (0, .4, 5*k), (0, height*.5, 0), 160*e, (1, .30, .06), 5*k)
    world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True; world.node_tree.nodes.clear(); n = N(world.node_tree); o = world.node_tree.nodes.new('ShaderNodeOutputWorld'); z = n('SeparateXYZ', 2, Vector=n('TexCoord', 0)); world.node_tree.links.new(n('Background', Color=n.mix(n.step(z, -.04, .20), (.085, .026, .009), (.004, .003, .004)), Strength=1.0), o.inputs['Surface'])
    air, nt = material('air'); n = N(nt); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(n('VolumeScatter', Color=(1, .74, .52), Density=.0008/k, Anisotropy=.35), o.inputs['Volume']); b = box((0, 11.5*k, -17*k), (60*k, 14.5*k, 43*k), air, 0); b.parent = None
    cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); scene.collection.objects.link(co); scene.camera = co; eye, aim = np.array([0, 2.2*k, 21.5*k*far/opt.close]), np.array([aside + opt.aim[0], height*(.47 + .10*(far - 1)) + opt.aim[1], 0.]); co.location = Vector(B(eye)); co.rotation_euler = (Vector(B(aim)) - Vector(B(eye))).to_track_quat('-Z', 'Y').to_euler(); cam.lens = 58; cam.dof.use_dof = True; cam.dof.focus_distance = float(np.linalg.norm(eye)) - 2.5*k; cam.dof.aperture_fstop = .35/k; cam.clip_end = 1000
    r = scene.render; r.engine = 'CYCLES'; r.resolution_x = opt.width; r.resolution_y = round(opt.width*608/1080); r.filepath = opt.out; r.image_settings.file_format = 'WEBP' if opt.out.endswith('.webp') else 'PNG'; r.image_settings.quality = 90; cy = scene.cycles; cy.samples = opt.samples; cy.use_denoising = True; cy.max_bounces = 6; cy.volume_bounces = 0; cy.sample_clamp_indirect = 4; device(); scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'; scene.view_settings.exposure = .55
    bpy.ops.render.render(write_still=True)
def show(parts, height, far=1.0, aside=0, gain=1.0):
    """Draws the finished machine: its sprites, or a picture, or stores it for the title. parts: { name: (what turns together, pose(name)) }."""
    if opt.store: bpy.ops.wm.save_as_mainfile(filepath=opt.out, compress=False); return
    if opt.sprites or opt.fit: import sprites; (sprites.fit(parts) if opt.fit else sprites.draw(parts, gain))
    else: picture(height, far, aside)

# The Caldian kit: materials, legs, guns, lamps, icons and gargoyles.
from common import *
STEEL = metal('steel', (.150, .156, .168), .34, .34); IRON = metal('iron', (.050, .052, .058), .42, .50); PLATE = metal('plate', (.27, .25, .215), .48, .62, metallic=.35); PAINT = metal('paint', (.40, .085, .018), .50, .50, metallic=.1, team=True) if not opt.sprites else metal('paint', (.62, .62, .62), .48, .42, metallic=.1, team=True)
BRASS = metal('brass', (.46, .27, .085), .30, .12, bright=(.90, .66, .28)); CARVED = metal('carved', (.085, .088, .088), .54, .46, wear=1.0, bright=(.40, .40, .38)); BORE = plain('bore', (.004, .004, .004), .7); GLASS = lit('glass', (1, .50, .10), 7.5, 2.1); FLAME = lit('flame', (1, .52, .12), 16); EMBER = lit('ember', (1, .20, .03), 12); LENS = lit('lens', (1, .62, .22), 9)

def tally(w, h, depth, mat):  # Caldian's sign: a furnace arch with the marks of a debt in it
    rim(arch(w, h), arch(w*.76, h - w*.30) + [0, h*.0], depth, mat, .02); box((0, -.02*h, depth/2), (w*1.28, h*.055, depth*.7), mat, .02)
    for k in range(4):
        with at(move((k - 1.5)*w*.34, h*.40, depth*.45), turn('Z', .05)): box((0, 0, 0), (w*.070, h*.27, depth*.42), mat, .015)
    with at(move(0, h*.38, depth*.75), turn('Z', .62)): box((0, 0, 0), (w*.80, h*.034, depth*.38), mat, .015)
def window(w, h, lights=1):  # lead and glass, in a stepped frame
    slab(arch(w, h), .05, GLASS, 0); rim(arch(w + .16, h + .20) - [0, .10], arch(w, h), .24, STEEL); rim(arch(w + .30, h + .38) - [0, .16], arch(w + .15, h + .19) - [0, .10], .14, IRON)
    for x in np.linspace(-w, w, lights + 2)[1:-1]: box((x, h*.44, .09), (.028, h*.44, .05), IRON, .01)
    for y in np.arange(.45, h*.80, .45): box((0, y, .08), (w, .022, .04), IRON, .008)
def cannon(c, r, long, bands=3, d=(0, 0, 1)):  # its breech at c
    L = long; prof = [(-r*2.2, r*.7), (-r*2.0, r*1.35), (-r*.4, r*1.5), (0, r*1.5), (.02, r*1.18), (L*.62, r*.92)]
    for k in range(bands): y = L*(.14 + .46*k/max(1, bands)); prof[-1:-1] = [(y, r*1.15), (y + .01, r*1.34), (y + r*.42, r*1.34), (y + r*.43, r*1.12)]
    prof += [(L*.84, r*.90), (L*.845, r*1.30), (L*.985, r*1.42), (L, r*1.34), (L, r*.80), (L - r*1.6, r*.74)]; lathe(c, d, prof, STEEL, 32, .02); lathe(np.array(c) + unit(d)*(L - r*1.55), d, [(0, r*.72), (.03, r*.72)], BORE, 24, 0)
def votive(c, s=.4): c = np.array(c, float); lathe(c, (0, 1, 0), [(-.1*s, .40*s), (.05*s, .42*s)], BRASS, 12); lathe(c, (0, 1, 0), [(.05*s, .22*s), (.7*s, .22*s)], FLAME, 10, 0); lathe(c, (0, 1, 0), [(.72*s, .44*s), (.80*s, .40*s), (1.05*s, .10*s), (1.25*s, .06*s)], IRON, 12); [rod(c + [.34*s*math.cos(a), 0, .34*s*math.sin(a)], c + [.34*s*math.cos(a), .75*s, .34*s*math.sin(a)], .035*s, IRON, 6) for a in np.arange(4)*1.571 + .785]
def chain(a, b, sag, r=.055):  # links along a hanging line, each a hair askew, because tube() fails on a link that lies exactly along an axis
    p = np.array(a, float) + (np.array(b, float) - a)*np.linspace(0, 1, 60)[:, None]; p[:, 1] -= sag*4*(lambda k: k*(1 - k))(np.linspace(0, 1, 60)); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; n = max(2, int(s[-1]/(r*3.3)))
    for k in range(n): q = np.array([np.interp((k + .5)/n*s[-1], s, p[:, i]) for i in range(3)]); t = unit([np.interp(min(s[-1], (k + .5)/n*s[-1] + .05), s, p[:, i]) - q[i] for i in range(3)]); f = frame_to(t); a_ = np.linspace(0, 2*np.pi, 13); x, z = (f[:3, 0], f[:3, 2]) if k % 2 else (f[:3, 2], f[:3, 0]); x = x + .01*z; tube(q + t*np.sin(a_)[:, None]*r*2.2 + x*np.cos(a_)[:, None]*r*1.2, r*.42, IRON, 6)
def pinnacle(c, w, h):  # a small spire with a knob at its point
    x, y, z = c; box((x, y + h*.14, z), (w, h*.14, w), STEEL, .04); box((x, y + h*.30, z), (w*1.25, h*.03, w*1.25), IRON, .02); lathe((x, y + h*.33, z), (0, 1, 0), [(0, w*1.15), (h*.62, .05*w + .02)], IRON, 4, .02); ball((x, y + h*.97, z), w*.22, BRASS, seg=12)
    for k in range(3):
        for a in np.arange(4)*math.pi/2: ball((x + math.cos(a)*w*(.95 - .27*k), y + h*(.42 + .16*k), z + math.sin(a)*w*(.95 - .27*k)), w*.17, IRON, seg=8)
def chimney(c, r, h): lathe(c, (0, 1, 0), [(0, r*1.15), (h*.3, r), (h*.31, r*1.16), (h*.36, r*1.16), (h*.37, r*.95), (h*.80, r*.88), (h*.81, r*1.15), (h*.97, r*1.32), (h, r*1.25), (h, r*.85), (h*.9, r*.8)], IRON, 28); lathe(np.array(c) + [0, h*.91, 0], (0, 1, 0), [(0, r*.79), (.02, r*.79)], EMBER, 20, 0)

def gargoyle():
    """A crouching iron thing with folded wings, leaning out with its mouth open. It faces +z, its claws over the edge at z = 1."""
    def shape():
        m = CARVED; tube(curve([(0, .55, -.45), (0, .95, -.05), (0, 1.35, .42), (0, 1.62, .92)]), curve([(.44, 0, 0), (.52, 0, 0), (.44, 0, 0), (.27, 0, 0)])[:, 0], m)
        ball((0, 1.70, 1.08), .33, m, (1, .92, 1.1)); tube([(0, 1.72, 1.15), (0, 1.70, 1.45), (0, 1.62, 1.72)], [.27, .21, .15], m); tube([(0, 1.42, 1.05), (0, 1.25, 1.35), (0, 1.17, 1.60)], [.20, .16, .11], m); ball((0, 1.86, 1.42), .10, m)
        for s in (1, -1):
            ball((s*.17, 1.88, 1.26), .12, m, (1.2, .7, 1)); tube(curve([(s*.18, 1.92, 1.02), (s*.36, 2.22, .85), (s*.42, 2.42, .52), (s*.30, 2.50, .26)]), np.linspace(.12, .035, 24), m); tube([(s*.27, 1.72, 1.0), (s*.52, 1.86, .82), (s*.66, 2.0, .70)], [.10, .08, .035], m)
            for k in range(4): z = 1.32 + .11*k; tube([(s*(.17 - .02*k), 1.56, z), (s*(.16 - .02*k), 1.40, z + .02)], [.045, .025], m, 8); tube([(s*(.13 - .015*k), 1.28, z - .03), (s*(.13 - .015*k), 1.44, z - .01)], [.040, .022], m, 8)
            ball((s*.46, .48, -.28), .46, m, (.8, 1, 1.15)); tube(curve([(s*.55, .52, -.25), (s*.72, .82, .32), (s*.60, .30, .30), (s*.58, .08, .55)]), np.linspace(.30, .13, 24), m); tube(curve([(s*.40, 1.28, .48), (s*.72, .98, .58), (s*.62, .52, .98), (s*.46, .10, 1.0)]), np.linspace(.24, .12, 24), m)
            for k in range(3): x = s*(.46 + .13*(k - 1)); tube(curve([(x, .12, 1.0), (x, .13, 1.18), (x, -.06, 1.27), (x, -.22, 1.22)]), np.linspace(.085, .030, 24), m, 8); x = s*(.58 + .13*(k - 1)); tube([(x, .09, .55), (x, .08, .78), (x, -.0, .90)], [.08, .06, .03], m, 8)
            # the wing: three long fingers with skin hung between them
            root, wrist = np.array([s*.30, 1.45, .10]), np.array([s*.95, 2.55, -.30]); tips = [np.array(t)*[s, 1, 1] for t in [(1.30, 2.95, -.62), (1.75, 1.75, -1.02), (1.42, .85, -1.10), (.72, .55, -.95)]]; tube(curve([root, (s*.75, 1.95, .02), wrist]), np.linspace(.17, .10, 24), m)
            for t in tips: tube(curve([wrist, (wrist + t)/2 + [s*.12, .10, 0], t]), np.linspace(.085, .035, 24), m, 8)
            for a_, b_ in zip(tips[1:], tips[2:] + [np.array([s*.25, .75, -.40])]): k = np.linspace(0, 1, 9); u_, w_ = np.meshgrid(k, k, indexing='ij'); edge = a_ + (b_ - a_)*w_[..., None]; edge = edge + (wrist - edge)*(.22*np.sin(w_*np.pi))[..., None]; v = wrist + (edge - wrist)*u_[..., None]; back = v + [0, .02, -.085]; mesh('skin', np.concatenate([v.reshape(-1, 3), back.reshape(-1, 3)]), (g := grid(9, 9, False)) + [[i + 81 for i in f[::-1]] for f in g] + [[i*9 + 8, (i + 1)*9 + 8, (i + 1)*9 + 89, i*9 + 89] for i in range(8)] + [[72 + i, 73 + i, 154 + i, 153 + i] for i in range(8)] + [[i*9, (i + 1)*9, (i + 1)*9 + 81, i*9 + 81] for i in range(8)], m, solid=True)
        for k in range(8): p = curve([(0, .85, -.62), (0, 1.42, -.22), (0, 1.80, .35), (0, 2.02, .88)], 8)[k]; tube([p, p + [0, .20, -.12]], [.085, .02], m, 8)
        tube(curve([(0, .40, -.70), (.35, .18, -1.05), (.85, .12, -.75), (.98, .14, -.20), (.88, .22, .20)]), np.linspace(.17, .05, 24), m); tube([(.88, .22, .20), (.86, .26, .34), (.84, .20, .46)], [.05, .11, .02], m, 8)
    ob = fuse('gargoyle', shape, CARVED, .034, 5); return ob
def gun_mouth(): lathe((0, 1.45, 1.05), (0, -.10, 1), [(0, .13), (.85, .115), (.86, .165), (1.10, .175), (1.10, .10), (.95, .09)], STEEL, 18, .01); lathe((0, 1.45 - .095, 1.05 + .95), (0, -.10, 1), [(0, .088), (.02, .088)], BORE, 14, 0); [ball((s*.155, 1.80, 1.375), .052, EMBER, seg=10) for s in (1, -1)]

# ---- The dead: pilots who never paid, kept on the hull with their numbers
BONE = metal('bone', (.44, .36, .23), .52, .30, metallic=0, wear=.35, bright=(.66, .58, .42), soot=.35)
def skull(mat):
    """A skull about 1 high, chin at y = 0, facing +z."""
    def shape():
        ball((0, .66, -.06), .40, mat, (.90, .92, 1.10)); ball((0, .60, .12), .33, mat, (.95, .85, .9)); tube(curve([(-.29, .58, .20), (-.14, .60, .36), (0, .565, .385), (.14, .60, .36), (.29, .58, .20)]), .062, mat); ball((0, .28, .22), .185, mat, (.98, .95, .95)); ball((0, .44, .34), .07, mat, (.8, 1.3, .8))
        for s in (1, -1): tube(curve([(s*.12, .33, .35), (s*.26, .37, .27), (s*.35, .43, .08), (s*.35, .46, -.12)]), curve([(.075, 0, 0), (.085, 0, 0), (.055, 0, 0), (.04, 0, 0)])[:, 0], mat); tube(curve([(s*.33, .44, -.10), (s*.30, .20, -.03), (s*.20, .035, .20), (0, .015, .33)]), curve([(.06, 0, 0), (.085, 0, 0), (.080, 0, 0), (.085, 0, 0)])[:, 0], mat)
    ob = fuse('skull', shape, mat, .022, 4); was = set(scene.objects)
    for s in (1, -1): ball((s*.152, .455, .385), .118, mat, (1.05, .95, 1.0)); ball((s*.47, .52, .12), .125, mat, (.8, 1.2, 1.4))
    for s in (1, -1): tube([(s*.012, .40, .46), (s*.045, .30, .46)], [.022, .050], mat)
    box((0, .115, .36), (.15, .020, .16), mat, 0); tools = [o for o in scene.objects if o not in was]; bm = bmesh.new(); [bm.from_mesh(o.data) for o in tools]; me = bpy.data.meshes.new('cut'); bm.to_mesh(me); bm.free(); [bpy.data.objects.remove(o) for o in tools]; cut = bpy.data.objects.new('cut', me); scene.collection.objects.link(cut); cut.parent = ob.parent
    m = ob.modifiers.new('melt2', 'REMESH'); ob.modifiers.remove(m); b = ob.modifiers.new('holes', 'BOOLEAN'); b.object = cut; b.solver = 'EXACT'; b.use_self = True; bpy.context.view_layer.update(); done = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(cut); ob.modifiers.clear()
    bm = bmesh.new(); bm.from_mesh(done); was = set(scene.objects)  # and its teeth
    for k in range(8): a = (k - 3.5)*.26; x, z = .165*math.sin(a), .245 + .150*math.cos(a); tube([(x, .185, z), (x, .125, z + .004)], [.021, .017], mat, 8); tube([(x*.95, .108, z - .008), (x*.95, .055, z - .016)], [.016, .020], mat, 8)
    for o in [o for o in scene.objects if o not in was]: bm.from_mesh(o.data); bpy.data.objects.remove(o)
    bm.to_mesh(done); bm.free(); done.materials.clear(); done.materials.append(mat); done.polygons.foreach_set('use_smooth', [True]*len(done.polygons)); ob.data = done; return ob
class Dead:  # one skull of each kind, carved when first wanted
    made = {}
def skulls(places, mat=None, tag=False, helmet=False, eyes=False):  # places: matrices; a skull is 1 high before they move it
    mat = mat or BONE
    if mat not in Dead.made:
        with at(): State.X = np.eye(4); ob = skull(mat)
        Dead.made[mat] = ob.data; bpy.data.objects.remove(ob)
    ob = bpy.data.objects.new('skull', Dead.made[mat]); scene.collection.objects.link(ob); copies(ob, places)
    for m in places:
        with at(m):
            if tag: box((0, .80, .345), (.13, .055, .012), BRASS, .01); [box((x, .80, .362), (.008, .032, .006), IRON, 0) for x in (-.06, -.02, .02, .06)]
            if helmet: lathe((0, .70, -.05), (0, 1, .10), [(-.03, .52), (0, .53), (.02, .44), (.16, .41), (.30, .30), (.38, .12), (.40, .03)], PAINT, 28, .01); box((0, 1.08, .02), (.035, .03, .34), STEEL, .01); lathe((0, .88, .30), (0, .05, 1), [(0, .12), (.10, .13), (.11, .15), (.16, .15), (.16, .11), (.13, .10)], BRASS, 18, .01); lathe((0, .885, .42), (0, .05, 1), [(0, .10), (.03, .07)], LENS, 14, 0)
            if eyes: [ball((s*.150, .455, .262), .052, EMBER, seg=10) for s in (1, -1)]
def put(x, y, z, size=1, yaw=0, tilt=0, roll=0): return np.linalg.multi_dot([move(x, y, z), turn('Y', yaw), turn('X', tilt), turn('Z', roll), grow(size)])
def spike(c, d, long, r=.09, mat=None): lathe(c, d, [(0, r*1.5), (.05*long, r*1.5), (.06*long, r), (long, .008)], mat or IRON, 8, .01)
def hung(a, drop, size=.5, **k):  # a skull on a chain
    chain(a, np.add(a, (0, -drop, 0)), 0, .05); skulls([put(a[0], a[1] - drop - size*1.05, a[2] + .02, size, rng.uniform(-.5, .5), .12, rng.uniform(-.15, .15))], tag=True, **k)

# ---- More things to build a machine from
def hull(side, w, mat, bevel=.08):
    """A body as wide as w to either side, given by its outline from the side: how far forward, how high."""
    with at(move(w), turn('Y', -math.pi/2)): return slab(side, 2*w, mat, bevel)
def coffin(w, h): return np.array([(-.52, 0), (.52, 0), (1, .70), (.62, 1), (-.62, 1), (-1, .70)])*[w, h]  # an outline, its foot at y=0
def grave(w, h, depth=.14, mat=None):  # a headstone of iron with the sign on it
    slab(arch(w, h), depth, mat or STEEL, .04); rim(arch(w*1.12, h*1.07) - [0, h*.03], arch(w*.90, h*.92), depth*1.35, IRON, .02)
    with at(move(0, h*.10, depth)): tally(w*.52, h*.58, depth*.45, BRASS)
def crown(c, r, n, long, d=(0, 0, 1), out=.35, thick=.07, mat=None):  # spikes set in a ring about d, leaning out
    f = frame_to(d)[:3, :3]
    for a in np.arange(n)*2*math.pi/n: e = f @ [math.cos(a), 0, math.sin(a)]; spike(np.array(c, float) + e*r, unit(np.array(unit(d)) + e*out), long, thick, mat)
def lens(c, r, long=.8, d=(0, 0, 1)):  # a heat projector: brass rings about a burning glass
    d = unit(d); lathe(c, d, [(-.3*r, r*.75), (0, r*.95), (long*.35, r*.80), (long*.36, r*1.05), (long*.50, r*1.05), (long*.51, r*.80), (long*.72, r*.80), (long*.74, r*1.12), (long, r*1.20), (long, r*.88), (long - .25*r, r*.84)], BRASS, 36, .015); lathe(np.array(c, float) + d*(long - .27*r), d, [(0, r*.84), (.09*r, r*.70), (.15*r, r*.35)], LENS, 28, .01)
def truss(a, b, w, d, mat, r=.05, bays=3):  # four rails with crossed bars between them, from a to b, square at both ends
    a, b = np.array(a, float), np.array(b, float); at_ = lambda k, i, j: a + (b - a)*k + [i*w, 0, j*d]
    for i in (1, -1):
        for j in (1, -1): rod(at_(0, i, j), at_(1, i, j), r, mat, 8)
    for q in range(bays + 1):
        for i in (1, -1): rod(at_(q/bays, i, 1), at_(q/bays, i, -1), r*.8, mat, 6); rod(at_(q/bays, 1, i), at_(q/bays, -1, i), r*.8, mat, 6)
    for q in range(bays):
        for i in (1, -1): rod(at_(q/bays, i, (-1)**q), at_((q + 1)/bays, i, -(-1)**q), r*.7, mat, 6); rod(at_(q/bays, (-1)**q, i), at_((q + 1)/bays, -(-1)**q, i), r*.7, mat, 6)

# ---- Legs, bent the way the game bends them
def legs(hips='skull', thigh='plate', knee='skull', shin='guard', foot='toes', spikes=3):
    """Builds the hips and two legs; returns what show() needs of them. What they may wear:
    hips 'skull', 'lamp', 'bones' or 'fauld'; thigh 'plate', 'arch' or 'truss'; knee 'skull', 'helmet', 'lamp', 'spur', 'grave', 'stud' or 'gun';
    shin 'guard', 'truss' or 'greave'; foot 'toes', 'claws' or 'block'; and a number of spikes down each shin."""
    l = JOB['gait']; T, F, PV = l['thick'], l['foot'], l['pelvis']; root = group('legs', beast); belt = group('hips', root); bones = []
    with at(parent=belt):
        with at(grow(PV)):
            box((0, .1, 0), (1.10, .55, .90), IRON, .12); box((0, .05, .98), (.80, .55, .22), STEEL, .10); box((0, .05, -1.0), (.7, .45, .3), IRON, .1); lathe((0, .62, 0), (0, 1, 0), [(0, 1.25), (.10, 1.36), (.28, 1.36), (.34, 1.20)], STEEL, 48)
            if hips == 'skull': skulls([put(0, -.42, 1.12, .92, 0, .05)], CARVED, eyes=True)
            if hips == 'lamp': chain((0, -.2, 1.22), (0, -.75, 1.22), 0, .07); votive((0, -1.85, 1.22), .85); skulls([put(0, -.05, 1.12, .80, 0, .05)], tag=True)
            if hips == 'bones':
                for x, d_ in ((-.62, .55), (-.02, .95), (.55, .35)): hung((x, -.25, 1.18), d_, .62)
            if hips == 'fauld':  # plates one over the other, like a skirt
                for k in range(3): box((0, .10 - .42*k, 1.24 - .06*k), (.92 - .17*k, .30, .09), (PAINT, STEEL, IRON)[k], .05, 1.12); rivets([(x*(.80 - .16*k), .02 - .42*k, 1.33 - .06*k) for x in (-1, -.35, .35, 1)], (0, 0, 1), BRASS, .055)
            if hips != 'fauld':
                for s in (1, -1): chain((s*.75, -.25, 1.05), (s*.25, -.42, 1.15), .32, .045); slab_ = [(-.26, 0), (.26, 0), (.26, -.75), (0, -1.05), (-.26, -.75)]
                for s in (1, -1):
                    with at(move(s*.72, -.32, 1.02), turn('X', .10)): slab(slab_, .07, PAINT, .02); rivets([(-.18, -.10, .07), (.18, -.10, .07), (0, -.82, .07)], (0, 0, 1), BRASS, .035)
    for i, s in enumerate((1, -1)):
        hip, bend, sole = group('thigh', root), group('shin', root), group('foot', root); bones.append((s, hip, bend, sole)); LT, LS = l['thigh'], l['shin']
        with at(parent=hip):  # hangs from its joint along -y
            for r_, w in ((.74, .56), (.52, .70)): lathe((-w*T, 0, 0), (1, 0, 0), [(0, r_*T*.96), (.06, r_*T), (2*w*T - .06, r_*T), (2*w*T, r_*T*.96)], IRON if w < .6 else STEEL, 40)
            if thigh == 'plate':
                box((0, -LT*.5, 0), (.44*T, LT*.44, .46*T), IRON, .10); box((s*.44*T, -LT*.46, .05*T), (.17*T, LT*.36, .66*T), PLATE, .10); box((0, -LT*.48, .52*T), (.40*T, LT*.33, .15*T), STEEL, .08); rivets([(s*.61*T, -LT*(.18 + .56*a), .05*T + z*T) for a in (0, .5, 1) for z in (-.52, .52)], (s, 0, 0), IRON, .06*T)
                with at(move(s*.61*T, -LT*.72, .05*T), turn('Y', s*math.pi/2)): tally(.24*T, .62*T, .06, BRASS)
            if thigh == 'arch':  # a pointed shield over the whole outer side, with a head on it
                box((0, -LT*.5, 0), (.46*T, LT*.44, .50*T), IRON, .10); box((0, -LT*.48, .54*T), (.42*T, LT*.33, .15*T), STEEL, .08); rivets([(x*T, -LT*(.22 + .26*k), .69*T) for x in (-.30, .30) for k in range(3)], (0, 0, 1), BRASS, .07*T)
                with at(move(s*.46*T, -LT*.12, 0), turn('Y', s*math.pi/2), turn('Z', math.pi)): slab(arch(.74*T, LT*.86), .16*T, PAINT, .05); rim(arch(.82*T, LT*.94) - [0, LT*.03], arch(.66*T, LT*.80), .27*T, STEEL, .04); rivets([(x*T, LT*(.05 + .17*k), .27*T) for x in (-.74, .74) for k in range(3)], (0, 0, 1), IRON, .07*T)
                skulls([put(s*.60*T, -LT*.58, 0, .74*T, s*math.pi/2, .05)], BONE, tag=True)
            if thigh == 'truss': box((0, -LT*.5, 0), (.20*T, LT*.46, .24*T), IRON, .05); truss((0, -.45*T, 0), (0, .35*T - LT, 0), .42*T, .46*T, STEEL, .105*T, max(2, round(LT/T/1.1)))
            for x in (-.26, .26): rod((x*T, -LT*.12, -.60*T), (x*T, -LT*.60, -.66*T), .115*T, STEEL, 16); rod((x*T, -LT*.55, -.66*T), (x*T, -LT*.95, -.50*T), .070*T, BRASS, 12)
        with at(parent=bend):
            lathe((-.70*T, 0, 0), (1, 0, 0), [(0, .50*T), (.07, .56*T), (1.40*T - .07, .56*T), (1.40*T, .50*T)], STEEL, 40); lathe((-.80*T, 0, 0), (1, 0, 0), [(0, .27*T), (1.60*T, .27*T)], BRASS, 24)
            with at(move(0, -.42*T, .42*T), turn('X', -.12)):
                if knee in ('skull', 'helmet', 'gun'): slab(arch(.50*T, 1.15*T), .22*T, STEEL, .05); rim(arch(.50*T, 1.15*T), arch(.40*T, 1.0*T) + [0, .04*T], .27*T, IRON, .02)
                if knee == 'skull': skulls([put(0, .10*T, .16*T, .74*T)], BONE, tag=True)
                if knee == 'helmet': skulls([put(0, .02*T, .14*T, .78*T)], BONE, helmet=True)
                if knee == 'lamp': lens((0, .42*T, .05*T), .46*T, .42*T)
                if knee == 'spur': slab(np.array([(-.42, -.1), (0, -.45), (.42, -.1), (.50, .62), (0, 1.75), (-.50, .62)])*T, .16*T, PAINT, .04); slab(np.array([(-.10, -.2), (.10, -.2), (.10, .7), (0, 1.5), (-.10, .7)])*T, .26*T, STEEL, .03)
                if knee == 'grave': grave(.56*T, 1.45*T, .20*T)
                if knee == 'stud': lathe((0, .42*T, 0), (0, 0, 1), [(0, .66*T), (.16*T, .66*T), (.26*T, .52*T), (.34*T, .30*T)], STEEL, 8, .04); spike((0, .42*T, .30*T), (0, .08, 1), .62*T, .15*T); crown((0, .42*T, .14*T), .50*T, 6, .26*T, out=.5, thick=.055*T)
                if knee == 'gun': cannon((0, .46*T, .24*T), .17*T, .62*T, 1)
            if shin == 'truss': box((0, -LS*.5, 0), (.20*T, LS*.46, .22*T), IRON, .05); truss((0, -.45*T, 0), (0, .25*F - LS, 0), .40*T, .42*T, STEEL, .105*T, max(2, round(LS/T/1.1)))
            else: box((0, -LS*.55, -.02*T), (.42*T, LS*.42, .40*T), IRON, .09)
            if shin == 'greave':  # broad plates that lap like slates
                for k in range(3):
                    with at(move(0, -LS*(.40 + .22*k), .36*T + .05*T*k), turn('X', -.16)): box((0, 0, 0), ((.62 + .06*k)*T, LS*.145, .17*T), (PAINT, STEEL, PAINT)[k], .06, .90); rivets([(x*T*(.50 + .05*k), -LS*.07, .17*T) for x in (-1, 0, 1)], (0, 0, 1), IRON, .06*T)
            if shin == 'guard':
                with at(move(0, -LS*.99, .34*T), turn('X', -.05)): slab(np.array([(-.56, 0), (.56, 0), (.62, .5), (.50, 1.25), (0, 1.62), (-.50, 1.25), (-.62, .5)])*[T, LS*.52], .24*T, PAINT, .07); slab(np.array([(-.12, .08), (.12, .08), (.12, 1.35), (0, 1.52), (-.12, 1.35)])*[T, LS*.52], .33*T, STEEL, .04); rivets([(x*T, y*LS*.52, .24*T) for x in (-.44, .44) for y in (.15, .55, .95)], (0, 0, 1), IRON, .055*T)
            if shin != 'truss':
                for q in (1, -1): box((q*.52*T, -LS*.58, -.05*T), (.10*T, LS*.34, .44*T), PLATE, .05)
            [spike((q*.62*T, -LS*(.38 + .2*j), .05*T), (q, .25, .1), .42*T, .075*T) for q in (s,) for j in range(spikes)]; rod((0, -LS*.15, -.50*T), (0, -LS*.86, -.52*T), .13*T, STEEL, 16)
        with at(parent=sole):
            lathe((-.52*F, 0, 0), (1, 0, 0), [(0, .36*F), (1.04*F, .36*F)], STEEL, 32)
            if foot == 'claws':  # long talons that grip
                box((0, -.34*F, .05*F), (.46*F, .26*F, .60*F), IRON, .06, .80)
                for a in (-.42, 0, .42, math.pi):
                    long = 1.0 if a < 3 else .62
                    with at(turn('Y', a)): tube(curve([(0, -.20*F, .35*F), (0, -.10*F, .85*F*long), (0, -.42*F, 1.35*F*long), (0, -.76*F, 1.62*F*long)]), np.linspace(.21, .05, 24)*F, STEEL, 10)
            else:
                box((0, -.40*F, .10*F), (.62*F, .24*F, .92*F), IRON, .08, .80); box((0, -.16*F, .42*F), (.42*F, .20*F, .38*F), PLATE, .07, .7)
                if foot == 'toes':
                    for q in (-1, 0, 1): box((q*.42*F, -.60*F, 1.12*F - abs(q)*.12*F), (.18*F, .18*F, .52*F), STEEL, .06, .78)
                else:  # one great shoe with studs on its cap
                    box((0, -.54*F, 1.05*F), (.72*F, .24*F, .50*F), STEEL, .10, .80); rivets([(x*F, -.40*F, 1.45*F) for x in (-.45, -.15, .15, .45)], (0, .3, 1), IRON, .09*F); [box((q*.66*F, -.50*F, .10*F), (.12*F, .26*F, .80*F), STEEL, .05, .85) for q in (1, -1)]
                box((0, -.58*F, -.95*F), (.34*F, .20*F, .34*F), STEEL, .06, .8)
    def place(name):
        p = JOB['poses'][name]['legs']; sway, hy = p['hip']; belt.location = Vector(B(np.array([sway, hy, 0.])))
        for i, (s, hip, knee, foot) in enumerate(bones):
            lean = lambda y: s*(l['spread'] + l['splay']*(1 - y/l['hip'])); (ky, kz), (ay, az) = p['knees'][2*i:2*i + 2], p['ankles'][2*i:2*i + 2]; top, k, a = np.array([lean(hy), hy, 0.]), np.array([lean(ky), ky, kz]), np.array([lean(ay), ay, az])
            for ob, f, t in ((hip, top, k), (knee, k, a)): up = unit(f - t); x = unit(np.cross(up, [0, 0, 1.])); m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, up, np.cross(x, up), f; ob.matrix_local = to_blender(m)
            foot.location = Vector(B(a)); foot.rotation_euler = (p['pitch'][i], 0, 0)
    place('stand'); return root, place
def turret(scale=1.0):
    """Where the upper part goes, its middle at the origin, and the guns in it, which kick back; and what show() needs of them."""
    l = JOB['gait']; top = group('turret', beast); top.location = (0, 0, l['hip'] + l['lift']); top.scale = (scale,)*3; guns = group('guns', top)
    def kick(name): guns.location = Vector(B(np.array([0, 0, -JOB['poses'][name]['recoil']/scale])))
    return top, guns, (top, kick)

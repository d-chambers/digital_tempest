# The Imperion kit: old white ceramic, black glass, cold light, death masks, cells, names, spires and vanes.
import common
from common import *

def flat_uv(n, co):  # the two coordinates that lie in the surface, whichever way it faces
    a = n('VectorMath', _set={'operation': 'ABSOLUTE'}, i0=n('TexCoord', 1)); x, y, z = (n('SeparateXYZ', i, Vector=co) for i in range(3)); ax, ay, az = (n('SeparateXYZ', i, Vector=a) for i in range(3))
    return n.mix(n.math('GREATER_THAN', az, .6), n.mix(n.math('GREATER_THAN', ax, ay), n('CombineXYZ', X=x, Y=z), n('CombineXYZ', X=y, Y=z)), n('CombineXYZ', X=x, Y=y))
def hexes(n, uv, size):  # 0 in the middle of a cell of a honeycomb, .5 at its wall
    p = n('VectorMath', _set={'operation': 'SCALE'}, i0=uv, Scale=1/size); s = (1, 1.7320508, 1); wrap = lambda v: n('VectorMath', _set={'operation': 'SUBTRACT'}, i0=n('VectorMath', _set={'operation': 'WRAP'}, i0=v, i1=s, i2=(0, 0, 0)), i1=(.5, .8660254, 0)); a, b = wrap(p), wrap(n('VectorMath', _set={'operation': 'SUBTRACT'}, i0=p, i1=(.5, .8660254, 0))); long = lambda v: n('VectorMath', 1, _set={'operation': 'LENGTH'}, i0=v)
    v = n('VectorMath', _set={'operation': 'ABSOLUTE'}, i0=n.mix(n.math('LESS_THAN', long(a), long(b)), b, a)); return n.math('MAXIMUM', n('SeparateXYZ', 0, Vector=v), n('VectorMath', 1, _set={'operation': 'DOT_PRODUCT'}, i0=v, i1=(.5, .8660254, 0)))
def ceramic(name, base, team=False, age=1.0, stain=(.105, .098, .085), glaze=.24, lit=1.0):
    """White ware gone old: crazed glaze, long cracks with a cold light behind some and gold in others, and flakes gone over dark honeycomb."""
    m, nt = material(name); n = N(nt); own = n('TexCoord', 3); info = n('ObjectInfo', 5); co = n('VectorMath', _set={'operation': 'ADD'}, i0=own, i1=n('CombineXYZ', X=n.math('MULTIPLY', info, 31.0), Y=n.math('MULTIPLY', info, 73.0)))
    big = n('TexNoise', Vector=co, Scale=.6, Detail=4.0, Roughness=.6); fine = n('TexNoise', Vector=co, Scale=5.0, Detail=8.0, Roughness=.65); run = n('TexNoise', Vector=n('Mapping', Vector=co, Scale=(4.0, 4.0, .20)), Scale=1.5, Detail=5.0, Roughness=.6); bend = n('VectorMath', _set={'operation': 'ADD'}, i0=co, i1=n('VectorMath', _set={'operation': 'SCALE'}, i0=n('TexNoise', 1, Vector=co, Scale=1.4, Detail=3.0), Scale=.75))
    geo = nt.nodes.new('ShaderNodeNewGeometry'); up = n('SeparateXYZ', 2, Vector=geo.outputs['Normal']); edge = n.step(n.math('SUBTRACT', 1.0, n('VectorMath', 1, _set={'operation': 'DOT_PRODUCT'}, i0=n('Bevel', _set={'samples': 6}, Radius=.05), i1=geo.outputs['Normal'])), .010, .07); shut = n.math('SUBTRACT', 1.0, n('AmbientOcclusion', 1, _set={'samples': 6}, Distance=.8))
    line = lambda where, scale, lo, hi: n.math('SUBTRACT', 1.0, n.step(n('TexVoronoi', _set={'feature': 'DISTANCE_TO_EDGE'}, Vector=where, Scale=scale), lo, hi)); worn = n.step(big, .50 - .10*age, .66 - .10*age)
    craze = n.times(n.plus(n.times(line(co, 5.5, .010, .035), .8), n.times(line(co, 13.0, .02, .06), .5)), n.step(fine, .38, .60)); crack = n.times(line(bend, .50, .0016, .0070), worn); mend = n.times(line(n('VectorMath', _set={'operation': 'ADD'}, i0=bend, i1=(7.3, 2.1, 4.7)), .36, .002, .008), n.math('SUBTRACT', 1.0, worn))
    chip = n('TexNoise', Vector=co, Scale=1.05, Detail=6.0, Roughness=.55); chip = n.plus(chip, n.times(edge, .055), n.times(crack, .03)); gone = n.times(n.step(chip, .685 - .035*age, .690 - .035*age), n.step(big, .36, .42)); rind = n.times(n.step(chip, .660 - .035*age, .672 - .035*age), n.step(big, .36, .42))
    comb = n.step(hexes(n, flat_uv(n, own), .17), .37, .45)
    c = n.mix(n.times(n.step(run, .46, .72), n.math('SUBTRACT', 1.0, n.times(n.step(up, .3, .8), .6)), .60), base, tuple(v*.45 + s*.35 for v, s in zip(base, stain))); c = n.mix(n.times(n.step(big, .35, .75), .30), c, tuple(v*.72 for v in base)); c = n.mix(n.times(craze, .42), c, stain); c = n.mix(n.times(n.step(shut, .18, .80), .80), c, (.030, .030, .032)); c = n.mix(n.times(edge, .35), c, tuple(min(1, v*1.35) for v in base))
    c = n.mix(n.times(rind, .85), c, (.20, .165, .125)); c = n.mix(gone, c, n.mix(comb, (.008, .010, .014), (.075, .085, .095))); c = n.mix(n.times(mend, .95), c, (.62, .40, .13)); c = n.mix(n.times(crack, .96), c, (.006, .008, .010)); shine = n.times(crack, n.step(n('TexNoise', Vector=co, Scale=.9), .50, .60), lit)
    bump = n('Bump', Strength=.6, Distance=.05, Height=n.plus(n.times(gone, -.9), n.times(gone, comb, .55), n.times(crack, -.6), n.times(craze, -.05), n.times(fine, .10), n.times(big, .5)))
    hard = n.math('SUBTRACT', 1.0, n.math('MAXIMUM', gone, rind)); sh = n('BsdfPrincipled', Base_Color=c, Metallic=n.times(mend, .9), Roughness=n.plus(glaze, n.times(n.math('SUBTRACT', 1.0, hard), .5), n.times(fine, .16), n.times(n.step(run, .5, .7), .15)), Normal=bump, Emission_Color=(.30, .85, 1.0), Emission_Strength=n.times(shine, 2.6))
    n.end(sh, n.times(hard, n.math('SUBTRACT', 1.0, n.math('MAXIMUM', crack, mend))) if team else None); return m
def black(name):  # black glass, with dust on what faces up
    m, nt = material(name); n = N(nt); co = n('TexCoord', 3); up = n('SeparateXYZ', 2, Vector=nt.nodes.new('ShaderNodeNewGeometry').outputs['Normal']); a = n('TexNoise', Vector=co, Scale=2.2, Detail=7.0); n.end(n('BsdfPrincipled', Base_Color=n.mix(n.times(n.step(up, .4, .9), n.step(a, .45, .70), .5), (.004, .006, .009), (.045, .050, .055)), Roughness=n.plus(.05, n.times(n.step(a, .42, .72), .22)), Coat_Weight=.6, Coat_Roughness=.04)); return m
def glow(name, strength, colour=(.36, .90, 1.0)): m, nt = material(name); n = N(nt); n.end(n('Emission', Color=colour, Strength=strength)); return m
def comb(name, strength):  # the light inside a head, behind the walls of its honeycomb
    m, nt = material(name); n = N(nt); co = n('TexCoord', 3); a = n('TexNoise', Vector=co, Scale=2.3, Detail=4.0); n.end(n('Emission', Color=n.mix(n.step(a, .35, .65), (.05, .36, .55), (.34, .88, 1.0)), Strength=n.times(strength, n.plus(.06, n.math('SUBTRACT', 1.0, n.step(hexes(n, flat_uv(n, co), .15), .33, .42)))))); return m

SUNLIT = .80 if opt.sprites else 1.0  # the battle's sun is stronger than the lamps of the pictures
WHITE_BASE = tuple(v*SUNLIT for v in (.385, .41, .425))
WHITE = ceramic('white', WHITE_BASE); PALE = ceramic('pale', tuple(v*SUNLIT for v in (.44, .455, .46)), age=.55); GREY = ceramic('grey', (.150, .162, .175), age=.8, stain=(.05, .05, .05), lit=1.2); STORM = ceramic('storm', tuple(v*SUNLIT**2 for v in (.045, .052, .064)), age=.9, stain=(.09, .10, .11), glaze=.30, lit=1.8)
OWN = ceramic('own', (.035, .175, .235), team=True, age=.6, stain=(.02, .05, .06)) if not opt.sprites else ceramic('own', (.38, .38, .38), team=True, age=.6, stain=(.16, .16, .16), glaze=.36); FACE = ceramic('face', tuple(v*SUNLIT for v in (.49, .50, .495)), age=.75, stain=(.16, .13, .10), glaze=.30)
GRAPHITE = metal('graphite', (.050, .055, .062), .40, .06, bright=(.26, .28, .30), soot=.2); GOLD = metal('gold', (.52, .34, .115), .28, .05, bright=(.95, .74, .36), soot=.1); WIRE = plain('wire', (.02, .022, .026), .4, Metallic=.8)
BLACK = black('black'); LIGHT = glow('light', 5); DIM = glow('dim', 1.1, (.26, .74, .95)); INNER = comb('inner', 2.0); SCRIPT = plain('script', (.045, .050, .056), .7); BORE = plain('bore', (.004, .005, .007), .6)

# ---- Shapes
def pill(w, h, n=9): a = np.linspace(0, math.pi, n); top = np.stack([w*np.cos(a), h - w + w*np.sin(a)], -1); return np.concatenate([top, -top + [0, h]])  # an upright capsule, its foot at y=0
def ring(r, n=48): a = np.linspace(0, 2*np.pi, n, endpoint=False); return np.stack([r*np.cos(a), r*np.sin(a)], -1)
def sides(points): p = [tuple(q) for q in points]; return np.array(p + [(-x, y) for x, y in reversed(p) if x > 0], float)  # the right half of an outline, mirrored to the left
def cloud(puffs, n=120):  # the outline round a few circles (x, z, r) that all hold or nearly touch the origin
    a = np.linspace(0, 2*np.pi, n, endpoint=False); d = np.stack([np.cos(a), np.sin(a)], -1); out = np.zeros(n)
    for x, z, r in puffs: along = d @ [x, z]; off = r*r - (x*x + z*z - along**2); out = np.maximum(out, np.where(off > 0, along + np.sqrt(np.maximum(off, 0)), 0))
    return d*out[:, None]
def plate(outline, y0, y1, mat, bevel=.04, inset=0.0, name='plate'):  # an outline in x and z, seen from above, thickened from y0 to y1; inset: how much smaller the top is
    p = np.array(outline, float); n = len(p); c = p.mean(0); q = c + (p - c)*(1 - inset); at_ = lambda a, y: np.stack([a[:, 0], np.full(n, y), a[:, 1]], -1); return mesh(name, np.concatenate([at_(p, y0), at_(q, y1)]), [list(range(n)), list(range(n, 2*n))[::-1]] + [[i, n + i, n + (i + 1) % n, (i + 1) % n] for i in range(n)], mat, bevel=bevel, solid=True, smooth=bevel > 0)
def skin(rows, mat, bevel=0.0, name='skin', closed=True):  # a surface through rows of points, with its ends shut
    r = np.asarray(rows, float); n, m = r.shape[:2]; return mesh(name, r.reshape(-1, 3), grid(n, m, closed) + ([list(range(m))[::-1], list(range((n - 1)*m, n*m))] if closed else []), mat, bevel=bevel, solid=True)
def blade(top, low, w, d, mat, bulge=.35, cut=.42, n=14, point=.06):
    """A hanging mast: eight-sided, w and d its half width and depth, widest a little below its top and narrowing to a point."""
    x, y0, z = top; u = np.linspace(0, 1, n); k = np.where(u < bulge, .80 + .20*np.sin(u/bulge*np.pi/2), point + (1 - point)*(1 - ((u - bulge)/(1 - bulge))**1.25)); sec = np.array([(1, cut), (cut, 1), (-cut, 1), (-1, cut), (-1, -cut), (-cut, -1), (cut, -1), (1, -cut)])
    return skin([[(x + a*w*q, y0 + (low - y0)*v, z + b*d*q) for a, b in sec] for v, q in zip(u, k)], mat, .03, 'mast')
def strip(points, half, mat, name='strip'):  # a thin square bar along a line
    return tube(points, half, mat, 6, name)

# ---- Their signs
def tilted(w, h, x=0.0, y=0.0, n=64):  # an ellipse that leans 9 degrees, as all of theirs do
    a = np.linspace(0, 2*np.pi, n, endpoint=False); p = np.stack([w*np.cos(a), h*np.sin(a)], -1); c, q = math.cos(.157), math.sin(.157); return p @ np.array([[c, q], [-q, c]]) + [x, y]
def mark(r=1.0, mat=None, depth=.03):  # their emblem, 2.8 r wide: isobars that close on a slim mast
    k = r/60; t = r*.066
    for w, h, x, y in ((84, 34, 0, 18), (62, 26, 5, 15), (40, 17, 10, 12)): rim(tilted(w*k + t, h*k + t, x*k, y*k), tilted(w*k - t, h*k - t, x*k, y*k), depth, mat or GOLD, 0)
    slab(np.array([(15, 15), (3, 15), (0, -56)])*k, depth*1.3, mat or GOLD, 0)
def halo(r, depth=.07):  # the isobars again, standing behind somebody's head, with a few small lamps between them
    for w, h, x, y, t, z in ((1.04, .97, 0, 0, .045, 0), (.86, .79, .045, -.035, .016, .3), (.71, .64, .085, -.065, .016, .6)):
        with at(move(0, 0, depth*z)): rim(tilted(r*(w + t), r*(h + t), r*x, r*y), tilted(r*(w - t), r*(h - t), r*x, r*y), depth, GOLD, .012 if t > .03 else 0)
    for x, y in tilted(r*.95, r*.88, r*.02, -r*.015, 24)[1:12:2]: ball((x, y, depth*.7), r*.034, LIGHT, seg=10)
NAMES = 'ANSEL ROWE|IDA CORVIN|T. MARSH|JOSEF ALDER|WREN HOLLIS|M. ODELL|PIA LUND|E. STRAND|OTTO VEIL|RUTH AMES|C. FENN|NILS ARDEN|HANA PRICE|S. QUILL|LEV TARN|AGNES DOLE|B. HARROW|MIRA KEEL|J. SOAMES|EDDA VOSS|P. LARKE|TOBIAS WYE|UNA CRAY|G. MERROW|ELI STOKE|R. PELL|VERA HOLM|D. ASHBY|KIT LOWE|NORA BLYTH|F. GARROW|SIMEON OAK'.split('|')
def names(columns, rows, w, h, mat=None, seed=3):  # rows of names in a field w by h, its middle at the origin, facing +z
    pick = np.random.default_rng(seed); t = bpy.data.curves.new('names', 'FONT'); step = h/rows; t.size = step*.86; t.resolution_u = 1; verts, faces = [], []; dg = bpy.context.evaluated_depsgraph_get()
    for c in range(columns):
        for r in range(rows):
            if pick.random() < .07: continue
            t.body = NAMES[pick.integers(len(NAMES))]; ob = bpy.data.objects.new('t', t); scene.collection.objects.link(ob); bpy.context.view_layer.update(); me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); v = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); long = v[:, 0].max() if len(v) else 1; k = min(1, w/columns*.90/max(long, 1e-3)); base = len(verts); verts += [(-w/2 + w/columns*(c + .05) + q[0]*k, h/2 - step*(r + .8) + q[1], .004) for q in v]; faces += [[base + i for i in p.vertices] for p in me.polygons]; ob.to_mesh_clear(); bpy.data.objects.remove(ob)
    return mesh('names', verts, faces, mat or SCRIPT, smooth=False)

# ---- Somebody, or part of them
def features(x, y):  # how far a face stands out, at x and y; it is 1 high and its chin at y = -.5
    bump = lambda cx, cy, sx, sy, h: h*np.exp(-((x - cx)/sx)**2 - ((y - cy)/sy)**2); two = lambda cx, cy, sx, sy, h: bump(cx, cy, sx, sy, h) + bump(-cx, cy, sx, sy, h)
    z = .30*np.sqrt(np.clip(1 - (x/.44)**2 - ((y - .02)/.62)**2, 0, 1)); z = z + two(.115, .125, .11, .040, .012) + bump(0, .10, .05, .04, .012) - two(.145, .045, .075, .044, .056) + two(.142, .030, .058, .034, .046); lid = .012 - .030*(1 - ((np.abs(x) - .142)/.066)**2); z = z - np.where(np.abs(np.abs(x) - .142) < .066, .020*np.exp(-((y - lid)/.0075)**2), 0)
    ridge = np.clip((.10 - y)/.215, 0, 1); tip = 1/(1 + np.exp((-.118 - y)/.009)); z = z + (.022 + .086*ridge**1.2)*np.exp(-(x/(.026 + .018*ridge))**2)*tip*(y < .14) + two(.043, -.097, .020, .020, .030)
    z = z + bump(0, -.197, .070, .017, .034) + bump(0, -.243, .056, .020, .036) - .034*np.exp(-(x/.092)**2 - ((y + .219 - 2.2*x*x)/.0065)**2) - bump(0, -.165, .012, .018, .010) - bump(0, -.285, .06, .020, .014) + bump(0, -.375, .070, .055, .030); return z + two(.20, -.035, .085, .075, .022) - two(.215, -.20, .06, .10, .018)
def mask(mat=None, broken=0, seed=1, fine=1.0):
    """A death mask about 1 high, facing +z, its eyes shut. broken: how many pieces of it are missing, with the light behind it coming out."""
    n, m = int(170*fine), int(190*fine); r = np.linspace(0, 1, n)[:, None]; a = np.linspace(0, 2*np.pi, m, endpoint=False)[None]; x = r*np.cos(a); y = r*np.sin(a); jaw = np.where(y < 0, 1 - .30*np.abs(y)**1.7, 1 - .06*y**2); X, Y = x*.37*jaw, y*.5; Z = features(X, Y) - .10*np.clip(r - .86, 0, 1)**1*6*r; pick = np.random.default_rng(seed)
    v = np.stack([X, Y, Z], -1).reshape(-1, 3); faces = np.array(grid(n, m, True)); mid = v[faces].mean(1); seeds = np.stack([pick.uniform(-.34, .34, 13), pick.uniform(-.5, .5, 13)], -1); cell = np.argmin(((mid[:, None, :2] - seeds)**2).sum(-1) + .004*np.sin(mid[:, None, 0]*41 + mid[:, None, 1]*37), 1); far = [np.argmin(((seeds - q)**2).sum(1)) for q in np.roll([(-.20, .30), (.24, -.12), (.22, .26), (-.22, -.24)], -seed, 0)[:broken]]; keep = ~np.isin(cell, far)
    ob = mesh('mask', v, faces[keep].tolist(), mat or FACE); s = ob.modifiers.new('thick', 'SOLIDIFY'); s.thickness = .035*np.linalg.det(State.X[:3, :3])**(1/3); s.offset = -1
    if broken: ball((0, 0, -.02), .30, INNER, (1.0, 1.35, .62), 24)
    return ob
def niche(w, h, who=1, lit=True):
    """A sealed niche in a wall that faces +z at z = 0: a frame, black glass, and somebody's face over a sliver of light. w is half its width, its foot is at y = 0. who: the seed of the face, or 0 for nobody."""
    rim(pill(w + .10*w + .05, h + .20*w + .10) - [0, .10*w + .05], pill(w, h), .10, GOLD, .015); rim(pill(w + .28*w + .09, h + .56*w + .18) - [0, .28*w + .09], pill(w + .10*w + .04, h + .20*w + .08) - [0, .10*w + .04], .055, GRAPHITE, .01); slab(pill(w*1.02, h*1.0), .012, BLACK, 0); size = w*2.45; low = h - w*2.75 if who else h - w
    if lit: box((0, (low + w*.5)/2, .022), (max(.018, w*.07), (low - w*.5)/2, .012), LIGHT, 0)
    if who:
        with at(move(0, h - w*1.45, .02), grow(size)): mask(PALE, who % 3 == 0, who, .45)
def coffin(w, h, broken=1, seed=1, face=1.0):  # a tall window with a mask at the top of it, larger than the window if face is over 1, and a sliver of light below
    slab(pill(w, h), .03, BLACK, 0); rim(pill(w + .07, h + .14) - [0, .07], pill(w - .01, h - .02) + [0, .01], .11, GOLD, .015); rim(pill(w + .16, h + .32) - [0, .16], pill(w + .06, h + .12) - [0, .06], .06, GRAPHITE, .012); size = w*2.1*face
    with at(move(0, h - w*1.15 - (size - w*2.1)*.12, .02 + .10*(face - 1)), grow(size)): mask(broken=broken, seed=seed)
    box((0, (h - w*2.2)*.5 + .03, .05), (w*.10, (h - w*2.5)*.5, .02), LIGHT, 0)
    for s in (1, -1): [box((s*w*.52, y, .045), (w*.20, .012, .012), GOLD, 0) for y in np.arange(.35, h - w*2.4, .22)]
def cells(columns, rows, w, h, live=.45, seed=5, deep=.04, wall=None):  # rows of tiny cells, some still lit, in a field w by h that faces +z
    pick = np.random.default_rng(seed); sx, sy = w/columns, h/rows; kinds = {}; box((0, 0, 0), (w/2 + .04, h/2 + .04, deep), wall or GRAPHITE, .015)
    for i in range(columns):
        for j in range(rows): k = pick.random(); kinds.setdefault('light' if k < live*.35 else 'dim' if k < live else 'black', []).append((-w/2 + sx*(i + .5), -h/2 + sy*(j + .5)))
    cw = min(sx*.30, sy*.20); p = pill(cw, sy*.74, 5) - [0, sy*.37]
    for kind, places in kinds.items(): m = len(p); mesh('cells', [(x + a, y + b, deep + .006) for x, y in places for a, b in p], [[m*i + q for q in range(m)] for i in range(len(places))], dict(light=LIGHT, dim=DIM, black=BLACK)[kind], smooth=False)
def louvres(w, h, count, deep=.22, mat=None, tilt=.62):  # the slats of a weather station, on a wall that faces +z
    slab([(-w, 0), (w, 0), (w, h), (-w, h)], .02, BORE, 0)
    for i in range(count):
        with at(move(0, h*(i + .5)/count, deep*.45), turn('X', tilt)): box((0, 0, 0), (w, .022, h/count*.62), mat or PALE, .012)
    for s in (1, -1): box((s*(w + .04), h/2, deep*.5), (.05, h/2 + .05, deep*.6), GRAPHITE, .015)

OCTAGON = np.array([(1, .42), (.42, 1), (-.42, 1), (-1, .42), (-1, -.42), (-.42, -1), (.42, -1), (1, -.42)])
def lying(x, y, z, yaw=0): return at(move(x, y, z), turn('Y', yaw), turn('X', -math.pi/2))  # for what is made to face +z, laid on its back with its foot to the front
def nave(y, z0, z1, w, h, count, x=0.0):  # ribs over a trough of black glass with light in it, along z
    m, long = (z0 + z1)/2, (z1 - z0)/2; box((x, y + .05, m), (w*1.12, .07, long + .10), GRAPHITE, .03); box((x, y + .13, m), (w*.74, .05, long*.98), BLACK, .03); box((x, y + .19, m), (w*.10, .02, long*.84), LIGHT, 0); a = np.linspace(0, math.pi, 13)
    for z in np.linspace(z0 + .08, z1 - .08, count): tube(np.stack([x + w*np.cos(a), y + .08 + h*np.sin(a), np.full(13, z)], -1), w*.10, PALE, 8)
    rod((x, y + .10 + h, z0 - .05), (x, y + .10 + h, z1 + .05), w*.075, GOLD, 8)
def arcade(points, y, h, mat=None, skip=0):  # a row of small niches along a line seen from above; the wall is on its left
    p = np.array(points, float)
    for i, (a, b) in enumerate(zip(p[:-1], p[1:])):
        d = b - a; long = np.linalg.norm(d)
        if long < .12: continue
        with at(move((a[0] + b[0])/2, y, (a[1] + b[1])/2), turn('Y', math.atan2(-d[1], d[0]))): rim(pill(long*.42, h), pill(long*.29, h*.90) + [0, h*.05], .045, mat or GOLD, 0); slab(pill(long*.34, h), .012, (LIGHT, BLACK, DIM, BLACK, BLACK)[(i*7 + skip) % 5], 0)

def vault(neck, outline, y0, y1, every=8, rings=(7, 10, 12), r=.055):  # ribs that leave a mast upright and spread until they lie flat under a roof; both outlines have as many points
    n = len(outline); rows = [np.stack([p[:, 0], np.full(n, y0 + (y1 - y0)*math.sin(b)), p[:, 1]], -1) for b in np.linspace(0, np.pi/2, 15) for p in [neck*math.cos(b) + outline*(1 - math.cos(b))]]; skin(rows, GREY, name='vault')
    for i in range(0, n, every): tube(np.array([p[i] for p in rows]) + [0, -.03, 0], np.linspace(r, r*1.5, 15), PALE if i//every % 2 else GOLD, 8)
    for j in rings: p = rows[j]; tube(np.concatenate([p[::4], p[:1]]) + [0, -.03, 0], r*.6, PALE, 6)
def oval(w, d, n): a = np.linspace(0, 2*np.pi, n, endpoint=False); return np.stack([w*np.cos(a), d*np.sin(a)], -1)

# ---- Fittings
def head(c, s=1.0):  # a beam head along +z, as large as the ones the game knew
    with at(move(*c), grow(s)):
        lathe((0, 0, -.90), (0, 0, 1), [(0, .10), (.10, .25), (.55, .30), (1.10, .27), (1.45, .20), (1.50, .20)], PALE, 8, .025); [lathe((0, 0, z), (0, 0, 1), [(0, r), (.02, r + .035), (.07, r + .035), (.09, r)], GOLD, 24, .008) for z, r in ((-.38, .295), (.02, .285), (.42, .225))]
        for a in np.arange(4)*math.pi/2 + math.pi/4: box((.26*math.cos(a), .26*math.sin(a), .10), (.030, .030, .62), GRAPHITE, .01)
        lathe((0, 0, .60), (0, 0, 1), [(0, .17), (.05, .22), (.30, .185), (.36, .20), (.36, .13), (.24, .12)], BLACK, 28, .01); lathe((0, 0, .84), (0, 0, 1), [(0, .125), (.05, .09), (.07, .03)], LIGHT, 20, 0)
def spire(c, w, h, down=False, ringed=True):  # a needle with a ring round it, up or hanging
    d = (0, -1 if down else 1, 0); lathe(c, d, [(0, w*1.5), (h*.05, w*1.5), (h*.06, w), (h*.40, w*.62), (h*.41, w*.95), (h*.44, w*.95), (h*.45, w*.55), (h, .006)], PALE, 8, .012); ball(np.array(c) + np.array(d)*h*.425, w*1.05, GOLD, (1, .5, 1), 12)
    if ringed: y = c[1] + d[1]*h*.66; a = np.linspace(0, 2*np.pi, 33); tube(np.stack([c[0] + w*2.3*np.cos(a), np.full(33, y), c[2] + w*2.3*np.sin(a)], -1), w*.17, GOLD, 6)
def pipe(c, low, r, mat):  # an organ pipe that hangs from c and ends in a point at the height low
    long = c[1] - low; lathe(c, (0, -1, 0), [(0, r), (long*.60, r), (long*.605, r*1.25), (long*.605 + r*.8, r*1.25), (long*.61 + r*.8, r*.86), (long - r*4.5, r*.60), (long, .01)], mat, 12, .008); box((c[0], c[1] - long*.52, c[2]), (r*1.02, r*.55, r*.55), BORE, 0); lathe((c[0], c[1] - long*.60, c[2]), (0, -1, 0), [(0, r*1.30), (r*.5, r*1.30)], GOLD, 12, .006)
def wire(a, b, r=.016): rod(a, b, r, WIRE, 6, bevel=0)
def empty(c, w, h, drop):  # an empty frame hung on two wires, for somebody not here yet
    x, y, z = c
    with at(move(x, y - drop - h, z)): rim(pill(w, h), pill(w*.80, h - w*.40) + [0, w*.20], .07, GOLD, .012)
    for s in (1, -1): wire((x + s*w*.55, y, z + .035), (x + s*w*.55, y - drop - w*.18, z + .035))
def cups(c, r, arm):  # the cups that measure wind, long since still
    x, y, z = c; lathe(c, (0, 1, 0), [(0, r*.40), (r*.9, r*.40), (r*1.1, r*.15)], GRAPHITE, 12, .01)
    for k in range(3):
        a = k*2.0944 + .4; d = np.array([math.cos(a), 0, math.sin(a)]); side = np.array([-d[2], 0, d[0]]); p = np.array(c, float) + [0, r*.5, 0]; rod(p, p + d*arm, r*.10, GOLD, 6, bevel=0); t = np.linspace(0, np.pi/2, 7); out, back = [(r*math.sin(q), -r*math.cos(q)) for q in t][::-1], [(r*.90*math.sin(q), -r*.90*math.cos(q)) for q in t]; lathe(p + d*arm, side, [(z_, r_) for r_, z_ in out + back], PALE, 20, 0)

# ---- Vanes: each hangs from its hinge and leans back, or turns to brace
def vane(long, wide, seed=0, mat=None):
    """A long slat, thin from side to side, with its hinge at the origin: rows of cells down it and pipes at its back."""
    n = 10; u = np.linspace(0, 1, n); k = np.where(u < .12, .72 + .28*(u/.12), 1 - .72*((u - .12)/.88)**1.15)*wide; t = .070*(1 - .45*u)
    skin([[(t_*a, -long*v, q*b) for a, b in ((.35, 1), (-.35, 1), (-1, .55), (-1, -.55), (-.35, -1), (.35, -1), (1, -.55), (1, .55))] for v, q, t_ in zip(u, k, t)], mat or WHITE, .014, 'vane'); lathe((-.20, 0, 0), (1, 0, 0), [(0, .12), (.03, .17), (.37, .17), (.40, .12)], GOLD, 24, .01)
    for s in (1, -1):
        with at(move(s*.062, -long*.36, .02*wide), turn('Y', s*math.pi/2)): cells(2, max(4, round(long*3.0)), wide*.62, long*.46, .22, seed + 11*(s > 0), .012)
    for z, l, r in ((-.98, .74, .045), (-.76, .92, .035)): rod((0, -long*.05, z*wide), (0, -long*l, z*wide*(.62 if l > .8 else .55)), r, GRAPHITE, 8, bevel=0)
    with at(move(0, -long*.10, 0)): box((0, 0, 0), (.082, .055, wide*.92), OWN, .012)
def vanes(make=vane, **k):
    """All the vanes the game tells of, and what show() needs of them."""
    root = group('vanes', beast); hinges = []
    for i, v in enumerate(JOB['gait']['vanes']):
        h = group('hinge', root); hinges.append((h, v))
        with at(parent=h): make(v['len'], v['wide'], seed=i, **k)
    def pose(name):
        p = JOB['poses'][name]
        for h, v in hinges: h.matrix_local = to_blender(move(*v['at']) @ turn('Y', -v['turn']*p['swing']*1.15) @ turn('X', .16 + p['trail']*.62))
    pose('stand'); return root, pose

# ---- The picture for the menus: the same plain as the others, on a cold night, with the machine's own light under it
def vigil(height, far=1.0, aside=0, up=0.0, turned=0):  # up: how much higher the eye is than for the others; turned: how much further round the machine stands
    k = height/7.2; e = k*k; beast.rotation_euler = (0, 0, (opt.turn + turned)/48*2*math.pi); ground(max(1, k*.8)); mid = (0, height*.5, 0)
    for a, power, colour, size in (((-9, 12, 14), 3300, (.84, .94, 1), 3.0), ((12, 10, -12), 5200, (.34, .66, 1), 6), ((-14, 5, -3), 1500, (.42, .78, 1), 8), ((13, 4, 9), 420, (.62, .80, 1), 6), ((0, 4, -36), 3000, (.20, .58, .78), 26)): lamp('AREA', np.array(a)*k, mid, power*e, colour, size*k)
    lamp('AREA', (0, .75, .3*k), (0, 0, .3*k), 150*e, (.36, .85, 1), 2.4*k)
    world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True; world.node_tree.nodes.clear(); n = N(world.node_tree); o = world.node_tree.nodes.new('ShaderNodeOutputWorld'); z = n('SeparateXYZ', 2, Vector=n('TexCoord', 0)); world.node_tree.links.new(n('Background', Color=n.mix(n.step(z, -.12, .30), (.020, .062, .078), (.0012, .0025, .004)), Strength=1.0), o.inputs['Surface'])
    air, nt = material('air'); n = N(nt); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(n('VolumeScatter', Color=(.52, .84, 1), Density=.0002/k, Anisotropy=.35), o.inputs['Volume']); b = box((0, 11.5*k, -17*k), (60*k, 14.5*k, 43*k), air, 0); b.parent = None
    cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); scene.collection.objects.link(co); scene.camera = co; eye, aim = np.array([0, (2.2 + up)*k, 21.5*k*far/opt.close]), np.array([aside + opt.aim[0], height*(.47 + .10*(far - 1)) + opt.aim[1], 0.]); co.location = Vector(B(eye)); co.rotation_euler = (Vector(B(aim)) - Vector(B(eye))).to_track_quat('-Z', 'Y').to_euler(); cam.lens = 58; cam.dof.use_dof = True; cam.dof.focus_distance = float(np.linalg.norm(eye - aim)) - 1.0*k/opt.close; cam.dof.aperture_fstop = .55*opt.close/k; cam.clip_end = 1000
    r = scene.render; r.engine = 'CYCLES'; r.resolution_x = opt.width; r.resolution_y = round(opt.width*608/1080); r.filepath = opt.out; r.image_settings.file_format = 'WEBP' if opt.out.endswith('.webp') else 'PNG'; r.image_settings.quality = 90; cy = scene.cycles; cy.samples = opt.samples; cy.use_denoising = True; cy.max_bounces = 6; cy.volume_bounces = 0; cy.sample_clamp_indirect = 4; device(); scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'; scene.view_settings.exposure = .45
    bpy.ops.render.render(write_still=True)
def still(root): return root, lambda name: None  # a part that never moves
def finish(body, moving=None, height=8, far=1.0, aside=0, **view):
    common.picture = lambda *a: vigil(*a, **view)  # show() draws the picture; the lamps are ours
    show(dict(body=still(body), **({'vanes': moving} if moving else {})), height=height, far=far, aside=aside)

# The Hiveswarm kit: wet skins, eyes, teeth, ore, bile and slime, and for the beasts with legs also shells, thin skin
# with things under it, hairs, thorns, eggs, jaws and jointed limbs.
from common import *
def spline(keys, u):  # smooth curve through keys [(u, values...)]
    k = np.array(keys, float); t = k[:, 0]; out = []
    for c in range(1, k.shape[1]):
        y = k[:, c]; d = np.gradient(y, t); i = np.clip(np.searchsorted(t, u, 'right') - 1, 0, len(t) - 2); h = t[i + 1] - t[i]; s = (u - t[i]) / h
        out.append((2*s**3-3*s**2+1)*y[i] + (s**3-2*s**2+s)*h*d[i] + (-2*s**3+3*s**2)*y[i+1] + (s**3-s**2)*h*d[i+1])
    return np.stack(out, -1)

def skin(name, back, side, belly, stripe=0.0, scale=(34, 15), bumps=0.13, wet=0.09):
    """Slug hide: long wrinkled bumps, dark mottling over the back, pale and thin towards the foot."""
    m, nt = material(name); n = N(nt); uv = n('UVMap'); co = n('TexCoord', 3)
    sep = n('SeparateXYZ', 2, Vector=co)  # Blender z is up
    low = n('TexNoise', Vector=co, Scale=0.55, Detail=4.0, Roughness=.6); fine = n('TexNoise', Vector=co, Scale=5.0, Detail=6.0)
    wob = n('VectorMath', _set={'operation': 'ADD'}, i0=n('Mapping', Vector=uv, Scale=(scale[0], scale[1], 1)), i1=n('VectorMath', _set={'operation': 'SCALE'}, i0=n('TexNoise', 1, Vector=co, Scale=1.3), Scale=1.7))
    cell = n('TexVoronoi', _set={'feature': 'SMOOTH_F1'}, Vector=wob, Scale=1.0, Smoothness=.45); edge = n('TexVoronoi', _set={'feature': 'DISTANCE_TO_EDGE'}, Vector=wob, Scale=1.0)
    bump = n.math('MULTIPLY', n.step(edge, 0.0, 0.34), n.math('ADD', .55, low)); folds = n('TexWave', _set={'wave_type': 'BANDS', 'bands_direction': 'X'}, Vector=uv, Scale=7.0, Distortion=2.2, Detail=2.0, Detail_Scale=1.4)
    height = n.math('ADD', n.math('ADD', n.math('MULTIPLY', bump, bumps), n.math('MULTIPLY', folds, .10)), n.math('MULTIPLY', fine, .02))
    up = n.step(sep, .35, 2.7)
    c = n.mix(n.step(up, 0.0, .45), belly, side); c = n.mix(n.math('MULTIPLY', n.step(n.math('ADD', up, n.math('MULTIPLY', low, .9)), .75, 1.15), .96), c, back)
    c = n.mix(n.math('MULTIPLY', n.step(low, .56, .64), .75), c, tuple(v * .28 for v in back)); c = n.mix(n.math('MULTIPLY', n.math('SUBTRACT', 1, n.step(edge, 0, .16)), .72), c, tuple(v * .35 for v in back)); c = n.mix(n.math('MULTIPLY', n.step(cell, .42, .1), .28), c, tuple(min(1, v * 1.7 + .06) for v in side))
    team = None
    if stripe:  # great worn blotches in the owner's colour
        spot = n('TexVoronoi', Vector=n('VectorMath', _set={'operation': 'ADD'}, i0=n('Mapping', Vector=uv, Scale=(2.6, 3.4, 1)), i1=n('VectorMath', _set={'operation': 'SCALE'}, i0=n('TexNoise', 1, Vector=co, Scale=.8, Detail=3.0), Scale=.55)), Scale=1.0, Randomness=.8); ring = n.step(spot, .47, .40)
        c = n.mix(n.times(n.step(spot, .58, .50), .85), c, (.012, .009, .006)); team = n.times(ring, n('MapRange', Value=n.step(fine, .30, .50), To_Min=.35, To_Max=1.0), n('MapRange', Value=n.step(edge, 0.0, .12), To_Min=.3, To_Max=1.0), stripe); c = n.mix(team, c, (.62, .62, .62) if opt.sprites else (.74, .42, .015))
    b = n('BsdfPrincipled', Base_Color=c, Roughness=n('MapRange', Value=fine, To_Min=.24, To_Max=.44), Subsurface_Weight=.42, Subsurface_Radius=(.9, .32, .16), Subsurface_Scale=.5, Coat_Weight=1.0, Coat_Roughness=wet, Coat_IOR=1.36, Specular_IOR_Level=.5)
    n.end(b, team, height); return m
def simple(name, colour, rough=.3, **more):
    m, nt = material(name); n = N(nt); n.end(n('BsdfPrincipled', Base_Color=colour, Roughness=rough, **more)); return m
HIDE = skin('hide', (.055, .046, .018), (.20, .135, .045), (.56, .27, .16))
MANTLE = skin('mantle', (.075, .050, .030), (.13, .085, .04), (.40, .2, .12), stripe=.95, scale=(15, 17), bumps=.10)
FRILL = skin('frill', (.26, .070, .030), (.34, .105, .045), (.40, .15, .085), scale=(120, 5), bumps=.05)
STALK = skin('stalk', (.10, .07, .03), (.28, .19, .08), (.45, .26, .15), scale=(12, 5), bumps=.035)
EYE = simple('eye', (.004, .003, .004), .04, Coat_Weight=1.0, Coat_Roughness=.01)
TOOTH = simple('tooth', (.72, .60, .36), .28, Subsurface_Weight=.3, Subsurface_Radius=(.4, .3, .2), Subsurface_Scale=.2, Coat_Weight=.8)
def rust():
    m, nt = material('rust'); n = N(nt); co = n('TexCoord', 3); a = n('TexNoise', Vector=co, Scale=2.2, Detail=8.0, Roughness=.68)
    c = n.mix(n.step(a, .42, .62), (.045, .045, .05), (.30, .095, .028)); n.end(n('BsdfPrincipled', Base_Color=c, Metallic=n.math('SUBTRACT', 1, n.step(a, .42, .55)), Roughness=n('MapRange', Value=a, To_Min=.3, To_Max=.85)), height=n.math('MULTIPLY', a, .03)); return m
IRON = rust()
def ore(name='ore', cell=.9, glow=.9):
    m, nt = material(name); n = N(nt); co = n('TexCoord', 3); a = n('TexNoise', Vector=co, Scale=3.0, Detail=8.0); v = n('TexVoronoi', _set={'feature': 'DISTANCE_TO_EDGE'}, Vector=co, Scale=cell)
    crack = n.math('SUBTRACT', 1, n.step(v, 0, .06)); c = n.mix(a, (.055, .035, .032), (.21, .12, .10))
    n.end(n('BsdfPrincipled', Base_Color=c, Roughness=.38, Emission_Color=(1, .22, .03), Emission_Strength=n.math('MULTIPLY', crack, glow)), height=n.math('SUBTRACT', n.math('MULTIPLY', a, .12), n.math('MULTIPLY', crack, .06))); return m
ORE = ore()
def slime():
    m, nt = material('slime'); n = N(nt); n.end(n('BsdfPrincipled', Base_Color=(.86, .92, .60), Roughness=.03, Transmission_Weight=1.0, IOR=1.34)); return m
SLIME = slime()
def bile():
    m, nt = material('bile'); n = N(nt); co = n('TexCoord', 3); a = n('TexNoise', Vector=co, Scale=1.6, Detail=3.0); w = n('VectorMath', _set={'operation': 'ADD'}, i0=co, i1=n('VectorMath', _set={'operation': 'SCALE'}, i0=n('TexNoise', 1, Vector=co, Scale=1.6), Scale=.9))
    e = n('TexVoronoi', _set={'feature': 'DISTANCE_TO_EDGE'}, Vector=w, Scale=.95); vein = n.math('SUBTRACT', 1, n.step(e, .0, .055)); lump = n('TexVoronoi', Vector=co, Scale=1.7)
    c = n.mix(n.step(a, .35, .65), (.17, .19, .010), (.50, .38, .035)); c = n.mix(n.math('MULTIPLY', n.step(lump, .34, .18), .8), c, (.10, .07, .01)); c = n.mix(n.math('MULTIPLY', vein, .85), c, (.24, .03, .015))
    top = n.math('ADD', n('SeparateXYZ', 0, Vector=n('UVMap')), n.math('MULTIPLY', a, .22)); hide_ = n.math('SUBTRACT', 1, n.step(top, .34, .56)); c = n.mix(hide_, c, (.10, .065, .02))
    b = n('BsdfPrincipled', Base_Color=c, Roughness=.16, Subsurface_Weight=.9, Subsurface_Radius=(1.0, .8, .12), Subsurface_Scale=.9, Coat_Weight=1.0, Coat_Roughness=.03, Emission_Color=(.75, .72, .05), Emission_Strength=n.math('MULTIPLY', n.math('SUBTRACT', 1, n.math('MAXIMUM', vein, hide_)), .10))
    n.end(b, height=n.math('ADD', n.math('MULTIPLY', vein, .05), n.math('MULTIPLY', a, .10))); return m
BILE = bile()
def gullet():
    m, nt = material('gullet'); n = N(nt); uv = n('UVMap'); s = n('SeparateXYZ', 0, Vector=uv); w = n('TexWave', _set={'bands_direction': 'X'}, Vector=uv, Scale=6.0, Distortion=1.0)
    c = n.mix(n.step(s, .0, .55), (.55, .10, .07), (.05, .004, .004)); n.end(n('BsdfPrincipled', Base_Color=c, Roughness=.16, Subsurface_Weight=.4, Subsurface_Radius=(.8, .2, .1), Subsurface_Scale=.3, Coat_Weight=1.0, Coat_Roughness=.04), height=n.math('MULTIPLY', w, .07)); return m
GULLET = gullet()


# ---- More materials. Their marks lie where a point was at rest, so that nothing swims over a beast that moves.
PAINTED = (.62, .62, .62) if opt.sprites else (.74, .42, .015)  # the owner's colour, which the game puts in itself
def rest(n): return n('Attribute', 1, _set={'attribute_name': 'rest'})
def stir(n, co, scale, by, detail=2.0): return n('VectorMath', _set={'operation': 'ADD'}, i0=co, i1=n('VectorMath', _set={'operation': 'SCALE'}, i0=n('TexNoise', 1, Vector=co, Scale=scale, Detail=detail), Scale=by))
def cracks(n, co, scale, wide): return n.math('SUBTRACT', 1, n.step(n('TexVoronoi', _set={'feature': 'DISTANCE_TO_EDGE'}, Vector=co, Scale=scale), 0, wide))
def worn(n, co, fine, scale, much, seed=0.0):  # a few great marks in the owner's colour, rubbed thin
    spot = n('TexVoronoi', Vector=n('VectorMath', _set={'operation': 'ADD'}, i0=stir(n, co, .8, .8), i1=(seed, seed*1.7, 0)), Scale=scale, Randomness=.85); return n.times(n.step(spot, much, much - .07), n('MapRange', Value=n.step(fine, .36, .54), To_Min=.22, To_Max=1.0)), n.step(spot, much + .10, much + .02)
def shell(name, dark, mid, pale, paint=0.0, marks=.40, much=.46, seed=0.0, rough=.16, metallic=0.0, ridges=.35, relief=1.0, rings=0.0, edge=.8):
    """A hard wet shell: pitted, lined where it grew, and thin and pale towards its rear edge (u = 1). rings: how many pale bands a limb has."""
    m, nt = material(name); n = N(nt); co = rest(n); uv = n('UVMap'); along = n('SeparateXYZ', 0, Vector=uv); low = n('TexNoise', Vector=co, Scale=.6, Detail=4.0, Roughness=.6); fine = n('TexNoise', Vector=co, Scale=5.5, Detail=7.0, Roughness=.62)
    pits = n.step(n('TexVoronoi', Vector=co, Scale=4.6), .25, .08); lines = n('TexWave', _set={'wave_type': 'BANDS', 'bands_direction': 'X'}, Vector=uv, Scale=3.2, Distortion=5.0, Detail=3.0, Detail_Scale=1.6)
    c = n.mix(n.step(low, .36, .62), dark, mid); c = n.mix(n.times(n.step(n('TexNoise', Vector=stir(n, co, .7, 1.1), Scale=.9, Detail=3.0), .54, .66), .75), c, pale); c = n.mix(n.times(n.step(along, .80, 1.0), edge), c, tuple(min(1, v*1.5) for v in pale)); team = None
    if rings: c = n.mix(n.times(n.step(n.plus(n.math('SINE', n.times(along, 6.283*rings)), n.times(n.math('SUBTRACT', fine, .5), 1.6)), .50, .85), .80), c, pale)
    c = n.mix(n.times(n.step(fine, .50, .66), .55), c, tuple(v*.7 for v in dark))
    if paint: on, dirt = worn(n, co, fine, marks, much, seed); c = n.mix(n.times(dirt, .8), c, tuple(v*.3 for v in dark)); team = n.times(on, paint, n.math('SUBTRACT', 1, n.times(pits, .4))); c = n.mix(team, c, PAINTED)
    c = n.mix(n.times(pits, .50), c, tuple(v*.25 for v in dark))
    b = n('BsdfPrincipled', Base_Color=c, Metallic=metallic, Roughness=n('MapRange', Value=fine, From_Min=.3, From_Max=.7, To_Min=rough, To_Max=rough + .24), Subsurface_Weight=.16*(1 - metallic), Subsurface_Radius=(.7, .22, .08), Subsurface_Scale=.35, Coat_Weight=1.0, Coat_Roughness=.05, Coat_IOR=1.45)
    n.end(b, team, n.plus(n.times(low, .12*relief), n.times(lines, .020*ridges*relief), n.times(pits, -.035*relief), n.times(fine, .035*relief))); return m
def flesh(name, pale, blush, deep, vein, paint=0.0, marks=.36, much=.44, seed=0.0, veins=.9, boils=.55, under=.7, folds=1.0, thin=.6, gut=None, relief=1.0):
    """Thin wet skin over something dark: veins, boils with a head on them, wrinkles, and lumps showing through from below. gut: a value painted on the mesh (see tint) that shows how dark it is there."""
    m, nt = material(name); n = N(nt); co = rest(n); w = stir(n, co, 1.1, .75); low = n('TexNoise', Vector=co, Scale=.55, Detail=4.0, Roughness=.6); fine = n('TexNoise', Vector=co, Scale=6.0, Detail=6.0)
    big = cracks(n, w, veins, .050); small = n.times(cracks(n, w, veins*2.7, .085), n.step(low, .40, .60)); lump = n.step(n('TexNoise', Vector=stir(n, co, .9, .9), Scale=.95, Detail=2.0), .47, .66)
    crease_ = n.math('SUBTRACT', 1, n.step(n.math('ABSOLUTE', n.math('SUBTRACT', n('TexNoise', Vector=stir(n, co, 1.6, .5), Scale=1.7, Detail=3.0), .5)), 0, .05))
    c = n.mix(n.step(low, .38, .62), pale, blush); c = n.mix(n.times(lump, under), c, deep)
    if gut: c = n.mix(n.times(n('Attribute', 2, _set={'attribute_name': gut}), .9), c, deep)
    c = n.mix(n.times(crease_, .45*folds), c, deep); c = n.mix(n.times(small, .45), c, vein); c = n.mix(n.times(big, .75), c, vein); team = None
    if paint: on, dirt = worn(n, co, fine, marks, much, seed); c = n.mix(n.times(dirt, .55), c, tuple(v*.35 for v in deep)); team = n.times(on, paint, n.math('SUBTRACT', 1, n.times(big, .6))); c = n.mix(team, c, PAINTED)
    if boils: v = n('TexVoronoi', Vector=co, Scale=1.25); some = n.step(n('SeparateColor', 0, Color=n('TexVoronoi', 1, Vector=co, Scale=1.25)), 1.0 - boils, 1.02 - boils); rise = n.times(n.step(v, .30, .05), some); head = n.times(n.step(v, .115, .06), some); c = n.mix(n.times(rise, .75), c, tuple(vein)); c = n.mix(head, c, (.80, .66, .27))
    else: rise = head = 0.0
    b = n('BsdfPrincipled', Base_Color=c, Roughness=n('MapRange', Value=fine, From_Min=.3, From_Max=.7, To_Min=.16, To_Max=.40), Subsurface_Weight=thin, Subsurface_Radius=(1.0, .38, .20), Subsurface_Scale=.6, Coat_Weight=1.0, Coat_Roughness=.05, Coat_IOR=1.40)
    n.end(b, team, n.times(n.plus(n.times(low, .14), n.times(rise, .11), n.times(head, .05), n.times(big, .035), n.times(crease_, -.055*folds), n.times(lump, .05), n.times(fine, .014)), relief)); return m
def jelly(name, colour, edge, vein, clear=.72, veins=1.1, glow=0.0):
    """The skin of an egg or a full bag: what floats inside is seen, dimly, and it gleams."""
    m, nt = material(name); n = N(nt); co = rest(n); w = stir(n, co, 1.4, .5); line = cracks(n, w, veins, .045) if veins else 0.0; face = n('LayerWeight', 1, Blend=.5); film = n.step(n('TexNoise', Vector=co, Scale=1.5, Detail=4.0), .40, .75); fog = n.plus(1 - clear, n.times(n.math('POWER', face, 2.2), .85), n.times(film, .10), n.times(line, .45)); fog = n.math('MINIMUM', fog, 1.0)
    c = n.mix(n.step(face, .25, .85), colour, edge); c = n.mix(n.times(line, .85), c, vein); body_ = n('BsdfPrincipled', Base_Color=c, Roughness=.2, Subsurface_Weight=.7, Subsurface_Radius=(1.0, .6, .2), Subsurface_Scale=.5, Emission_Color=colour, Emission_Strength=glow)
    s = n('MixShader', Fac=fog, i1=n('BsdfTransparent', Color=tuple(.35 + .65*v/max(colour) for v in colour)), i2=body_); n.end(n('MixShader', Fac=n('Fresnel', IOR=1.42), i1=s, i2=n('BsdfAnisotropic', Roughness=.05)), height=n.plus(n.times(line, .03), n.times(film, .03))); return m
def horn(name, root, tip, rough=.14, relief=1.0):  # u runs from the root to the point, where light comes through
    m, nt = material(name); n = N(nt); co = rest(n); u = n('SeparateXYZ', 0, Vector=n('UVMap')); a = n('TexNoise', Vector=co, Scale=2.4, Detail=6.0); streak = n('TexWave', _set={'bands_direction': 'X'}, Vector=n('UVMap'), Scale=4.0, Distortion=7.0, Detail=3.0); f = n.step(n.plus(u, n.times(n.math('SUBTRACT', a, .5), .5)), .45, 1.0)
    c = n.mix(f, root, tip); c = n.mix(n.times(n.step(a, .55, .70), .5), c, tuple(v*.35 for v in root)); n.end(n('BsdfPrincipled', Base_Color=c, Roughness=rough, Subsurface_Weight=n.times(f, .7), Subsurface_Radius=(1.0, .35, .10), Subsurface_Scale=.4, Coat_Weight=1.0, Coat_Roughness=.04), height=n.plus(n.times(a, .05*relief), n.times(streak, .015*relief))); return m
def hair():
    m, nt = material('hair'); n = N(nt); u = n('SeparateXYZ', 0, Vector=n('UVMap')); n.end(n('BsdfPrincipled', Base_Color=n.mix(n.step(u, .25, 1.0), (.020, .010, .006), (.46, .27, .12)), Roughness=.3, Coat_Weight=.6)); return m
HOLLOW = simple('dark', (.006, .002, .002), .5); HAIR = hair(); HORN = horn('horn', (.022, .009, .006), (.42, .17, .05)); THORN = horn('thorn', (.014, .007, .005), (.34, .15, .05), relief=.12)
RAW = flesh('raw', (.52, .16, .11), (.36, .07, .05), (.10, .015, .012), (.20, .01, .02), boils=0, veins=1.6)
GRUB = simple('grub', (.085, .026, .014), .20, Subsurface_Weight=.2, Subsurface_Radius=(.8, .35, .15), Subsurface_Scale=.3, Coat_Weight=1.0, Coat_Roughness=.05); GRUBHEAD = simple('grubhead', (.035, .010, .005), .15, Coat_Weight=1.0)
YOLK = simple('yolk', (.8, .4, .06), .4, Emission_Color=(1, .42, .07), Emission_Strength=.55)
CAUL = jelly('caul', (.95, .56, .22), (.60, .27, .11), (.40, .04, .03), clear=.97, veins=.8)

# ---- Bodies, and what grows on them
def tint(ob, name, values): ob.data.attributes.new(name, 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(values, 'f').ravel())
class Trunk:
    """A body in rings along a line. line: [(u, x, y, z)] and size: [(u, half its width, half its height)], with u from 0 to 1; shape(u, angle) swells or pinches it. Angles run from its right side over the back."""
    def __init__(s, line, size, shape=None, n=280):
        s.u = np.linspace(0, 1, n); s.c = spline(line, s.u); s.size = np.maximum(spline(size, s.u), .012); s.shape = shape or (lambda u, a: np.ones(np.broadcast(u, a).shape)); t = np.gradient(s.c, axis=0); s.t = t/np.linalg.norm(t, axis=1)[:, None]
        r = np.array([1., 0, 0]) - s.t*s.t[:, :1]; s.r = r/np.linalg.norm(r, axis=1)[:, None]; s.up = np.cross(s.t, s.r)
    def _get(s, table, u): return np.stack([np.interp(u, s.u, table[:, i]) for i in range(table.shape[1])], -1)
    def at(s, u, a, out=0.0, k=1.0):  # points on the skin there, `out` beyond it or at k of its size, and which way is out
        u, a = np.broadcast_arrays(np.asarray(u, float), np.asarray(a, float)); c, r, up, z = (s._get(t, u) for t in (s.c, s.r, s.up, s.size)); f = (s.shape(u, a)*k)[..., None]; co, si = np.cos(a)[..., None], np.sin(a)[..., None]; w, h = z[..., :1], z[..., 1:]
        nn = r*co/w + up*si/h; nn /= np.linalg.norm(nn, axis=-1, keepdims=True); return c + (r*co*w + up*si*h)*f + nn*np.asarray(out, float)[..., None], nn
    def skin(s, name, mat, mould=None, m=240):
        v = np.linspace(0, 2*np.pi, m, endpoint=False); p, _ = s.at(s.u[:, None], v[None]); p = mould(p) if mould else p; n = len(s.u)
        return mesh(name, p.reshape(-1, 3), grid(n, m, True) + [list(range(m))[::-1], list(range((n - 1)*m, n*m))], mat, np.stack(np.meshgrid(s.u, v/(2*np.pi), indexing='ij'), -1).reshape(-1, 2))
    def plate(s, u0, u1, arc, mat, mid=math.pi/2, lift=.05, flare=.14, thick=.10, dome=.10, ragged=.05, name='plate', res=(34, 90)):  # a shell across it from u0 to its loose rear edge at u1
        q, b = np.linspace(0, 1, res[0])[:, None], np.linspace(-1, 1, res[1])[None]; seed = u0*97; tooth = 1 - .20*np.abs(b)**4 + ragged*(np.sin(b*9 + seed) + .6*np.sin(b*23 + seed*2)); u = np.clip(u0 + (u1 - u0)*q*tooth, 0, 1); a = mid - b*arc*(1 - .10*(1 - q)**2)
        p, _ = s.at(u, np.broadcast_to(a, u.shape), (lift + flare*q**2 + dome*np.sin(np.pi*q))*(1 - np.abs(b)**7) - .10*np.abs(b)**7); ob = mesh(name, p.reshape(-1, 3), grid(*res, False), mat, np.stack(np.broadcast_arrays(q, b*.5 + .5), -1).reshape(-1, 2)); so = ob.modifiers.new('thick', 'SOLIDIFY'); so.thickness = thick; so.offset = 0; return ob
    def scatter(s, count, u=(0, 1), a=(0, math.pi)): return s.at(rng.uniform(*u, count), rng.uniform(*a, count))
def spikes(points, ways, long, r, mat=HAIR, droop=.25, name='hair', sides=5, rings=6):  # many hairs or thorns, all one mesh
    p, w = np.asarray(points, float).reshape(-1, 3), np.asarray(ways, float).reshape(-1, 3); w = w/np.linalg.norm(w, axis=1)[:, None]; count = len(p); long, r = np.broadcast_to(long, count), np.broadcast_to(r, count); k = np.linspace(0, 1, rings); a = np.cross(w, [.31, .93, .2]); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(w, a); v = np.linspace(0, 2*np.pi, sides, endpoint=False)
    line_ = p[:, None] + w[:, None]*(long[:, None]*k)[..., None]; line_[..., 1] -= droop*long[:, None]*k**2; rad = r[:, None]*(1 - k)**.8 + .003; ring_ = np.cos(v)[None, :, None]*a[:, None] + np.sin(v)[None, :, None]*b[:, None]; g = grid(rings, sides, True)
    return mesh(name, (line_[:, :, None] + rad[..., None, None]*ring_[:, None]).reshape(-1, 3), [[i + h*rings*sides for i in f] for h in range(count) for f in g], mat, np.tile(np.stack(np.broadcast_arrays(k[:, None], v[None]/6.283), -1).reshape(-1, 2), (count, 1)))
def frame(c, y, z=(0, 1, 0)):  # where a thing stands: its foot at c, its y along the first way and its z near the second
    y = unit(y); x = np.cross(y, z); x = unit(x) if np.linalg.norm(x) > 1e-3 else unit(np.cross(y, [.3, .2, .9])); m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, y, np.cross(x, y), c; return m
def grub(c, r, look, mat=GRUB, name='grub'):  # a maggot curled up in a ball of radius r, seen from the side when looked at along `look`
    with at(frame(c, look), turn('Y', rng.uniform(0, 6.28))):
        a = np.linspace(-2.5, 1.9, 44); k = np.linspace(0, 1, 44); fat = r*.27*np.clip(np.sin(np.pi*np.clip(k*.86 + .10, 0, 1)), 0, 1)**.6*(1 + .10*np.sin(k*62)); tube(np.stack([np.cos(a)*r*.52, .10*r*np.sin(a*2), np.sin(a)*r*.52], -1), fat, mat, 14, name); ball((math.cos(1.95)*r*.52, 0, math.sin(1.95)*r*.52), r*.17, GRUBHEAD, seg=14, name=name)
        for i in (1.2, .8, .4): tube(np.array([[.40*math.cos(i), .05, .40*math.sin(i)], [.24*math.cos(i), .16, .24*math.sin(i)], [.10*math.cos(i), .10, .10*math.sin(i)]])*r, np.array([.045, .03, .012])*r, GRUBHEAD, 6, name)
def egg(c, out, r, socket=None, caul=None, squash=1.0):  # an egg with something in it, half sunk in a swollen socket
    c, out = np.array(c, float), unit(out); ball(c, r, caul or CAUL, (1, squash, 1), 40, 'egg'); ball(c - out*r*.45, r*.62, YOLK, (1.1, .5, 1.1) if abs(out[1]) > .7 else (1, 1, 1), 20, 'yolk'); grub(c + out*r*.34, r*1.02, out)
    if socket: k = np.linspace(0, 2*np.pi, 25); f = frame(c - out*r*.28, out); ring_ = np.stack([np.cos(k), 0*k, np.sin(k)], -1)*r*1.02 @ f[:3, :3].T + f[:3, 3]; tube(ring_, r*.26*(1 + .16*np.sin(k*5 + r*30)), socket, 14, 'socket')
LID = flesh('lid', (.24, .085, .055), (.16, .045, .035), (.06, .012, .012), (.12, .012, .02), boils=0, relief=.12)
def eyes(places, back=(0, -.25, -.45), lid=None):  # [(x, y, z, r)]: black and wet, each in a fold of skin that lies `back` from it, or bare if there is none
    for x, y, z, r in places:
        ball((x, y, z), r, EYE, seg=30, name='eye')
        if back: ball(np.array([x, y, z]) + np.array(back)*r, r*1.10, lid or LID, seg=26, name='eye')
def string(a, b, sag, r, bead=None, name='slime'):  # a thread of slime from a to b, with a drop near its end
    k = np.linspace(0, 1, 120); a, b = np.array(a, float), np.array(b, float); p = a + (b - a)*k[:, None]; p[:, 1] -= sag*np.sin(k*np.pi); tube(p, r*(.35 + 1.3*np.abs(k - .5)**1.5*2) + (0 if bead is None else bead*np.exp(-((k - .90)/max(.055, bead*.75/max(np.linalg.norm(b - a), .3)))**2)), SLIME, 24, name)
def jaw(line, radii, mat, teeth=(), n=70, flat=.72, name='jaw', ridge=.05):  # a curved blade; teeth: [(how far along, length)] on its inner side
    p = curve(line, n); k = np.linspace(0, 1, n); r = spline([(i/(len(radii) - 1), v) for i, v in enumerate(radii)], k)[:, 0]*(1 + ridge*np.sin(k*46)*(1 - k)); r = np.maximum(r, .008); t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; bend_ = np.gradient(t, axis=0)[n//6:-n//6].mean(0); across = unit(np.cross(t[n//2], bend_)); inner = np.cross(across, t); inner /= np.linalg.norm(inner, axis=1)[:, None]; inner *= np.sign((inner @ bend_).mean()); v = np.linspace(0, 2*np.pi, 26, endpoint=False)
    ring_ = p[:, None] + r[:, None, None]*(np.cos(v)[None, :, None]*inner[:, None] + np.sin(v)[None, :, None]*flat*np.cross(t, inner)[:, None]); mesh(name, ring_.reshape(-1, 3), grid(n, 26, True) + [list(range(26))[::-1], list(range((n - 1)*26, n*26))], mat, np.stack(np.meshgrid(k, v/6.283, indexing='ij'), -1).reshape(-1, 2), solid=True)
    for u, long in teeth: i = int(u*(n - 1)); q = np.linspace(0, 1, 9)[:, None]; tube(p[i] + inner[i]*r[i]*.75 + inner[i]*long*q + t[i]*long*.35*q**2, long*.24*(1 - q[:, 0])**.8 + .008, mat, 12, name)
def swallowed(a, b, r, mat=None):  # a pipe it has eaten, still sticking out
    a, b = np.array(a, float), np.array(b, float); d = b - a; mat = mat or WRECK; tube(a + d*np.linspace(0, 1, 24)[:, None], np.full(24, r), mat, 28, 'eaten'); tube(b - unit(d)*r*np.linspace(1.1, .2, 6)[:, None], np.full(6, r*1.28), mat, 28, 'eaten'); tube(b + unit(d)*np.linspace(-.05, .03, 4)[:, None], np.full(4, r*.74), HOLLOW, 24, 'eaten')
WRECK = metal('wreck', (.115, .110, .105), .46, .78, bright=(.40, .36, .30))
def wheel(c, out, r, thick=.13, name='junk'):  # a spoked, toothed wheel out of something it has eaten
    with at(frame(c, out)):
        k = np.linspace(0, 2*np.pi, 49); tube(np.stack([np.cos(k), 0*k, np.sin(k)], -1)*r, thick, WRECK, 12, name)
        for a in np.arange(3)*math.pi/3: d = np.array([math.cos(a), 0, math.sin(a)])*r; rod(-d, d, thick*.45, WRECK, 10, name=name)
        for a in np.arange(12)*math.pi/6: d = np.array([math.cos(a), 0, math.sin(a)]); rod(d*r*1.06, d*r*1.34, thick*.55, WRECK, 6, name=name)
def maw(r, lips=None, rows=((.10, .98, 15, .52), (-.25, .84, 13, .46), (-.65, .68, 10, .36)), tooth=None, squash=.9, name='maw'):
    """A round mouth that looks along z: puckered lips, a throat, and rings of teeth that point inwards. rows: [(how deep, how wide, how many, how long)]"""
    prof = [(-.55, 1.02), (-.22, 1.17), (.04, 1.25), (.20, 1.18), (.24, 1.05), (.12, .95), (-.15, .86), (-.6, .74), (-1.1, .55), (-1.6, .30), (-1.8, .04)]; k = spline([(i/10, *q) for i, q in enumerate(prof)], np.linspace(0, 1, 80)); v = np.linspace(0, 2*np.pi, 120, endpoint=False); pucker = 1 + .055*np.sin(v*13)[None]*np.exp(-((np.linspace(0, 1, 80) - .33)/.17)**2)[:, None]
    p = np.stack([np.cos(v)*k[:, 1:]*pucker, np.sin(v)*k[:, 1:]*pucker*squash, np.repeat(k[:, :1], 120, 1)], -1)*r; uv = np.stack(np.meshgrid(np.linspace(0, 1, 80), v/6.283, indexing='ij'), -1); mesh(name, p[:36].reshape(-1, 3), grid(36, 120, True), lips or RAW, uv[:36].reshape(-1, 2), solid=True); mesh(name, p[35:].reshape(-1, 3), grid(45, 120, True), GULLET, uv[35:].reshape(-1, 2), solid=True)
    for row, (deep, wide, count, long) in enumerate(rows):
        for i in range(count): a = 2*math.pi*(i + .5*row)/count + rng.normal(0, .06); d = np.array([math.cos(a), math.sin(a)*squash, 0]); q = np.linspace(0, 1, 9)[:, None]; tube((d*(wide - long*rng.uniform(.65, 1.2)*q) + [0, 0, 1]*(deep + .16*np.sin(q*2.4) - .10*q**2))*r, .085*r*(1 - q[:, 0])**.75 + .004, tooth or THORN, 10, name)
HINGES = {}
def hinge(name, about, axis): X = State.X; HINGES[name] = (X[:3, :3] @ np.array(about, float) + X[:3, 3], unit(X[:3, :3] @ np.array(axis, float)))  # a part of this name turns here, whatever it was built in
def hinged(kind, p, angle): return swing(p, *HINGES[kind], angle) if kind in HINGES else p
def rod_matrix(a, b, out, long): d = b - a; m = frame(a, d, out); m[:3, 1] *= np.linalg.norm(d)/long; return m

LIMBS = []  # (what moves, which leg, which piece, how long it was built)
def bones(now, i, shift=None):  # hip, knee, ankle and foot of a leg in a pose, which way it bends, and its thickness, thorns and whether it feels the air
    h, k, f = (np.array(now[name][4*i:4*i + 3], float) for name in ('hips', 'knees', 'feet')); r, thorn, up = now['hips'][4*i + 3], now['knees'][4*i + 3], now['feet'][4*i + 3]
    if shift: d = shift(h) - h; h, k, f = h + d, k + d*.5, f + d*(1.0 if up else 0)
    out = k - (h + f)/2; side = np.array([f[0] - h[0], 0, f[2] - h[2]]); return h, k, k + (f - k)*.80 + unit(out)*np.linalg.norm(f - k)*.05, f, out, side, r, thorn, up
def legs(mat, joint=None, thigh=((0, .85), (.10, .95), (.38, 1.50), (.70, 1.05), (.90, .66), (1, .80)), shin=((0, .86), (.07, .62), (.30, .78), (.65, .50), (.92, .30), (1, .40)), foot=.30, hairs=26, hair=.55, thorns=5, claw=None, bands=5, which=None):
    """The legs the game knows of: a swollen thigh, a thorny shin, and a foot of small joints that ends in two hooks. Radii are in the leg's own thickness."""
    claw, joint = claw or THORN, joint or LID; now = JOB['poses']['stand']
    for i in which if which is not None else range(len(now['hips'])//4):
        h, k, a, f, out, side, r, thorn, up = bones(now, i); was = set(scene.objects)
        def piece(name, long, build):
            before = set(scene.objects); build(); LIMBS.extend((o, i, name, long) for o in scene.objects if o not in before)
        def limb(long, prof, bulge=0.0, rough=.025):
            q = np.linspace(0, 1, 60); w = np.maximum(spline(prof, q)[:, 0], .05)*r*(1 + rough*np.sin(q*bands*2)); p = np.stack([0*q, q*long, bulge*np.sin(q*np.pi)], -1); tube(p, w, mat, 20, 'leg'); return q, w, p
        def fuzz(q, w, p, count, long, low=0.06, high=.96):
            if count: j = rng.uniform(low, high, count); v = rng.uniform(0, 2*np.pi, count); d = np.stack([np.cos(v), 0*v, np.sin(v)], -1); at_ = np.stack([np.interp(j, q, p[:, x]) for x in range(3)], -1) + d*np.interp(j, q, w)[:, None]*.9; spikes(at_, d + [0, .55, 0], long*r*rng.uniform(.6, 1.7, count), .05*r + .006, HAIR, 0)
        A, B_, C = (float(np.linalg.norm(x)) for x in (k - h, a - k, f - a))
        def do_thigh(): q = limb(A, thigh); fuzz(*q, hairs, hair*2.2); ball((0, 0, 0), r*1.25, joint, seg=20, name='leg'); j = np.linspace(.30, .88, max(thorns - 1, 0)); spikes(np.stack([0*j, j*A, np.interp(j, q[0], q[1])*.8], -1), [[0, .4, 1]]*len(j), thorn*(1.7 - .6*j), r*.34, claw, 0, 'leg', 8) if len(j) else None
        def do_shin(): q = limb(B_, shin, B_*.05); fuzz(*q, hairs, hair*2.0); ball((0, 0, 0), r*.90, joint, seg=20, name='leg'); j = np.linspace(.10, .82, thorns); s_ = np.where(np.arange(len(j)) % 2, 1, -1)*.55; spikes(np.stack([0*j, j*B_, np.interp(j, q[0], q[1])*.8 + B_*.05*np.sin(j*np.pi)], -1), np.stack([s_, 0*j + .7, 0*j + 1], -1), thorn*(1.7 - .8*j), r*.28, claw, 0, 'leg', 8) if len(j) else None
        def do_foot():
            q = np.linspace(0, 1, 40); tube(np.stack([0*q, q*C, 0*q], -1), foot*r*(1.0 + .30*np.sin(q*6.283*3 - 1.2)), mat, 14, 'leg'); w = np.linalg.inv(rod_matrix(a, f, side, C))[:3, :3]; o = w @ unit(side); dn = w @ np.array([0, -1., 0])
            for s_ in (-1, 1): x = np.cross(o, dn)*s_; g = np.linspace(0, 1, 10)[:, None]; tube(np.array([0, C, 0]) - dn*r*.05 + (o*1.6*g + x*(.75*g) - dn*(.55*np.sin(g*2.6)) + dn*.35*g**2)*r*1.25, r*.26*(1 - g[:, 0])**.7 + .008, claw, 10, 'leg')
        piece('thigh', A, do_thigh); piece('shin', B_, do_shin); piece('foot', C, do_foot)
def place(now, shift=None):  # puts every piece of every leg where it is in a pose
    for o, i, piece, long in LIMBS:
        h, k, a, f, out, *_ = bones(now, i, shift); side = np.array([f[0] - h[0], 0, f[2] - h[2]]); o.matrix_local = to_blender(rod_matrix(*{'thigh': (h, k, out), 'shin': (k, a, out), 'foot': (a, f, side)}[piece], long))
def swing(p, about, axis, angle):  # turned round a point
    return (p - about) @ np.array(Matrix.Rotation(angle, 3, Vector(axis))).T + about
def twitch(p, q, phase, much=.5):  # a thing in its egg turns over, each in its own time
    c = q.mean(0); return swing(p, p.mean(0), (.3, 1, .2), much*math.sin(phase*2*math.pi + c[0]*5 + c[2]*3))

def rock(at_, r_, squash, turn, mat=None):  # a lump of ore, all flat faces
    pts = rng.normal(size=(26, 3)); pts /= np.linalg.norm(pts, axis=1)[:, None]; pts *= r_*np.array(squash)*rng.uniform(.85, 1.1, (26, 1)); pts = pts @ np.array(Matrix.Rotation(turn, 3, 'Y')); import bmesh
    bm = bmesh.new(); [bm.verts.new(B(p + at_)) for p in pts]; bmesh.ops.convex_hull(bm, input=bm.verts); me = bpy.data.meshes.new('ore'); bm.to_mesh(me); bm.free(); me.materials.append(mat or ORE); ob = bpy.data.objects.new('ore', me); scene.collection.objects.link(ob); ob.parent = beast
    ob.modifiers.new('b', 'BEVEL').width = .05; sb = ob.modifiers.new('s', 'SUBSURF'); sb.subdivision_type = 'SIMPLE'; sb.levels = sb.render_levels = 5

def smooth(x, a, b): t = np.clip((x - a)/(b - a), 0, 1); return t*t*(3 - 2*t)
G = lambda p: np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)  # Blender's axes to the game's
def points(ob, what='co'): a = np.empty(len(ob.data.vertices)*3, 'f'); ob.data.vertices.foreach_get(what, a); return a.reshape(-1, 3)
def remember(body):  # where every point is at rest, for the marks on it (see rest) and for what moves it
    for o, i in [(o, 0) for o in body] + [(o, i) for o, i, *_ in LIMBS]: o.data.attributes.new('rest', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', (points(o) + i*7.3).ravel())
    return {o: G(points(o).astype(float)) for o in body}
def finish(bend, height, scale=1.0, heap=(3.4, 2.7), gain=.8, far=1.0, aside=0):
    """Draws the beast. bend(name, pose, kind, points, points at rest) moves one mesh, after the crawl has; heap is the ore it looks like when dormant."""
    limbs = [o for o, *_ in LIMBS]; body = [o for o in beast.children_recursive if o.type == 'MESH' and o not in limbs]; rest = remember(body); gait = JOB['gait']; wave = gait['crawl']
    r, h = heap; was = set(scene.objects)
    for i in range(17): a = i*2.4; d = r*.80*math.sqrt(i/17); rock(np.array([d*math.sin(a), h*.42*(1 - (d/r)**2) + .1, d*math.cos(a)]), r*(.46 - .20*d/r)*rng.uniform(.8, 1.15), (1, h/r*1.25, 1), rng.uniform(0, 3))
    stones = [o for o in scene.objects if o not in was]
    def pose(name):
        now = JOB['poses'][name]
        for o in body + limbs: o.hide_render = bool(now['asleep'])
        for o in stones: o.hide_render = not now['asleep']
        if now['asleep']: return
        for o in body:
            q = rest[o]; p = q.copy()
            if now['moving'] and wave['lift']: held = gait['stance']; k = np.exp(-np.maximum(q[:, 1], 0)*wave['fade']); ph = (now['phase'] - q[:, 2]/wave['wave']) % 1; u = np.maximum(0, (ph - held)/(1 - held)); p[:, 1] += k*wave['lift']*np.sin(u*np.pi); p[:, 2] += k*gait['stride']/scale*np.where(u > 0, 2*u*u*(3 - 2*u) - 1, 1 - 2*ph/held)
            o.data.vertices.foreach_set('co', B(bend(name, now, o.name.split('.')[0], p, q)).astype('f').ravel()); o.data.update()
        place(now, lambda p: bend(name, now, 'hip', p[None].copy(), p[None])[0])  # the hips go with the body, and the feet stay where the game has them
    beast.scale = (scale,)*3; pose('stand'); show(dict(beast=(beast, pose)), height*scale, far, aside, gain)

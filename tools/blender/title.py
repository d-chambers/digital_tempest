# The title picture: machines of all three sides on the burning plain, drawn once under each of the storm's lights.
# tools/title.js stores every machine first, and says who stands where, where the eye is and how the page wants its pictures.
from common import *
import os
import OpenImageIO as oiio
from mathutils import noise
E, W = np.array(JOB['eye'], float), JOB['window']; CAST = JOB['cast']; H = round(opt.width*(W['top'] - W['bottom'])/(2*W['side']))
smooth = lambda x, a, b: (lambda t: t*t*(3 - 2*t))(np.clip((x - a)/(b - a), 0, 1))
def fbm(x, z, scale, seed=0.0, octaves=4): return np.array([noise.fractal(Vector((a*scale + seed, b*scale, seed)), 1.0, 2.0, octaves) for a, b in zip(x.ravel(), z.ravel())]).reshape(x.shape)

# ---- everybody
def stand(who):
    name = who['file']
    if name not in bpy.data.collections:
        c = bpy.data.collections.new(name)
        with bpy.data.libraries.load(name) as (have, want): want.objects = have.objects
        for o in want.objects:
            if o is not None: c.objects.link(o)
    at_ = bpy.data.objects.new(who['id'], None); at_.instance_type = 'COLLECTION'; at_.instance_collection = bpy.data.collections[name]; scene.collection.objects.link(at_); at_.location = Vector(B(np.array(who['at'], float))); at_.rotation_euler = (0, 0, who['turn']/48*2*math.pi); at_.scale = (who.get('size', 1),)*3
for who in CAST: stand(who)

# ---- the plain: cracked plates with ore burning under them, a pool of it below the beast and a stream toward the viewer
def plain():
    n = opt.width//3 if opt.width < 1500 else 960; u = np.linspace(-1, 1, n); v = np.linspace(0, 1, n); U, V = np.meshgrid(u, v, indexing='ij'); Z = E[2] - 5 - 34*V - 520*V**4; far = E[2] - Z; X = U*(far*.92 + 6)
    near = smooth(np.hypot(X, Z - 2), 70, 20); back = smooth(Z, -80, -330); ridge = 1 - np.abs(fbm(X, Z, .0085, 3.7)); Y = fbm(X, Z, .055, 9)*(3.0*(1 - near) + .5*near) + back*(ridge*ridge*34*smooth(np.abs(X), 30, 220) + 3*ridge) - .1
    pool = 1 - smooth(np.hypot(X*.72, Z - 4), 5, 34); bend = 5*np.sin(Z*.11 + .6) + 2*np.sin(Z*.27); stream = (1 - smooth(np.abs(X - bend), 1.5, 11))*smooth(Z, 2, 14); ore = np.clip(np.maximum(pool, stream) + .55*smooth(fbm(X, Z, .035, 4), .1, .5)*smooth(Z, -160, -20), 0, 1)
    m, nt = material('plain'); g = N(nt); co = g('TexCoord', 3); w = g('VectorMath', _set={'operation': 'ADD'}, i0=co, i1=g('VectorMath', _set={'operation': 'SCALE'}, i0=g('TexNoise', 1, Vector=co, Scale=.35, Detail=3.0), Scale=1.6)); at_ = nt.nodes.new('ShaderNodeAttribute'); at_.attribute_name = 'ore'; hot_ = at_.outputs['Fac']
    e = g('TexVoronoi', _set={'feature': 'DISTANCE_TO_EDGE'}, Vector=w, Scale=.24); lvl = g('SeparateColor', 0, Color=g('TexVoronoi', 1, Vector=w, Scale=.24)); a = g('TexNoise', Vector=co, Scale=1.1, Detail=9.0, Roughness=.62); e2 = g('TexVoronoi', _set={'feature': 'DISTANCE_TO_EDGE'}, Vector=w, Scale=1.0); wide = g.plus(.02, g.times(hot_, hot_, .15))
    top = g.step(e, g.times(wide, .35), g.plus(wide, .06)); crack = g.math('SUBTRACT', 1, g.step(e2, 0, .03)); height = g.plus(g.times(top, g.plus(.75, g.times(lvl, .45))), g.times(a, .24), g.times(crack, -.10), -1.10); glow = g.math('SUBTRACT', 1, g.step(e, g.times(wide, .3), wide)); crust = g.step(g('TexNoise', Vector=co, Scale=1.9, Detail=6.0), .42, .62)
    c = g.mix(a, (.030, .028, .031), (.105, .090, .082)); wet = g.step(g('TexNoise', Vector=co, Scale=.33), .52, .66); g.end(g('BsdfPrincipled', Base_Color=c, Roughness=g.plus(.72, g.times(wet, -.42)), Emission_Color=g.mix(crust, (1, .33, .045), (.42, .045, .008)), Emission_Strength=g.times(glow, g.plus(.05, hot_), g.plus(4.5, g.times(crust, -3.2)))), height=height)
    ob = mesh('plain', np.stack([X, Y, Z], -1).reshape(-1, 3), grid(n, n, False), m); ob.parent = None; ob.data.attributes.new('ore', 'FLOAT', 'POINT').data.foreach_set('value', ore.astype('f').ravel())
    ob.data.update(); ob.data.calc_loop_triangles()
    if ob.data.polygons[0].normal.z < 0: ob.data.flip_normals()
plain()

# ---- what each side has built far behind
def works():
    iron = metal('far iron', (.05, .048, .05), .5, .5); lamp_ = lit('far lamp', (1, .48, .12), 14); white = metal('far ware', (.42, .43, .44), .3, .05, metallic=0, bright=(.6, .6, .62)); cold = lit('far cold', (.45, .92, 1), 9)
    for x, z, s in ((-27, -96, .62), (-112, -120, 1), (-172, -190, 1.15), (-62, -230, 1.15)):  # winding towers over the shafts
        with at(move(x, -2, z), grow(s)):
            for sx in (1, -1):
                for sz in (1, -1): rod((sx*7, 0, sz*7), (sx*2.2, 38, sz*2.2), .5, iron, 6)
            for k in range(6):
                y0, y1 = k*6.3, (k + 1)*6.3; r0, r1 = 7 - 4.8*y0/38, 7 - 4.8*y1/38
                for a, b in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))): rod((a[0]*r0, y0, a[1]*r0), (b[0]*r0, y0, b[1]*r0), .25, iron, 5); rod((a[0]*r0, y0, a[1]*r0), (b[0]*r1, y1, b[1]*r1), .16, iron, 5); rod((b[0]*r0, y0, b[1]*r0), (a[0]*r1, y1, a[1]*r1), .16, iron, 5)
            a = np.linspace(0, 2*np.pi, 40); tube(np.stack([5*np.sin(a), 41.5 + 5*np.cos(a), 0*a], -1), .4, iron, 6); [rod((0, 41.5, 0), (5*math.sin(q), 41.5 + 5*math.cos(q), 0), .14, iron, 5) for q in np.arange(8)*math.pi/4]; ball((0, 47.4, 0), .7, lamp_, seg=8); box((9, 4.5, 6), (3.6, 4.5, 3.2), iron, .2); [box((9 + q, 5.5, 9.3), (.6, .5, .1), lamp_, 0) for q in (-2, 0, 2)]
    for x, y, z, l in ((25, 20, -96, 9), (104, 27, -120, 15), (168, 34, -190, 15), (66, 30, -230, 18)):  # markers that hang in the air and are perfectly still
        w = l*.30; lathe((x, y, z), (0, 1, 0), [(-l, .05), (-l*.4, w*.45), (l*.5, w), (l*.92, w*.8), (l, w*.2)], white, 6, .1); box((x, y + l*.25, z + w*.95), (w*.10, l*.45, .1), cold, 0)
works()

# ---- the storm's lights, one picture each
def sun(name, to, colour, angle=.09): l = bpy.data.lights.new(name, 'SUN'); l.energy = math.pi*max(colour); l.color = [c/max(colour) for c in colour]; l.angle = angle; ob = bpy.data.objects.new(name, l); scene.collection.objects.link(ob); ob.rotation_euler = Vector(B(unit(to))).to_track_quat('Z', 'Y').to_euler(); return ob
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True; world.node_tree.nodes.clear(); n = N(world.node_tree); o = world.node_tree.nodes.new('ShaderNodeOutputWorld'); z = n('SeparateXYZ', 2, Vector=n('TexCoord', 0)); sky = world.node_tree.nodes.new('ShaderNodeBackground'); world.node_tree.links.new(n.mix(n.step(z, -.3, .8), (.035, .045, .062), (.115, .165, .225)), sky.inputs['Color']); world.node_tree.links.new(sky.outputs[0], o.inputs['Surface'])
LIGHTS = dict(night=[sun('moon', (0, .42, -1), (.34, .50, .64), .5)], ore=[], left=[sun('left', (-.62, .62, -.5), (3.5, 3.8, 4.3))], right=[sun('right', (.62, .62, -.5), (3.5, 3.8, 4.3))], front=[sun('front', (-.42, .62, .72), (2.9, 2.75, 2.55))])
for x, y, z_, p in ((0, .7, 11, 380), (-3.5, .6, 9, 230), (3.6, .6, 9.5, 230), (-15, .6, 5.5, 260), (15.5, .6, 5, 260), (0, .8, 0, 200), (-6, .6, -8, 200), (7, .6, -10, 200)): LIGHTS['ore'].append(lamp('AREA', (x, y, z_), (x, y + 5, z_ - .6), p, (1, .33, .07), 3.0))
burning = []  # what glows by itself: the ore in one picture, lamps and eyes in the night
for m in bpy.data.materials:
    for node in list(m.node_tree.nodes) if m.node_tree else ():
        s = node.inputs.get('Emission Strength') if node.type == 'BSDF_PRINCIPLED' else node.inputs.get('Strength') if node.type == 'EMISSION' else None
        if s is None or not (s.is_linked or s.default_value > 0): continue
        k = m.node_tree.nodes.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[0].default_value = s.default_value
        if s.is_linked: m.node_tree.links.new(s.links[0].from_socket, k.inputs[0])
        m.node_tree.links.new(k.outputs[0], s); burning.append((k.inputs[1], 'ore' if m.name == 'plain' else 'night'))
cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); scene.collection.objects.link(co); scene.camera = co; co.location = Vector(B(E)); co.rotation_euler = (math.pi/2, 0, 0); cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = 36*E[2]/(2*W['side']); cam.shift_y = ((W['top'] + W['bottom'])/2 - E[1])/(2*W['side']); cam.clip_end = 2000
r = scene.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = opt.width, H; r.film_transparent = True; r.use_persistent_data = True; r.image_settings.media_type = 'MULTI_LAYER_IMAGE'; r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '16'; bpy.context.view_layer.use_pass_z = True
cy = scene.cycles; cy.samples = opt.samples; cy.use_denoising = True; cy.max_bounces = 5; cy.sample_clamp_indirect = 4; device()
def read(file):
    img = oiio.ImageInput.open(file); L = {}
    while True:
        sp = img.spec(); px = img.read_image(img.current_subimage(), 0, 0, sp.nchannels, 'float').reshape(sp.height, sp.width, -1)
        for i, name in enumerate(sp.channelnames): L[name.split('.', 1)[1]] = px[..., i]
        if not img.seek_subimage(img.current_subimage() + 1, 0): break
    img.close(); return L
def blur(a, s):  # wide and soft, worked out on a smaller picture
    f = max(1, int(s/3)); h, w = (a.shape[0]//f)*f, (a.shape[1]//f)*f; q = a[:h, :w].reshape(h//f, f, w//f, f, -1).mean((1, 3)); k = np.exp(-.5*(np.arange(-9, 10)/(s/f))**2); k /= k.sum()
    for ax in (0, 1): p = np.pad(q, [(9, 9) if i == ax else (0, 0) for i in range(3)], mode='edge'); q = sum(v*np.take(p, range(i, i + q.shape[ax]), ax) for i, v in enumerate(k))
    y, x = (np.clip((np.arange(n_)+.5)/f - .5, 0, m_ - 1) for n_, m_ in ((a.shape[0], q.shape[0]), (a.shape[1], q.shape[1]))); j, i = y.astype(int), x.astype(int); v, u = (y - j)[:, None, None], (x - i)[None, :, None]; j1, i1 = np.minimum(j + 1, q.shape[0] - 1), np.minimum(i + 1, q.shape[1] - 1)
    return (q[j][:, i]*(1 - u) + q[j][:, i1]*u)*(1 - v) + (q[j1][:, i]*(1 - u) + q[j1][:, i1]*u)*v
def save(name, a):
    h, w = a.shape[:2]; file = os.path.join(opt.out, name + '.webp'); how = oiio.ImageSpec(w, h, 3, 'uint8'); how.attribute('Compression', 'webp:86'); img = oiio.ImageOutput.create(file)
    if not img.open(file, how): raise RuntimeError(img.geterror())
    img.write_image(np.ascontiguousarray(np.clip(np.rint(a*255 + (rng.random(a.shape[:2])[..., None] - .5)*.9), 0, 255).astype(np.uint8))); img.close()
os.makedirs(opt.out, exist_ok=True); tmp = os.path.join(os.path.dirname(opt.job), 'light.exr')
for name in JOB['layers']:
    for other, lamps in LIGHTS.items():
        for l in lamps: l.hide_render = other != name
    for factor, when in burning: factor.default_value = dict(ore=.6, night=.45)[name] if when == name else 0.0
    sky.inputs['Strength'].default_value = dict(night=1.0, left=.7, right=.7).get(name, 0); r.filepath = tmp; bpy.ops.render.render(write_still=True); L = read(tmp); c = np.stack([L['Combined.' + q] for q in 'RGB'], -1); s = opt.width/2880; much = 1 if name in ('night', 'ore') else .35
    bright = c*smooth(c.max(-1, keepdims=True), .55, 1.2); c = c + (blur(bright, 9*s + .5)*.42 + blur(bright, 38*s + 1)*.36)*much; save(name, np.clip(c/JOB['range'], 0, 1)**(1/2.2))
    if name == JOB['layers'][0]: alpha = L['Combined.A'][..., None]; d = np.minimum(L[next(k for k in L if k.startswith('Depth') or k.startswith('Z'))], 1e5)[..., None]; far = 1 - np.exp(-np.maximum(d - JOB['near'], 0)/JOB['fade']); save('cover', np.repeat(np.concatenate([np.where(alpha > .001, far, 1), np.clip(alpha, 0, 1)]), 3, -1))
os.remove(tmp)

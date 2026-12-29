# Draws a machine's parts from every direction with the game's own camera and sun, and writes the numbers a sprite keeps.
# Blender's light is worked into the colour: what is stored is the colour that, lit by the game, gives Blender's picture back.
from common import *
import os
import OpenImageIO as oiio
PPU = JOB['ppu']; SUN = unit([-.62, .72, .42]); RIM = unit([.72, .34, -.60]); KEY, RIMC, SKY, BOUNCE = (np.array(k) for k in ([3.5, 2.95, 2.35], [.27, .46, .82], [.17, .27, .46], [.16, .085, .05])); GLOSS = .55
def basis(f): r = unit(np.cross(f, [0, 1., 0])); return r, np.cross(r, f), f
CR, CU, CF = basis(np.array([0, -math.sin(math.radians(46)), -math.cos(math.radians(46))])); SR, SU, SF = basis(-SUN)
G = lambda p: np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)  # back to the game's axes

def studio():
    def sunlamp(name, d, colour, angle): l = bpy.data.lights.new(name, 'SUN'); l.energy = math.pi*colour.max(); l.color = colour/colour.max(); l.angle = angle; ob = bpy.data.objects.new(name, l); scene.collection.objects.link(ob); ob.rotation_euler = Vector(B(d)).to_track_quat('Z', 'Y').to_euler(); return ob
    sun = sunlamp('sun', SUN, KEY, .09); sunlamp('rim', RIM, RIMC, .25)
    world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True; nt = world.node_tree; nt.nodes.clear(); n = N(nt); z = n('SeparateXYZ', 2, Vector=n('TexCoord', 0)); o = nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(n('Background', Color=n.mix(n.step(z, -.5, .7), tuple(BOUNCE*1.1), tuple(SKY*1.15)), Strength=1.0), o.inputs['Surface']); world.light_settings.distance = 3.0
    vl = bpy.context.view_layer; team = vl.aovs.add(); team.name = 'team'; team.type = 'VALUE'; vl.lightgroups.add(name='sun'); sun.lightgroup = 'sun'
    for k in ('normal', 'position', 'diffuse_color', 'emit', 'ambient_occlusion'): setattr(vl, 'use_pass_' + k, True)
    r = scene.render; r.engine = 'CYCLES'; r.film_transparent = True; r.use_persistent_data = True; r.image_settings.media_type = 'MULTI_LAYER_IMAGE'; r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_depth = '32'; r.image_settings.exr_codec = 'NONE'
    cy = scene.cycles; cy.samples = opt.samples; cy.use_denoising = True; cy.max_bounces = 5; cy.transmission_bounces = 4; cy.sample_clamp_indirect = 3; cy.sample_clamp_direct = 12; cy.pixel_filter_type = 'BOX'; cy.filter_width = 1.0; cy.denoiser = 'OPTIX' if device() else 'OPENIMAGEDENOISE'
def spec(n, l, g): h = unit(l - CF); a = 6 + 84*g*g; return np.maximum(n @ h, 0)**a*(a + 8)*.024*g
def octa(n): n = n/np.abs(n).sum(-1, keepdims=True); xz = n[..., [0, 2]]; return np.where(n[..., 1:2] >= 0, xz, (1 - np.abs(n[..., [2, 0]]))*np.where(xz >= 0, 1, -1))
def calm(a, w):  # evens out the grain of light and shade, which would only make the file bigger
    k = np.array([1, 2, 1.])
    def pass_(x):
        for ax in (0, 1): p = np.pad(x, [(1, 1) if i == ax else (0, 0) for i in range(x.ndim)], mode='edge'); x = sum(q*np.take(p, range(i, i + a.shape[ax]), ax) for i, q in enumerate(k))/4
        return x
    return pass_(a*w)/np.maximum(pass_(w), 1e-4)
def convert(file, size, gain):
    img = oiio.ImageInput.open(file); L = {}
    while True:
        sp = img.spec(); px = img.read_image(img.current_subimage(), 0, 0, sp.nchannels, 'float').reshape(sp.height, sp.width, -1)[::-1]
        for i, name in enumerate(sp.channelnames): L[name.split('.', 1)[1]] = px[..., i]
        if not img.seek_subimage(img.current_subimage() + 1, 0): break
    img.close(); get = lambda name, ch='RGB': np.stack([L[f'{name}.{c}'] for c in ch], -1)
    alpha = np.clip(L['Combined.A'], 0, 1)[..., None]; w = np.where(alpha > .5, alpha, 0); inv = 1/np.maximum(alpha, 1e-4); four = lambda a: a.reshape(size, 2, size, 2, -1).sum((1, 3)); down = lambda a: four(a*w)/np.maximum(four(w), 1e-6); d = lambda a: down(a*inv)
    solid = four(w)[..., 0] >= .5
    if not solid.any(): return None
    cover = np.where(solid, np.maximum(four(alpha)[..., 0]/4, .14), 0)
    T, suns, albedo, emit, ao = d(get('Combined')), down(calm(calm(get('Combined_sun')*inv, w), w)), down(calm(get('Diffuse Color')*inv, w)), d(get('Emission')), down(calm(calm(get('Ambient Occlusion')*inv, w), w))[..., 0]
    n = G(down(calm(get('Normal', 'XYZ')*inv, w))); n[~solid] = [0, 1, 0]; n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-5); pos = G(d(get('Position', 'XYZ'))); paint = d(L[next(k for k in L if k.startswith('team'))][..., None])[..., 0]
    lum = np.array([.2126, .7152, .0722]); nl = np.maximum(n @ SUN, 0); rl = np.maximum(n @ RIM, 0); ao = np.clip(ao, .12, 1); vis = np.clip((suns @ lum)/((np.maximum(albedo, .02)*KEY) @ lum*np.maximum(nl, .12)), 0, 1)
    e = emit @ lum; glow = np.clip((e - .12)/.5, 0, 1)*.8; bare = np.maximum(T - emit*(glow > 0)[..., None], 0)*gain; hue = emit/np.maximum(emit.max(-1, keepdims=True), 1e-4)
    light = KEY*(nl*vis)[..., None] + (SKY*(.55 + .45*n[..., 1:2]) + BOUNCE*(.5 - .5*n[..., 1:2]))*ao[..., None] + RIMC*(rl*ao)[..., None]; shine = (KEY*(spec(n, SUN, GLOSS)*vis)[..., None] + RIMC*(spec(n, RIM, GLOSS)*ao)[..., None] + SKY*(np.maximum(0, 1 + n @ CF)**4*GLOSS*ao)[..., None])*(.35 + .65*GLOSS)*.5
    c = np.clip((bare - shine)/np.maximum(light, .10), .003, 1); k = np.clip(glow*1.6, 0, 1)[..., None]; c = c*(1 - k) + hue*k
    q8 = lambda a: np.clip(np.rint(a*255), 0, 255).astype(np.uint8); o = octa(n)*.5 + .5; dep = np.clip(pos @ CF/32 + .5, 0, 1)*65535; hi = np.floor(dep/256)
    tex = [np.dstack([q8(np.sqrt(c)), q8(cover)]), np.dstack([q8(o), q8(vis), q8(ao)]), np.dstack([q8(np.full(ao.shape, GLOSS)), np.where((paint > .02) & (glow < .05), np.clip(128 + 127*paint, 128, 255).astype(np.uint8), q8(glow*127/255)), hi.astype(np.uint8), (dep - hi*256).astype(np.uint8)])]
    ys, xs = np.nonzero(solid); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; return [int(x0 - size//2), int(y0 - size//2), int(x1 - x0), int(y1 - y0)], b''.join((t*solid[..., None])[y0:y1, x0:x1].astype(np.uint8).tobytes() for t in tex)
def shadow(p, centre, half):  # the nearest point to the sun in each cell; 0 is empty
    q = p - [0, centre, 0]; i, j = (np.floor((q @ a/half*.5 + .5)*128).astype(int) for a in (SR, SU)); ok = (i >= 0) & (i < 128) & (j >= 0) & (j < 128); m = np.full((128, 128), 9.); np.minimum.at(m, (j[ok], i[ok]), np.clip((q @ SF)[ok]/(half*3.2) + .5, .004, 1))
    for _ in range(2): pad = np.pad(m, 1, constant_values=9.); near = np.minimum.reduce([pad[1:-1, 2:], pad[1:-1, :-2], pad[2:, 1:-1], pad[:-2, 1:-1]]); m = np.where(m > 1, near, m)
    return np.where(m > 1, 0, np.rint(m*255)).astype(np.uint8).tobytes()
def points(objects):
    dg = bpy.context.evaluated_depsgraph_get(); out = []
    for ob in objects:
        ev = ob.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); a = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('co', a); M = np.array(ob.matrix_world); a = a.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; t = np.empty(len(me.loop_triangles)*3, int); me.loop_triangles.foreach_get('vertices', t); t = a[t.reshape(-1, 3)]
        # points all over the faces, close enough together for the shadow's cells
        if len(t): area = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1)/2; k = np.repeat(np.arange(len(t)), np.minimum(np.ceil(area*150).astype(int), 4000)); r1, r2 = np.sqrt(rng.random(len(k)))[:, None], rng.random(len(k))[:, None]; out += [a, t[k, 0]*(1 - r1) + t[k, 1]*(r1*(1 - r2)) + t[k, 2]*(r1*r2)]
        ev.to_mesh_clear()
    return G(np.concatenate(out))

def spin(p, t): c, s = math.cos(t/48*2*math.pi), math.sin(t/48*2*math.pi); return np.stack([c*p[:, 0] + s*p[:, 2], p[:, 1], c*p[:, 2] - s*p[:, 0]], -1)
def fit(parts):
    """Says how much room each part's sprites need, without drawing them."""
    for name, (root, pose) in parts.items():
        lo, hi, wide, last = 9e9, -9e9, 0, None; mine = [o for o in [root, *root.children_recursive] if o.type == 'MESH']; root.location = (0, 0, 0); root.rotation_euler = (0, 0, 0)
        for _, t, p in sorted((j for j in JOB['frames'] if j[0] == name), key=lambda j: j[2]):
            if p != last: pose(p); bpy.context.view_layer.update(); pts = points([o for o in mine if not o.hide_render]); last = p
            q = spin(pts, t); lo, hi, wide = min(lo, (q @ CU).min()), max(hi, (q @ CU).max()), max(wide, np.abs(q @ CR).max())
        now = JOB['parts'][name]; centre, need = (lo + hi)/2/CU[1], max((hi - lo)/2, wide) + .25; up = now['centre']*CU[1]; short = max(hi - up, up - lo, wide) + .15 - now['half']; print(f"! {name}: has centre {now['centre']:.2f}, half {now['half']:.2f}, {'too small by %.2f' % short if short > 0 else 'enough'}; the least that fits is centre {centre:.1f}, half {need:.1f}")
def draw(parts, gain=1.0):
    """Each part is turned about its own origin, which becomes the sprite's."""
    parts = {name: dict(root=root, pose=pose, **JOB['parts'][name]) for name, (root, pose) in parts.items()}
    studio(); os.makedirs(opt.out, exist_ok=True); tmp = os.path.join(opt.out, 'frame.exr'); frames, blob, at_ = {}, [], 0; shown = lambda root: [o for o in [root, *root.children_recursive] if o.type == 'MESH']
    jobs = sorted(((name, t, p) for name, t, p in JOB['frames']), key=lambda j: (j[0], j[2]))
    if opt.part: i, n = map(int, opt.part.split('/')); jobs = jobs[len(jobs)*i//n:len(jobs)*(i + 1)//n]
    if opt.only: jobs = [j for name in parts for j in [j for j in jobs if j[0] == name][:opt.only]]
    last = None; cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.clip_end = 300; co = bpy.data.objects.new('cam', cam); scene.collection.objects.link(co); scene.camera = co; r = scene.render
    for d in parts.values(): d['mine'] = shown(d['root'])
    for name, t, pose in jobs:
        d = parts[name]; root, centre, half = d['root'], d['centre'], d['half']; size = 2*math.ceil(half*PPU)
        if (name, pose) != last:
            for other in parts.values():
                for o in other['mine']: o.hide_render = other is not d
            root.location = (0, 0, 0); root.rotation_euler = (0, 0, 0); d['pose'](pose); bpy.context.view_layer.update(); pts = points([o for o in d['mine'] if not o.hide_render]); last = (name, pose)
        cam.ortho_scale = 2*half; r.resolution_x = r.resolution_y = size*2; co.matrix_world = Matrix([[*B(v)] for v in (CR, CU, -CF)]).transposed().to_4x4(); co.location = Vector(B(np.array([0, centre, 0]) - CF*80))
        yaw = t/48*2*math.pi; root.rotation_euler = (0, 0, yaw); r.filepath = tmp; bpy.ops.render.render(write_still=True); box, data = convert(tmp, size, gain)
        if min(box[0], box[1]) <= -size//2 or max(box[0] + box[2], box[1] + box[3]) >= size//2: print(f'! {name} {pose} at turn {t} is cut off: it lies at {box} in a picture {size} wide')
        data += shadow(spin(pts, t), centre, half); frames[f'{name}|{t}|{pose}'] = [at_, *box]; blob.append(data); at_ += len(data)
    open(os.path.join(opt.out, 'frames.bin'), 'wb').write(b''.join(blob)); json.dump(frames, open(os.path.join(opt.out, 'frames.json'), 'w')); os.remove(tmp)

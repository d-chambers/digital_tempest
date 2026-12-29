# The camera for the pilots' portraits, and how the pictures of their loops are drawn.
from common import *
FRAMES = 120
def expose(moving, aim=(0, -.50, 0), far=17.0, lens=140, gain=.2, night=(.012, .010, .010)):
    """Draws the portrait, or with --loop its 120 pictures. moving() gives show(t), which puts everything where it is at t, from 0 to 1; at 0 that is how it was built."""
    world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True; world.node_tree.nodes.clear(); n = N(world.node_tree); o = world.node_tree.nodes.new('ShaderNodeOutputWorld'); world.node_tree.links.new(n('Background', Color=night, Strength=1.0), o.inputs['Surface'])
    cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); scene.collection.objects.link(co); scene.camera = co; eye = np.array([0, .25, far/opt.close]); co.location = Vector(B(eye)); co.rotation_euler = (Vector(B(np.array(aim, float))) - co.location).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.sensor_fit = 'HORIZONTAL'; cam.dof.use_dof = True; cam.dof.focus_distance = float(np.linalg.norm(eye)) - .30; cam.dof.aperture_fstop = .30; cam.clip_end = 300
    r = scene.render; r.engine = 'CYCLES'; r.resolution_x = opt.width; r.resolution_y = round(opt.width*1.25); r.filepath = opt.out; r.image_settings.file_format = 'WEBP' if opt.out.endswith('.webp') else 'PNG'; r.image_settings.quality = 90; cy = scene.cycles; cy.samples = opt.samples; cy.use_denoising = True; cy.max_bounces = 6; cy.sample_clamp_indirect = 4; device(); scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'; scene.view_settings.exposure = gain
    if not opt.loop: bpy.ops.render.render(write_still=True); return
    show = moving(); r.use_persistent_data = True; first, step = map(int, (opt.part or '0/1').split('/'))
    for f in range(first, FRAMES, step): show(f/FRAMES); r.filepath = f'{opt.out}/{f:03d}.png'; bpy.ops.render.render(write_still=True)

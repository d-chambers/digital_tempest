# Pressure Drop spent an hour promising four divers a rescue boat. It has not come up since.
from masks import *
T = 2*math.pi; E = Echo(seed=44, pieces=7, wide=('left', 'right'), man=.55, droop=.12, mood={'mouth-open': .10}).build(); E.inside(soul('drowned', 5, .4)); C = np.array([0, -.10, -.55]); R = 1.42; HOLE = .80
E.stand('bellows').bust(seed=33, low=1.18, sign=False, lift=.10); E.neck.hide_render = True
n, m = 150, 300; a, b = np.meshgrid(np.linspace(.0005, np.pi - .0005, n), np.linspace(0, T, m, endpoint=False), indexing='ij'); d = np.stack([np.sin(a)*np.sin(b), np.cos(a), np.sin(a)*np.cos(b)], -1).reshape(-1, 3); q = np.array(grid(n, m, True)); v, t = sheet(C + d*R, np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])[:, ::-1], d)
if np.cross(v[t[900, 1], :3] - v[t[900, 0], :3], v[t[900, 2], :3] - v[t[900, 0], :3]) @ d[t[900, 0]] < 0: t = t[:, ::-1]
v, t = cut(v, t, np.where(v[:, 2] > C[2], np.hypot(v[:, 0], v[:, 1] - C[1]) - HOLE, 1)); v, t = cut(v, t, v[:, 1] + 1.30); helmet = group('helmet', beast); seeds = C + rows(np.random.default_rng(12).normal(size=(13, 3)))*R; r = np.random.default_rng(2)
for k, w, u in broken(v, t, seeds, .006): w[:, NOW] += rows(w[:, OUT].mean(0))*r.uniform(-.012, .012); E.make('helmet', w, u, OLD, .09, helmet)
zw = C[2] + math.sqrt(R*R - HOLE*HOLE)
with at(parent=helmet):
    with at(move(0, C[1], zw)):
        hoop((0, 0, 0), (0, 0, 1), [(-.25, .74), (-.25, .82), (-.08, .92), (.06, .92), (.10, .88), (.10, .80), (.02, .77), (-.05, .72)], BRASS, 96, .014); hoop((0, 0, 0), (0, 0, 1), [(.10, .76), (.10, .84), (.15, .84), (.15, .76)], GOLD, 96, .01)
        for k in range(12): a = k*T/12 + .13; lathe((.865*math.sin(a), .865*math.cos(a), .05), (0, 0, 1), [(0, .075), (.05, .075), (.10, .066)], GRAPHITE, 6, .008); lathe((.865*math.sin(a), .865*math.cos(a), .14), (0, 0, 1), [(0, .035), (.035, .035), (.045, .02)], BRASS, 16, .006)
        for x in (-.27, .27): rod((x, -.76, .20), (x, .76, .20), .034, BRASS, 16); [ball((x, y, .19), .055, BRASS, seg=16) for y in (-.72, .72)]
    for s in (1, -1):  # side lights and hoses
        o = rows(np.array([s*1.0, .02, .22])); p = C + o*R; hoop(p, o, [(-.05, .30), (.05, .30), (.09, .26), (.09, .20), (.03, .19)], BRASS, 48, .012); lathe(p, o, [(.0, .20), (.045, .19)], GLASS, 36, 0)
        for k in range(8): a = k*T/8; e1 = np.cross(o, [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(o, e1); lathe(p + (e1*math.cos(a) + e2*math.sin(a))*.25 + o*.05, o, [(0, .030), (.03, .030), (.04, .015)], GOLD, 6, .003)
        h = curve([C + np.array([s*1.05, -.55, -.85]), (s*1.75, -.45, -1.3), (s*2.15, -1.6, -.95), (s*1.95, -3.4, -.4)], 200); L = np.linspace(0, 1, 200); tube(h, .155 + .024*np.cos(L*T*34), RUBBER, 20); lathe(h[0], h[1] - h[0], [(-.12, .20), (.10, .20), (.16, .17)], BRASS, 32, .012)
    p = C + rows(np.array([0, .82, .57]))*R; o = rows(np.array([0, .82, .57])); hoop(p, o, [(-.05, .24), (.05, .24), (.10, .20), (.10, .15), (.04, .14)], BRASS, 44, .012); lathe(p, o, [(.0, .15), (.05, .145)], GLASS, 30, 0); tube(curve([C + [-.26, R*.98, -.1], C + [-.24, R*1.13, -.1], C + [.24, R*1.13, -.1], C + [.26, R*.98, -.1]], 24), .05, BRASS, 14)
    hoop((0, -1.42, -.62), (0, 1, .05), [(-.16, 1.10), (-.12, 1.24), (.02, 1.26), (.06, 1.18), (.14, 1.05), (.16, .95)], BRASS, 96, .016); [lathe((1.22*math.sin(a), -1.44 - .06*math.cos(a), -.62 + 1.22*math.cos(a)), (math.sin(a), 0, math.cos(a)), [(0, .06), (.07, .06), (.09, .04)], GOLD, 6, .008) for a in np.arange(16)*T/16 + .2]
    ball(C, R*.93, plain('dark water', (.003, .010, .014), .9), (1, 1, .22), 40).location.y += .85
GLINT = film('pane', (.72, .94, .95), 1.12, .03)
a, w = np.meshgrid(np.linspace(0, T, 80, endpoint=False), np.linspace(.002, .77, 14))
with at(parent=helmet): mesh('pane', np.stack([w*np.cos(a), C[1] + w*np.sin(a), zw + .02 + .14*(1 - (w/.77)**2)], -1).reshape(-1, 3), grid(14, 80, True), GLINT)
inner = glimmer((0, -.62, .42), 5.0, (.30, .85, .95), .2, helmet); glimmer((0, .75, .15), 3.0, (.35, .75, 1.0), .2, helmet); AIR = film('air', (.80, .95, 1.0), 1.9); r = np.random.default_rng(6); bubbles = [(ball((0, 0, 0), w, AIR, seg=18), x, z, p, w) for w, x, z, p in zip(r.uniform(.022, .065, 16), r.uniform(1.25, 1.55, 16), r.uniform(-.4, .6, 16), np.arange(16)/16 + r.uniform(-.02, .02, 16))]
base = E.pose
def pose(yaw=0, tilt=0, roll=0):  # small, and adrift behind the glass
    E.facing = yaw, tilt, roll; E.head.matrix_local = to_blender(move(*(C + np.array([.04, .02, .12]) + E.drift)) @ turn('Y', yaw) @ turn('X', tilt) @ turn('Z', roll) @ grow(.70) @ move(0, .28, .25)); s = E.kit['Eyes']; s.parent = E.head; s.matrix_parent_inverse.identity(); s.location = -Vector(E.mid.tolist()); [s.modifiers.remove(m) for m in list(s.modifiers) if m.type == 'ARMATURE']
E.drift = np.zeros(3); E.pose = pose; pose(.20, -.02, .10)
def more(t):
    E.drift = np.array([.035*math.sin(T*t), .045*math.sin(T*t + 1) - .045*math.sin(1), .16*once(t, .34, .30, .12)])
    for o, x, z, p, w in bubbles: u = (t + p) % 1; o.location = Vector(B(np.array([x + .07*math.sin(u*14 + p*9), -.7 + 3.2*u, z]))); k = min(1, u*8); o.scale = (k*(1 + .1*math.sin(u*40)), k, k)
more(0); echo(E, aim=(0, -.12, -.4), dist=17.0, far='isobars', colour=(.030, .075, .085), light=(.25, .80, .85), key=(2.0, 2.7, 2.8), rimc=(.6, 2.1, 2.5), opens=(.40, .26), looks=(.05, .0), sway=(.09, .03, .05), more=more, seed=24)

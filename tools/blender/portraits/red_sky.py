# Red Sky says the hill forecast in rhyme, as the shepherd did, and listens for one cracked bell.
from masks import *
T = 2*math.pi; E = Echo(seed=47, pieces=8, man=.85, age=.72, weight=.25, shape={'x-cheek-volume-decr': .4}, mat=porcelain('weathered', (.52, .49, .45), .9, .6)).build().stand('bellows'); E.inside(soul('ember', 8, .5, (1.0, .30, .08))); HIDE = leather('hide', (.17, .105, .060), .3); FELT = cloth('felt', (.13, .080, .060), 0, worn=.55); WOOL = strand(.10, .4, tint=(.95, .86, .74), odd=.5, rough=.55); WOOD = metal('wood', (.12, .062, .030), .60, .0, metallic=0, wear=.8, bright=(.34, .20, .10), soot=.2)
E.wear(FELT, -1.75, .25, .22, .18); fleece = E.wear(HIDE, only=lambda x, y, z: y < -1.55 - .25*(z > -.4) and not (z > -.5 and abs(x) < .22 - .22*(y + 1.8)), thick=.36, folds=.14, fine=1, edge=.06); edge = lambda a: .82 - .47*np.exp(-(np.abs(a)/1.02)**4)
with E.on('head'): hood = E.shell(HIDE, edge, lambda a, t: .17 + .05*np.sin(5*a + 4*t) + .05*smoothstep(t, .7, 1.0), n=(48, 240), thick=.05)
E.hair(WOOL, 26000, lambda p: np.ones(p.shape[:-1]), lambda p, n: n + np.array([0, -.4, .1]), .26, lift=.8, messy=.55, curl=1.5, thick=.0085, steps=8, over=hood, seed=5, off=.0)
arms_down(E)
count = 15000; r = np.random.default_rng(3); [setattr(m, 'show_viewport', True) for m in fleece.modifiers if m.type == 'ARMATURE']; bpy.context.view_layer.update(); me = fleece.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); p = G(np.array([q.co[:] for q in me.vertices]) - E.mid); o = G(np.array([q.normal[:] for q in me.vertices])); pick = r.choice(np.flatnonzero((p[:, 1] > -4.6)), count); k = 8; q = p[pick] + r.normal(0, .035, (count, 3)); c = r.uniform(0, 6, (count, 3)); out = [q]
for j in range(1, k): q = q + (o[pick]*.030*(1 - j/k) + .034*np.sin(c + j*1.1) + [0, -.012, .004]); out.append(q)
E.strands(WOOL, np.stack(out, 1), .0085, bone='spine01'); E.dressed()
with at(parent=E.body):  # a crook
    x = 1.62; p = curve([(x + .10, -4.6, .55), (x, -1.6, .45), (x - .04, .55, .30), (x - .02, 1.15, .28)], 60); a = np.linspace(0, 1.32*math.pi, 40); hook = np.stack([x - .02 - .34 + .34*np.cos(a), 1.15 + .36*np.sin(a), .28 + 0*a], -1); tube(np.concatenate([p, hook[1:]]), np.concatenate([np.full(60, .052), np.linspace(.052, .036, 39)]), WOOD, 14); [lathe((x - .01, y, .36 - .06*(y + .6)), (0, 1, -.06), [(0, .062), (.05, .068), (.10, .062)], GOLD, 20, .006) for y in (.95, -.6)]
bell = group('bell', E.body)
with at(parent=bell):
    B0 = metal('bell', (.36, .20, .065), .40, .25, bright=(.75, .52, .24), soot=.5); prof = [(0, .02), (-.03, .11), (-.08, .155), (-.20, .185), (-.36, .235), (-.45, .30), (-.49, .325), (-.49, .29), (-.40, .22), (-.1, .13)]; n = 96; a = np.linspace(.065, T - .065, n); w = np.array(prof); jag = .035*np.sin(np.arange(len(prof))*2.4); V = [np.stack([rr*np.sin(a + j), np.full(n, y), rr*np.cos(a + j)], -1) for (y, rr), j in zip(prof, jag)]; mesh('bell', np.concatenate(V), grid(len(prof), n, False), B0, solid=False).modifiers.new('t', 'SOLIDIFY').thickness = .02; lathe((0, .0, 0), (0, 1, 0), [(-.05, .05), (.05, .05), (.07, .02)], B0, 20, .006); tube(np.stack([.07*np.sin(np.linspace(0, T, 24)), .11 + .07*np.cos(np.linspace(0, T, 24)), 0*np.linspace(0, T, 24)], -1), .016, IRON, 8)
clap = group('clap', E.body)
with at(parent=clap): rod((0, -.05, 0), (0, -.45, 0), .014, IRON, 8); ball((0, -.50, 0), .062, IRON, seg=20)
HANG = np.array([.02, -2.02, .92])
with at(parent=E.body): [rope(curve([(s*.62, -1.62, .25), (s*.40, -1.86, .68), HANG + [0, .14, 0]], 30), .022, plain('cord', (.10, .06, .035), .9)) for s in (1, -1)]
def more(t): w = .20*math.sin(T*2*t)*(.35 + .65*math.sin(math.pi*t)**2); bell.matrix_local = to_blender(move(*(HANG + [0, .06, 0])) @ turn('Z', w) @ turn('X', -.06)); clap.matrix_local = to_blender(move(*(HANG + [0, .06, 0])) @ turn('Z', -.6*w + .22*math.sin(T*2*t - .9)*(.35 + .65*math.sin(math.pi*t)**2)) @ turn('X', -.06))
more(0); E.pose(-.24, .05, .08); echo(E, aim=(.05, -.42, -.3), dist=16.2, far='isobars', colour=(.22, .050, .030), light=(1.0, .22, .06), glow=3.0, key=(3.4, 1.55, .85), fill=(.45, .10, .10), rimc=(3.2, .62, .22), more=more, seed=27)

# Sudden Squall, cut off on a vowel. The rest of the warning is on the wax cylinder.
from masks import *
T = 2*math.pi; E = Echo(seed=52, pieces=9, man=.72, gap=.009, mood={'mouth-open': .55, 'eyebrows-*-inner-up': .4, 'eye-*-closure': .85}); hole = shard(.62, -.55, .46, 4, 9, 1.15); cheek = E.whole; E.open(hole).build(); E.inside(bare=[((.55, -.55, -.05), .95)])
v, t = cut(*cheek, -hole(cheek[0][:, REST]) - .01); parts = np.random.default_rng(6); seeds = np.stack([parts.uniform(.25, 1.0, 9), parts.uniform(-1.05, -.05, 9), parts.uniform(-.7, .2, 9)], -1); E.loose = {}  # what broke out of it hangs in the air
for k, w, u in broken(v, t, seeds, .008): c = w[:, REST].mean(0); g = group('bit', E.head); w[:, NOW] -= c; w[:, OPEN] -= c; E.make('piece', w, u, E.mat, .05, g); E.loose[k] = g, c
E.stand('cables').bust(seed=31, pieces=12); hot, dim = shining('signal', (.35, .85, 1.0), 9)
wax = metal('wax', (.20, .085, .030), .38, .0, metallic=0, wear=.5, bright=(.42, .22, .10), soot=.1); roll = group('roll', E.head); M = move(.46, -.58, -.02) @ turn('Y', -.22) @ turn('Z', .08) @ grow(1.12)
with at(parent=roll):
    n = 46; prof = [(-.46 + .92*k/(n*4), .235 + .009*math.cos(k/4*T)) for k in range(n*4 + 1)]; lathe((0, 0, 0), (1, 0, 0), prof, wax, 80, 0); lathe((0, 0, 0), (1, 0, 0), [(-.60, .05), (-.60, .17), (-.47, .20), (-.47, .05)], BRASS, 48, .01); lathe((0, 0, 0), (1, 0, 0), [(.47, .05), (.47, .20), (.53, .205), (.55, .17), (.74, .055), (.86, .05)], BRASS, 48, .01); [box((.51, .13*math.cos(a), .13*math.sin(a)), (.045, .025, .025), GRAPHITE, .006) for a in np.arange(5)*T/5]
arm = group('arm', E.head)
with at(parent=arm):
    rod((-.62, .40, .10), (.86, .40, .10), .022, STEEL, 12); [lathe((x, .40, .10), (1, 0, 0), [(-.05, .05), (.05, .05)], BRASS, 20, .01) for x in (-.55, .80)]
with at(parent=arm): needle = group('needle', arm)
with at(parent=needle): lathe((0, .40, .10), (1, 0, 0), [(-.07, .06), (.07, .06)], BRASS, 24, .01); tube(curve([(0, .42, .10), (0, .44, .24), (0, .36, .33), (0, .25, .22)], 20), .022, GOLD, 10); lathe((0, .37, .335), (0, .45, 1), [(-.02, .09), (.02, .10), (.05, .10), (.055, .075), (.03, .07)], GOLD, 32, .006); lathe((0, .37, .335), (0, .45, 1), [(.030, .072), (.036, .01)], hot, 24, 0)
E.comb((.50, -.25, -.45), (.75, .1, .65), wide=.62, live=.45, seed=6); g = glimmer((.55, -.15, .30), 5, parent=E.head); E.pose(-.30, .03, -.09); r = np.random.default_rng(8); drift = {k: (0, r.uniform(0, 6, 3), r.normal(size=3)) for k in E.loose}; away = {k: (c - [.30, -.45, -.6])*[1.15, .75, .55] + [.20, .06, .12] + r.uniform(-.06, .06, 3) for k, (_, c) in E.loose.items()}
with at(parent=E.head): crumbs = [(slab(r.uniform(-1, 1, (1, 2)) + np.array([(math.cos(a)*w, math.sin(a)*w) for a, w in zip(np.arange(5)*T/5 + r.uniform(-.3, .3, 5), r.uniform(.5, 1.1, 5))]), .35, BISCUIT, .05), r.uniform(.018, .045), np.array([r.uniform(.8, 1.75), r.uniform(-1.6, .2), r.uniform(-.2, .8)]), r.uniform(0, 6, 3)) for _ in range(22)]
def more(t):
    roll.matrix_local = to_blender(M @ turn('X', -T*4*t)); arm.matrix_local = to_blender(M); needle.location.x = -.30 + .55*t if t < .96 else .25 - .55*(t - .96)/.04; k = falter(t, .62, 5); dim(k); g.data.energy = 5*k; SOUL.node_tree.nodes['all'].outputs[0].default_value = .25 + .75*k
    for name, (o, c) in E.loose.items(): _, ph, ax = drift[name]; q = away[name] + .035*np.sin(T*t + np.array(ph)); o.matrix_local = to_blender(move(*(c + q)) @ turn('X', ax[0]*.35 + .10*math.sin(T*t + ph[0])) @ turn('Y', ax[1]*.35 + .10*math.sin(T*t + ph[1])) @ turn('Z', ax[2]*.3))
    for o, w, p, ph in crumbs: q = p + .05*np.sin(T*t + ph); o.matrix_local = to_blender(move(*q) @ turn('X', ph[0] + .5*math.sin(T*t)) @ turn('Y', ph[1] + .5*math.sin(T*t + 1)) @ grow(w))
more(0); echo(E, aim=(.18, -.36, -.3), far='slats', colour=(.045, .060, .095), more=more, seed=22)

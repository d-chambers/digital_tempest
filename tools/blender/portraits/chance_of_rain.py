# Chance of Rain wears the coat a porter left at the station on the promise of a dry day, and still checks the odds.
from masks import *
T = 2*math.pi; E = Echo(seed=43, pieces=8, man=.80, age=.62, calm=.0, mood={'eyebrows-*-inner-up': .3}).build().stand('bellows'); E.inside(); WOOL = cloth('wool', (.040, .055, .095), 0, worn=.55); TRIM = cloth('trim', (.20, .035, .025), 0, worn=.6); neck = lambda x, z: math.hypot(x, z + .62)
E.wear(WOOL, -1.95, .0, .20, .13); E.wear(WOOL, only=lambda x, y, z: z > -.6 and -.55 < x < .95 - .1*(y + 2) and y < -1.9, thick=.31, folds=.05, fine=2, edge=.07);
with E.on('spine01'):
    a = np.linspace(.30, T - .30, 120); k = np.linspace(0, 1, 9); A, K = np.meshgrid(a, k); R = .92 + .18*K; mesh('collar', np.stack([R*np.sin(A)*1.04, -2.18 + .72*K + .10*np.cos(A)*(-1), -.72 + R*np.cos(A)*.98 + .10*K*np.cos(A)], -1).reshape(-1, 3), grid(9, 120, False), WOOL).modifiers.new('t', 'SOLIDIFY').thickness = .11
    a = np.linspace(.30, T - .30, 120); tube(np.stack([1.115*np.sin(a)*1.04, -1.46 - .10*np.cos(a), -.72 + 1.115*np.cos(a)*.98 + .10*np.cos(a)], -1), .032, TRIM, 10)
    for s in (1, -1):
        with at(move(s*.60, -1.82, .33), turn('Y', s*.62)): mark(.115, GOLD, .02)
def button(x, y):
    h = E.tree.ray_cast(Vector((x, y, 4)), Vector((0, 0, -1)))[0]
    with E.on('spine01'): lathe((x, y, h[2] + .40), (0, .1, 1), [(-.04, .10), (.02, .105), (.05, .08), (.06, .06), (.045, .05)], BRASS, 28, .008)
[button(x, y) for x in (-.36, .62) for y in (-2.42, -2.98)]; E.dressed()
with at(parent=E.head):  # the odds
    p, o = E.ray(.02, .52); D = facing(rows(o + [0, .0, .25]), p + o*.0); d = at(D); d.__enter__(); hoop((0, 0, 0), (0, 0, 1), [(-.12, .33), (.05, .33), (.05, .365), (.09, .375), (.125, .35), (.125, .315), (.07, .30)], BRASS, 72, .008); lathe((0, 0, 0), (0, 0, 1), [(.04, .31), (.062, .31)], plain('dial', (.60, .56, .46), .5), 64, 0); rivets([(.352*math.sin(a), .352*math.cos(a), .11) for a in np.arange(8)*T/8 + .39], (0, 0, 1), GOLD, .016)
    for i in range(21): a = -2.2 + .22*i; w = i % 5 == 0; q = np.array([math.sin(a), math.cos(a), 0]); rod(q*(.205 if w else .235) + [0, 0, .066], q*.272 + [0, 0, .066], .0075 if w else .004, INK, 6)
    a = np.linspace(1.35, 2.2, 14); tube(np.stack([.262*np.sin(a), .262*np.cos(a), 0*a + .066], -1), .011, RED, 6); ball((0, -.13, .062), .030, plain('drop', (.05, .16, .30), .3), (1, 1.4, .3), 14); d.__exit__(None, None, None)
hand = group('hand', E.head)
with at(parent=hand): slab([(-.012, -.07), (.012, -.07), (.006, .235), (-.006, .235)], .008, RED, 0); lathe((0, 0, 0), (0, 0, 1), [(-.01, .026), (.02, .026), (.028, .012)], BRASS, 20, .004)
run = drops(E, [(-.42, -.10, -1.02, .10), (.30, -.14, -1.0, .55), (.50, -.02, -.95, .82), (-.24, -.16, -.70, .40), (-.55, .55, -.9, .68), (.16, -.25, -1.08, .22)], .030)
def more(t): turn_ = lambda t: .25 + .95*once(t, .28, .30, .10) + .05*math.sin(T*7*t)*(1 + 2*once(t, .30, .28, .05)); hand.matrix_local = to_blender(D @ move(0, 0, .085) @ turn('Z', -turn_(t))); run(t)
more(0); E.pose(.24, .08, -.04); echo(E, far='slats', colour=(.055, .070, .090), more=more, seed=23)

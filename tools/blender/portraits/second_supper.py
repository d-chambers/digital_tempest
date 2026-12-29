# Second Supper, two bowls and one spoon: one mouth is eating, and the other keeps its bite for somebody.
from growths import *
den(-3.0, seed=8); scales(1.55, 10, 2, -1.4); A, C = np.array([-.62, .92, .28]), np.array([.74, -.18, .34])
hide = carve(lambda p: smax(smax(smin(smin(ell(p, (0, .35, -.75), (1.75, 1.95, 1.0)), ell(p, A - [0, 0, .25], (.98, .98, .50)), .3), ell(p, C - [0, 0, .25], (.82, .82, .50)), .3), -ell(p, A + [0, 0, .1], (.70, .66, .8)), .12), -ell(p, C + [0, 0, .1], (.55, .52, .8)), .12) + .045*lumps(p, 2.5, 6) + .013*lumps(p, 8), (-2.1, -1.8, -1.9), (2.1, 2.6, .9), .038, PALE, 'body')
open_ = lambda p, q, t: A + (p - A)*(1 + np.array([.07, .12, 0])*wave(t, 3)); chew = lambda p, q, t: C + (p - C)*(1 - np.array([.06, .05, 0])*wave(t, 4, .1))
with moving(open_), at(move(*A), turn('Y', .12)): maw(.66, SORE, ((.14, .98, 17, .42), (-.22, .86, 14, .42), (-.62, .70, 11, .36)), FANG, .95); tube(curve([(0, -.35, -.9), (.02, -.30, -.2), (.08, -.42, .25), (.16, -.70, .52), (.13, -.92, .50)], 50), .19*np.sin(np.linspace(1.2, 3.0, 50)) + .01, RAW, 24, 'tongue')
with moving(chew), at(move(*C), turn('Y', -.14)): maw(.50, SORE, ((.16, .90, 15, .72), (-.10, .80, 13, .55)), FANG, .95); ball((0, 0, -.42), .36, CAUL, seg=36, name='bite'); ball((0, 0, -.55), .24, YOLK, name='bite')
glow(A + [0, 0, -.75], 16, size=.1); glow(C + [0, 0, -.30], .8, size=.1)
for x, y, r in ((.62, 1.30, .22), (.98, 1.06, .13), (.40, 1.66, .13), (1.10, 1.42, .09), (-.62, -.34, .17), (-.98, -.14, .10), (-.30, -.56, .10), (.24, .52, .10)): p, n = front(hide, x, y); eye(p, r, n + [0, 0, .7], BROW, .95, GLARE if r > .16 else EYE)
bristles(hide, 380, .20, .007, lambda p, n: n[:, 2] > 0); beads(*pick(hide, 60, lambda p, n: n[:, 2] > .3), dice.uniform(.015, .05, 60))
def bowl(c, fill):
    with still(), at(move(*c), turn('X', .30), turn('Z', .05)): lathe((0, 0, 0), (0, 1, 0), [(-.62, .30), (-.60, .36), (-.52, .40), (-.40, .56), (-.18, .70), (0, .76), (.035, .78), (.035, .74), (0, .71), (-.20, .63), (-.38, .48), (-.46, .10)], TIN, 60, .012); (lathe((0, 0, 0), (0, 1, 0), [(-.30, .05), (-.16, .64), (-.13, .60), (-.12, .02)], BROTH, 50, .01) if fill else None)
TIN = metal('tin', (.20, .19, .17), .40, .45, bright=(.62, .56, .46)); BROTH = simple('broth', (.20, .115, .030), .06, Subsurface_Weight=.4, Subsurface_Radius=(1, .5, .2), Subsurface_Scale=.15, Coat_Weight=1.0, Coat_Roughness=.02)
bowl((-.92, -1.72, 1.0), True); bowl((.92, -1.84, 1.0), False)
for i, (x, z) in enumerate(((-1.12, 1.22), (-.74, 1.02), (-.95, .86), (-.66, 1.32))):
    with moving(lambda p, q, t, i=i: swing(p, q.mean(0), (0, 1, 0), .5*wave(t, 1 + i % 2, i*.3))), at(move(x, -1.80, z), turn('Y', i*1.9), turn('X', -1.35), grow(.27)): larva()  # half of every meal
with still(): d = np.array([.52, 1.0, -.20]); s = np.array([-.72, -1.86, 1.25]); tube(curve([s, s + d*.75, s + d*1.25 + [.06, 0, 0]], 40), np.linspace(.035, .055, 40), TIN, 12, 'spoon')
for s in (1, -1):
    for i in range(3): leg((s*2.4, -1.0 - .5*i, -.2), (s*(2.02 - .1*i), -.85 - .42*i, .95), (s*(1.62 - .02*i), -1.62 - .20*i, 1.25), .095, .12)
walk(hairs=18); drool(A + [.16, -.96, .52], .85, .026, .085, .4); drool(A + [-.30, -.62, .22], .35, .016, .05); drool(C + [-.05, -.48, .22], .55, .020, .065); sitting()

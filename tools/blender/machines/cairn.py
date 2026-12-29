# The Ore cairn: the Hiveswarm's nest. A heap of spit and ore with a mouth at its foot, eggs packed round it, and things that have
# not come out yet: hooked legs feel their way out of its holes, and in a bag on its flank something large is curled up.
from hive import *
CRUST = flesh('crust', (.20, .125, .070), (.13, .065, .040), (.028, .014, .012), (.050, .012, .014), paint=1.0, marks=.24, much=.46, seed=1.6, veins=.7, boils=.3, under=.8, folds=1.4, thin=.22); LIP = flesh('lip', (.46, .13, .08), (.32, .06, .05), (.09, .012, .015), (.18, .01, .02), boils=0, relief=.9)
SOCKET = flesh('socket', (.40, .20, .13), (.32, .11, .08), (.10, .025, .022), (.18, .02, .03), boils=0, relief=.6); LEG = shell('leg', (.016, .007, .006), (.075, .026, .014), (.34, .17, .08), rough=.10, relief=.3); ROPE = simple('rope', (.24, .13, .055), .12, Subsurface_Weight=.5, Subsurface_Radius=(.8, .4, .15), Subsurface_Scale=.3, Coat_Weight=1.0)
BAG = jelly('bag', (.95, .50, .18), (.50, .20, .09), (.34, .04, .03), clear=.94, veins=.6); LARVA = shell('larva', (.030, .010, .007), (.090, .032, .016), (.26, .13, .07), rough=.12, relief=.4); LODE = ore('lode', .55, .38)

# ---- The heap: it winds as it climbs, with ribs of spit run down its sides
def ribs(u, a): t = a + u*2.4; return 1 + .085*np.sin(t*5) + .045*np.sin(t*11 + u*9) + .045*np.sin(u*52 + 2*np.sin(a*2)) + .06*np.sin(a*2 + 1)
heap_ = Trunk([(0, 0, -.25, 0), (.3, 0, 1.9, 0), (.65, .10, 4.9, -.10), (.9, 0, 7.0, 0), (1, 0, 7.7, 0)], [(0, 4.95, 4.95), (.08, 4.45, 4.45), (.30, 3.55, 3.50), (.55, 2.45, 2.40), (.78, 1.55, 1.55), (.93, 1.05, 1.05), (1, .95, .95)], ribs, 420); heap_.skin('heap', CRUST, lambda p: np.maximum(p, [-99, .02, -99]), 420)
top = np.array([0, 7.72, 0])
with at(frame(top, (0, 0, -1), (0, 1, 0))): maw(1.02, LIP, ((.05, .95, 14, .55), (-.35, .80, 12, .45)), squash=1.0, name='top')
for i in range(8): a = i*.785 + rng.normal(0, .12); d = np.array([math.cos(a), 0, math.sin(a)]); l = rng.uniform(.75, 1.35); jaw([top + d*1.05 + [0, -.55, 0], top + d*1.55 + [0, .35*l, 0], top + d*1.60 + [0, 1.15*l, 0], top + d*1.0 + [0, 1.75*l, 0]], (.30, .27, .16, .02), HORN, name='crown')
for y, count, r in [(.90, 11, .95), (3.3, 7, .85), (5.5, 6, .68)]:  # ore grown through it in rings
    for i in range(count):
        a = 2*math.pi*(i + rng.uniform(-.25, .25))/count + y; u = float(np.interp(y, heap_.c[:, 1], heap_.u)); p, nn = heap_.at(u, a, .05)
        if y < 1 and p[2] > 2.6 and abs(p[0]) < 2.3: continue
        rock(p, r*rng.uniform(.8, 1.2), (1, 1.15, .8), rng.uniform(0, 3), LODE)

# ---- The mouth at its foot
m = np.array([0, 2.35, 4.05]); look = unit([0, .24, .97]); ball(m - look*1.75, 1.95, CRUST, (1.05, .95, .95), 60, 'heap')
with at(frame(m, np.cross(look, [1, 0, 0]), look)):
    maw(1.42, LIP, ((.12, .98, 17, .56), (-.25, .84, 14, .48), (-.65, .66, 11, .38)))
for x, l, e in ((.3, 1.15, .20), (-.75, .75, .14), (1.0, .6, .11), (-.2, .6, .10)): string((x, 1.12 + .15*abs(x), 4.55), (x, max(.18, 1.12 + .15*abs(x) - l), 4.65), 0, .06, e)
for a, b in [((-1.3, 2.7, 4.45), (1.1, 3.0, 4.35)), ((-.9, 3.3, 4.1), (.2, 1.3, 4.6)), ((.8, 3.4, 4.1), (.9, 1.5, 4.6))]: string(a, b, .10, .05)

# ---- Holes with eyes in them, where the legs come out
now = JOB['poses']['stand']
for i in range(0, len(now['hips'])//4, 2):
    h = np.array(now['hips'][4*i:4*i + 3]); y = h[1]; a = math.atan2(h[2], h[0]); u = float(np.interp(y, heap_.c[:, 1], heap_.u)); p, nn = heap_.at(u, -a, .0); r = .74
    with at(frame(p + nn*.12, np.cross(nn, unit(np.cross([0, 1, 0], nn))), nn)): k = np.linspace(0, 6.283, 36); tube(np.stack([np.cos(k), np.sin(k), .06*np.sin(k*4)], -1)*r, .24*(1 + .2*np.sin(k*7 + i)), LIP, 16, 'hole'); ball((0, 0, -.12), r*.98, HOLLOW, (1, 1, .55), 30, 'hole'); eyes([(.24, .22, .30, .17), (-.18, .30, .28, .13), (.02, .02, .38, .15), (-.34, .02, .24, .10)], None)
legs(LEG, hairs=30, hair=.6, thorns=5)

# ---- Eggs round its foot, a few higher up, and the bag
nest = [(a, r) for a, r in zip(np.linspace(.50, 5.78, 17) + rng.normal(0, .05, 17), rng.uniform(.52, .88, 17))]
for i, (a, r) in enumerate(nest): d = np.array([math.sin(a), 0, math.cos(a)]); egg(d*(4.55 - .3*r + .35*(i % 2)) + [0, r*.72, 0], unit(d + [0, .75, 0]), r, SOCKET)
for u, a, r in [(.46, -2.35, .55), (.41, -2.6, .44), (.50, -2.65, .40), (.55, .45, .50), (.50, .22, .40), (.72, 1.9, .40), (.44, 2.0, .52), (.40, 2.25, .42)]: p, nn = heap_.at(u, a, r*.35); egg(p, nn, r, SOCKET)
b = np.array([-2.75, 3.75, -1.9]); out = unit([-.8, .15, -.6]); ball(b, 1.55, BAG, (1.0, 1.25, 1.0), 90, 'bag'); ball(b - out*.95, 1.05, YOLK, (.9, 1.2, .9), 30, 'yolk')
with at(frame(b + out*.80, out, (0, 1, 0))):  # what is in it: ringed, legged, and folded nose to tail
    a = np.linspace(-2.7, 1.9, 90); k = np.linspace(0, 1, 90); fat = .33*np.clip(np.sin(np.pi*(k*.84 + .12)), 0, 1)**.6*(1 + .16*np.sin(k*75)); line_ = np.stack([np.cos(a)*.74, .16*np.sin(a*1.5), np.sin(a)*.92], -1); tube(line_, fat, LARVA, 20, 'larva'); ball(line_[-1], .34, LARVA, (1, .9, 1.1), 24, 'larva'); ball(line_[-1] + [.05, .28, .12], .10, EYE, seg=12, name='larva')
    for i in range(12, 84, 7): tube(np.array([line_[i], line_[i]*[.55, 1, .55] + [0, .30, 0], line_[i]*[.22, 1, .22] + [0, .12, 0]]), [.07, .05, .015], LARVA, 7, 'larva')
k = np.linspace(0, 6.283, 40); f = frame(b - out*.55, out); tube(np.stack([np.cos(k)*1.42, 0*k, np.sin(k)*1.75], -1) @ f[:3, :3].T + f[:3, 3], .30*(1 + .22*np.sin(k*7)), SOCKET, 16, 'socket')

# ---- Ropes of dried spit, and what it was built from
for a0, a1, y in [(1.15, 1.35, 6.3), (2.35, 2.75, 5.8), (3.55, 3.35, 6.5), (4.35, 4.75, 5.6), (5.35, 5.15, 6.2), (.30, .55, 5.7)]:
    u = float(np.interp(y, heap_.c[:, 1], heap_.u)); p, _ = heap_.at(u, math.pi/2 - a0, -.05); g = np.array([math.sin(a1)*5.15, .02, math.cos(a1)*5.15]); k = np.linspace(0, 1, 40); q = p + (g - p)*k[:, None]; q[:, 1] -= .9*np.sin(k*np.pi); tube(q, .09 + .16*np.abs(k*2 - 1)**2.5 + .015*np.sin(k*50), ROPE, 12, 'rope')
swallowed((-1.0, 5.2, -1.0), (-2.6, 8.0, -1.9), .30); swallowed((2.0, 3.6, -1.5), (4.3, 5.6, -2.5), .27); wheel((2.55, 4.35, 1.15), (.75, .45, .45), .85, .16)
with at(move(1.35, 5.55, -1.35), turn('Y', .8), turn('X', -.5)): box((0, 0, 0), (.85, .10, .60), WRECK, .04, name='junk'); [box((x, .14, 0), (.07, .08, .56), WRECK, .02, name='junk') for x in (-.5, 0, .5)]

finish(lambda name, now, kind, p, q: p, height=9.6, heap=(3.4, 2.7), far=1.15)

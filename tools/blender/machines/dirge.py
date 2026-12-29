# The Dirge: a maggot the size of a hill, folded under its own weight, that has reared up to raise three heads. Gills hang down its
# sides, eggs swell between the rolls, and dead machines have sunk into the fat of its back.
from hive import *
FAT = flesh('fat', (.60, .50, .29), (.50, .33, .17), (.13, .060, .040), (.17, .045, .040), paint=1.0, marks=.21, much=.43, seed=3.4, veins=.42, under=.45, boils=.42, folds=.6, gut='gut'); NECK = flesh('neck', (.56, .42, .25), (.48, .26, .15), (.13, .05, .040), (.17, .035, .04), veins=.9, boils=.4); LIP = flesh('lip', (.42, .10, .07), (.30, .055, .05), (.09, .012, .015), (.18, .01, .02), boils=0, relief=.8)
SOCKET = flesh('socket', (.50, .26, .18), (.42, .15, .11), (.14, .03, .03), (.22, .02, .04), boils=0, relief=.6); GILL = simple('gill', (.42, .045, .040), .16, Subsurface_Weight=.7, Subsurface_Radius=(1.0, .25, .15), Subsurface_Scale=.3, Coat_Weight=1.0); JAW = horn('jaws', (.020, .007, .006), (.40, .15, .04), .10); PALE = plain('ceramic', (.62, .60, .55), .35, Coat_Weight=.5)

# ---- The body: eleven rolls of fat with deep creases, which split and run into each other
N_ = 11
fold = lambda u, a: np.abs(np.sin(np.pi*(u*N_ + .16*np.sin(a*2 + u*9) + .10*np.sin(a*5 + 1))))
def rolls(u, a): return .85 + .24*fold(u, a)**.55*smooth(u, 0, .08) + .03*np.sin(a*3 + u*21)
body = Trunk([(0, 0, 1.15, -5.05), (.10, 0, 1.65, -4.35), (.28, 0, 2.20, -2.7), (.45, 0, 2.95, -.95), (.60, 0, 4.35, .30), (.74, 0, 6.05, .75), (.86, 0, 6.85, 1.75), (.95, 0, 6.35, 2.85), (1, 0, 5.95, 3.45)], [(0, .70, .60), (.07, 1.75, 1.25), (.25, 2.95, 2.15), (.45, 3.25, 2.60), (.60, 2.95, 2.45), (.74, 2.35, 2.05), (.87, 2.05, 1.75), (.96, 1.85, 1.60), (1, 1.45, 1.30)], rolls, 520)
def rests(p): p = p.copy(); y = p[..., 1]; d = np.clip(1.3 - y, 0, 1.5); p[..., 0] *= 1 + .10*d; p[..., 2] += .22*d*np.sign(p[..., 2] - .5)*(p[..., 2] > .5); p[..., 1] = np.where(y < .7, .05 + .65*np.exp((y - .7)*1.3), y); return p
o = body.skin('body', FAT, rests, 320); A_ = np.linspace(0, 2*np.pi, 320, endpoint=False)[None]; U_ = body.u[:, None]; tint(o, 'gut', smooth(fold(U_, A_), .50, .06)*smooth(U_, .02, .1))
roll = lambda k: (k + .5)/N_
for k in range(1, 9):  # on each roll: gills fanned out at the shoulder, a hole to breathe through, and a stub of a leg with a hook
    for s_ in (-1, 1):
        turn_ = lambda a: math.pi/2 - s_*(math.pi/2 - a); p, nn = body.at(roll(k), turn_(.62), -.08); big = math.sin(.35 + k*.30)*.55 + .75
        for i in range(6): w = (i - 2.5)*.30; d = unit(nn + [0, .25, w*1.1]); l = big*rng.uniform(.8, 1.2)*(1.15 - .12*abs(i - 2.5)); q = np.linspace(0, 1, 26)[:, None]; tube(p + [0, 0, w*.35] + d*l*q + np.array([s_*.25, -.75, -.25])*l*q**2.2, (.14*(1 - q[:, 0])**.5 + .02)*(1 + .28*np.sin(q[:, 0]*44)), GILL, 9, 'gill')
        ball(p, .30, SOCKET, seg=18, name='gill'); p, nn = body.at(roll(k), turn_(.02), -.02); ball(p, .27, SOCKET, (.7, 1.1, .9), 20, 'hole'); ball(p + nn*.13, .19, HOLLOW, (.7, 1.1, .8), 16, 'hole')
        a = -.62 if k < 5 else -.75; p, nn = body.at(roll(k), turn_(a), -.12); claw = .8 + .5*smooth(k, 4, 8); p[1] = max(p[1], .45); d = unit(nn + [0, -.35, .2]); q = np.linspace(0, 1, 16)[:, None]; tube(p + d*q*.72*claw, .34*claw*(1 - .45*q[:, 0])*(1 + .10*np.sin(q[:, 0]*24)), NECK, 14, 'stub'); jaw([p + d*.62*claw, p + d*1.0*claw + [0, .05, .10], p + d*1.15*claw + [0, -.35, .25]], (.13, .13, .08, .015), HORN, name='stub')
tail = np.array([0, 1.25, -5.0])  # its end has a face of its own: two plates to breathe through, in a ring of soft cones
with at(frame(tail, (0, .28, -.96), (0, 1, 0))):
    ball((0, -.12, 0), .98, SOCKET, (1.1, .35, .95), 32, 'tail')
    for s_ in (-1, 1):
        ball((s_*.42, .18, .05), .34, HORN, (1, .45, 1.15), 24, 'tail')
        for i in (-1, 0, 1): ball((s_*.42 + i*.17, .33, .05), .16, HOLLOW, (.32, .30, 1.1), 14, 'tail')
    for i in range(11): a = 2*math.pi*i/11; q = np.linspace(0, 1, 14)[:, None]; d = np.array([math.cos(a), 0, math.sin(a)*.9]); tube(d*.92 + (d*.45 + [0, .55, 0])*q, .20*(1 - q[:, 0])**.7 + .02, NECK, 12, 'tail')
p, nn = body.scatter(240, (.05, .9), (.2, 2.95)); spikes(p, nn + [0, 0, -.5], rng.uniform(.3, .75, 240), .024)

# ---- Three heads. Each is built looking along z, at half its width
def headed(r, side, heap):
    with at(grow(r)):
        maw(1.0, LIP, name='maw' + side)
        for s_, s in ((1, 'R'), (-1, 'L')):
            name = f'jaw{s}{side}'; hinge(name, (s_*1.05, -.15, -.25), (0, s_, 0)); jaw([(s_*1.0, -.15, -.30), (s_*1.62, -.12, .35), (s_*1.52, -.18, 1.15), (s_*.72, -.28, 1.72), (s_*.10, -.32, 1.78)], (.36, .40, .29, .17, .02), JAW, [(.36, .40), (.50, .55), (.64, .30)], name=name); ball((s_*1.05, -.15, -.25), .46, LIP, seg=26, name='maw' + side)
        eyes([(x, y, z, e) for x, y, z, e in heap], (0, -.2, -.45))
        for x, l, e in ((.15, 1.9, .14), (-.45, 1.2, .10), (.62, .8, .08), (-.2, .6, .07)): a = State.X[:3, :3].T @ np.array([0, -1., 0])/r**2; string((x, -.95 + .3*abs(x), .20), np.array([x, -.95 + .3*abs(x), .20]) + a*l + [0, 0, .04], 0, .042, e, 'maw' + side)
look = lambda c, d: frame(c, np.cross(unit(d), unit(np.cross([0, 1, 0], d))), d)
with at(look((0, 5.72, 3.75), (0, -.20, .98))): headed(1.38, 'g', [(.62, 1.05, -.10, .27), (-.55, 1.15, -.15, .22), (1.05, .78, -.35, .20), (-1.02, .85, -.30, .25), (.12, 1.32, -.30, .17), (-.18, 1.42, -.62, .15), (.72, 1.22, -.62, .16), (-.78, 1.25, -.65, .18), (1.28, .42, -.45, .14), (-1.30, .45, -.42, .16), (.30, 1.42, -.85, .12)])
left = Trunk([(0, -1.4, 4.0, .4), (.35, -2.75, 5.05, .95), (.70, -3.40, 4.75, 2.05), (1, -3.42, 4.02, 2.95)], [(0, 1.15, 1.05), (.35, 1.02, .98), (.7, .95, .90), (1, .84, .78)], lambda u, a: .92 + .14*np.abs(np.sin(np.pi*u*6.5 + .5*np.sin(a*2)))**.6, 200); left.skin('left', NECK, m=130)
with at(look((-3.46, 3.82, 3.22), (-.14, -.24, .96))): headed(.86, 'l', [(.60, 1.02, -.10, .30), (-.50, 1.12, -.20, .24), (.05, 1.28, -.30, .20), (1.08, .60, -.30, .20), (-1.05, .70, -.30, .22), (.40, 1.32, -.65, .16)])
right_ = Trunk([(0, .9, 6.5, .3), (.35, 1.95, 8.15, .35), (.70, 2.45, 8.70, 1.30), (1, 2.55, 8.10, 2.25)], [(0, 1.15, 1.0), (.35, .95, .90), (.7, .86, .82), (1, .74, .70)], lambda u, a: .92 + .14*np.abs(np.sin(np.pi*u*6.5 + .5*np.sin(a*2 + 1)))**.6, 200); right_.skin('right', NECK, m=130)
with at(look((2.56, 7.95, 2.50), (.05, -.25, .96))): headed(.76, 'r', [(-.55, 1.02, -.10, .32), (.55, 1.10, -.15, .26), (0, 1.30, -.35, .22), (1.05, .65, -.35, .20), (-1.08, .60, -.30, .20)])

# ---- Eggs between the rolls
for u, a, r in [(.42, .28, .62), (.375, .40, .50), (.46, .02, .48), (.33, .22, .42), (.30, 2.80, .60), (.355, 2.98, .48), (.26, 3.05, .44), (.58, 2.70, .56), (.625, 2.92, .42), (.215, .62, .46), (.18, .38, .40), (.55, .55, .46), (.67, 2.45, .40), (.17, 2.42, .38)]: p, nn = body.at(u, a, r*.25); egg(p, nn, r, SOCKET)

# ---- What it has eaten: a cab with its windows out, a leg in the air, barrels, a wheel, and a pale fin
with at(move(-.95, 4.95, -1.75), turn('Z', .42), turn('X', -.38), turn('Y', .25)):
    box((0, -.15, 0), (1.05, .62, 1.15), WRECK, .12, .92, 'junk'); box((0, .62, -.10), (.98, .14, .98), WRECK, .06, .85, 'junk'); [box((x, .32, .88), (.09, .30, .12), WRECK, .03, name='junk') for x in (-.88, 0, .88)]; box((0, .28, .55), (.90, .34, .30), HOLLOW, .02, name='junk'); [box((s_*1.02, .10, .10), (.05, .24, .52), HOLLOW, .02, name='junk') for s_ in (-1, 1)]; rivets(line((-.95, -.30, 1.16), (.95, -.30, 1.16), .24) + line((-.95, -.62, 1.16), (.95, -.62, 1.16), .24), (0, 0, 1), WRECK, .06); lathe((.45, .74, -.45), (0, 1, 0), [(0, .20), (.5, .20), (.52, .27), (.66, .27)], WRECK, 18, name='junk'); tube(curve([(-.4, .3, .9), (-.25, .15, 1.7), (.1, -.7, 1.65)], 24), .055, WRECK, 8, 'junk')
def limb_(a, b, r): rod(a, b, r, WRECK, 20, name='junk'); [lathe(np.array(a) + (np.array(b) - a)*k, np.subtract(b, a), [(-.12, r*1.25), (.12, r*1.25)], WRECK, 20, name='junk') for k in (.15, .8)]
limb_((1.1, 4.1, -1.9), (2.0, 6.9, -2.7), .36); limb_((2.0, 6.9, -2.7), (3.45, 6.05, -2.75), .28); ball((2.0, 6.9, -2.7), .50, WRECK, seg=24, name='junk'); box((3.60, 5.75, -2.7), (.48, .20, .78), WRECK, .06, name='junk'); [box((3.60 + x, 5.60, -1.95), (.12, .12, .30), WRECK, .04, name='junk') for x in (-.3, 0, .3)]
swallowed((-.2, 3.6, -3.1), (-.55, 6.3, -4.35), .27); swallowed((-1.6, 3.0, -2.6), (-3.6, 4.6, -3.9), .22); wheel((.95, 5.55, -.55), (.45, .75, -.48), .72, .15)
with at(move(.10, 7.75, -.95), turn('Z', -.30), turn('X', -.5)): s = np.linspace(0, 1, 24); half = .50*np.sin(np.pi*(s*.82 + .18))**.8; slab(np.concatenate([np.stack([half, -1.2 + s*2.7], -1), np.stack([-half, -1.2 + s*2.7], -1)[::-1]]), .16, PALE, .05, 'junk'); box((0, .3, .17), (.05, .7, .02), HOLLOW, .01, name='junk')
for c, r in [((.55, 5.05, -2.35), .55), ((-.35, 5.85, -.35), .60), ((.35, 7.55, -.25), .50), ((1.35, 4.55, -3.0), .50)]: rock(c, r, (1, .75, 1), rng.uniform(0, 3))
for c, out, r in [((1.1, 4.35, -2.0), (.3, .9, -.3), .46), ((-.95, 4.62, -1.75), (-.4, .85, -.3), 1.25), ((-.25, 4.35, -3.4), (-.1, .9, -.4), .40)]: k = np.linspace(0, 6.283, 30); f = frame(c, out); tube(np.stack([np.cos(k), .05*np.sin(k*5), np.sin(k)], -1)*r @ f[:3, :3].T + f[:3, 3], .20*(1 + .22*np.sin(k*7 + r)), SOCKET, 14, 'socket')
for a, b in [((-1.9, 4.6, -1.2), (-.6, 6.0, -.4)), ((.1, 5.2, -2.2), (1.35, 5.1, -2.05)), ((-.3, 5.6, -3.9), (-1.2, 5.55, -2.3)), ((.4, 6.4, -.9), (1.5, 5.6, -2.3)), ((-1.8, 5.35, -2.2), (-2.6, 4.0, -3.1))]: string(a, b, .22, .05)

def bend(name, now, kind, p, q):
    side = {'left': 'l', 'right': 'r'}.get(kind, kind[-1] if kind[:3] in ('jaw', 'maw') else ''); c = q.mean(0)
    if kind == 'eye': side = 'l' if c[0] < -2.2 else 'r' if c[1] > 7.4 and c[0] > 1.4 else 'g'
    p = hinged(kind, p, (now['gape'] - .3)*.70); high = smooth(q[:, 1], 3.2, 7.0)
    if now['moving']:
        k = now['phase']*2*math.pi; p[:, 0] += .28*math.sin(k)*high; p[:, 2] += .22*math.sin(k + .7)*high
        if kind == 'gill': p[:, 1] += .16*np.sin(k*2 + q[:, 2]*1.4)*np.clip(np.linalg.norm(q - c, axis=1), 0, 1)
    if kind == 'grub': p = twitch(p, q, now['phase'] + (.25 if name == 'spit' else 0), .7)
    far = 1.0
    if side == 'l': far = smooth(q[:, 0], -1.6, -3.0) if kind == 'left' else 1.0
    if side == 'r': far = smooth(q[:, 1], 6.9, 8.2)*(1 if kind == 'right' else 0) + (kind != 'right')*1.0
    if side in ('l', 'r') and now['moving']: k = now['phase']*2*math.pi + (1.8 if side == 'l' else 3.6); p[:, 0] += far*.22*math.sin(k); p[:, 1] += far*.20*math.cos(k)
    if name in ('gulp', 'spit'):
        gulp = name == 'gulp'; nose = smooth(q[:, 2], .8, 3.4)*high if side in ('', 'g') else far; p[:, 2] += high*(-.45 if gulp else .30) + nose*(-.35 if gulp else .55); p[:, 1] += nose*(.35 if gulp else -.15)
        if kind == 'body': m = np.array([0, 1.0, -1.0]); fat = smooth(q[:, 1], .2, 1.6)[:, None]*(1 - high)[:, None]; p = p + (p - m)*fat*([.05, .03, .02] if gulp else [-.03, -.02, -.01])
    return p
finish(bend, height=9.6, heap=(5.0, 5.2), far=1.14, aside=.3)

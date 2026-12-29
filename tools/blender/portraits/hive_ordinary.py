# The Hiveswarm's rhythms without a name: whatever the body has grown to knock with, or to listen. hive-0 to hive-11.
from growths import *

def jaws():  # jaws, and too many eyes above them
    den(-3.0, seed=3); scales(1.15, 10, 3, -1.2)
    places = [(-.36, .50, .30), (.36, .50, .30), (-.98, .66, .22), (.98, .64, .23), (-.27, 1.06, .17), (.25, 1.08, .19), (-.76, 1.12, .13), (.74, 1.16, .12), (0, .78, .08), (-1.22, .98, .09), (1.24, .96, .10), (-.52, 1.44, .09), (.50, 1.46, .10), (.02, 1.36, .07), (-.66, .24, .08), (.68, .22, .09)]
    def head(p):
        a = np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1); d = smin(ell(p, (0, .62, -.50), (1.55, 1.18, 1.08)), ell(a, (1.02, -.30, -.10), (.55, .62, .55)), .40); d = smin(d, ell(p, (0, .02, .18), (.72, .22, .42)), .16)
        for x, y, r in places: d = smax(smin(d, ell(p, (x, y, .56 - .20*(x*x + (y - .5)**2)), r*1.45), .10), -ell(p, (x, y, .76 - .24*(x*x + (y - .5)**2)), r*1.02), .08)
        d = smax(d, -ell(p, (0, -.62, .55), (.62, .54, .85)), .20); return d + .035*lumps(p, 3.2) + .012*lumps(p, 9)
    skull = carve(head, (-1.8, -1.3, -1.6), (1.8, 2.0, 1.1), .032, OX, 'head')
    for x, y, r in places: p, n = front(skull, x, y); eye(p + [0, 0, .25*r], r*1.0, (x*.30, (y - .7)*.2, 1), BROW if r > .16 else None, .95, GLARE if r > .16 else EYE, socket=False)
    with at(move(0, -.62, .12)), moving(lambda p, q, t: p + (p - [0, -.62, .1])*[.05, .10, 0]*wave(t, 3)): maw(.54, SORE, ((.12, .98, 15, .55), (-.30, .84, 13, .46), (-.75, .66, 10, .36)), FANG, .92)
    glow((0, -.62, -.62), 5, size=.10)
    for s in (1, -1):
        with hum((s*1.05, -.35, .35), (0, 0, 1), s*.045, 3, .2*s): jaw([(s*1.05, -.20, .30), (s*1.50, -.75, .62), (s*1.42, -1.50, .86), (s*.86, -2.02, .98), (s*.16, -2.02 + .05*s, 1.02)], [.30, .33, .27, .17, .02], CLAW, ((.42, .30), (.55, .36), (.68, .26), (.80, .18)), ridge=.03); drool((s*.86, -2.12, .98), .32, .016, .05)
        with hum((s*.36, -1.05, .5), (1, 0, 0), .16, 4, .3 + .2*s): tube(curve([(s*.40, -.98, .45), (s*.52, -1.25, .80), (s*.36, -1.52, .95), (s*.24, -1.60, .92)], 40), .085*(1 - np.linspace(0, .75, 40))*(1 + .16*np.sin(np.linspace(0, 26, 40))), LIMB, 14, 'palp')
        with hum((s*.42, 1.65, .1), (0, .3, 1), .07, 2, .1 + .3*s): feeler([(s*.46, 1.55, .05), (s*.80, 2.10, .50), (s*1.45, 2.28, .80), (s*2.15, 1.75, 1.0)], .085)
    bristles(skull, 420, .20, .007, lambda p, n: (n[:, 2] > .1) & (p[:, 1] < 1.9)); bristles(skull, 60, .55, .012, lambda p, n: (p[:, 1] > .9) & (n[:, 2] > 0)); beads(*pick(skull, 46, lambda p, n: n[:, 2] > .4), dice.uniform(.015, .045, 46))
    drool((-.18, -1.06, .60), .75); drool((.20, -1.10, .62), .42, .018, .055); sitting()

def drum():  # a drum of skin, held tight by the legs around it
    gorge(2.1, -.4, 5, 9, MURK); beat = lambda t: sum(once(t, a, .0, .035)*k for a, k in ((.30, 1), (.52, .8), (.68, 1))); C = np.array([0, .10, 0])
    def skin_(p, q, t):
        r = np.hypot(*(q - C)[:, :2].T); ring_ = sum(k*np.exp(-(t - a)*13)*np.sin(r*13 - TAU*12*(t - a))*(t > a) for a, k in ((.335, 1), (.555, .8), (.715, 1))); p = p.copy(); p[:, 2] += (.07*ring_*np.clip(1.15 - r, 0, 1) - .12*beat(t)*np.exp(-r*r*7))*1.0; return p
    k, v = np.linspace(.001, 1, 110)[:, None], np.linspace(0, TAU, 180, endpoint=False)[None]; r = 1.22*k*(1 + .035*np.sin(9*v)*k**6); z = .10 - .16*np.exp(-(k/.22)**2) + .035*np.sin(9*v + .5)*k**3 + .010*np.sin(k*46)*(1 - k)
    with at(move(*C)):
        with moving(skin_): mesh('drum', np.stack([r*np.cos(v), r*np.sin(v), z*np.ones_like(r)], -1).reshape(-1, 3), grid(110, 180, True), film('drum', (.74, .56, .34), (.60, .30, .17), (.16, .020, .020), .62, .85, (1, .42, .12)))
        a = np.linspace(0, TAU, 160); tube(np.stack([np.cos(a), np.sin(a), 0*a + .06], -1)*(1.26 + .035*np.sin(9*a))[:, None]*[1, 1, 1], .15*(1 + .16*np.sin(a*18) + .10*np.sin(a*7)), SORE, 24, 'rim')
        for i in range(13): b = TAU*(i + .3)/13 + dice.normal(0, .05); d = np.array([math.cos(b), math.sin(b), 0]); q = np.array([-d[1], d[0], 0]); leg(d*2.6 + [0, 0, -.6] + q*.2, d*1.80 + [0, 0, .62 + .1*math.sin(i*5)] + q*.10, d*1.02 + [0, 0, .20], .105, .13)
        for i in range(18): b = TAU*(i + .5)/18; d = np.array([math.cos(b), math.sin(b), 0]); string(d*1.18 + [0, 0, .12], d*.80 + [0, 0, .10], .02, .012, name='gut')
    walk(hairs=16); lift = lambda t: .85*(once(t, .06, .20, .06) + once(t, .40, .10, .035) + once(t, .59, .08, .03)) - .10*beat(t)
    with moving(lambda p, q, t: swing(p, np.array([1.25, 1.75, .9]), (1, -.75, 0), -.34*lift(t))):  # it knocks with a knob of bone
        line_ = curve([(2.3, 2.6, .2), (1.55, 1.95, 1.10), (.72, .95, 1.05), (.10, .24, .52)], 70); u = np.linspace(0, 1, 70); tube(line_, .13*(1 - .45*u)*(1 + .15*np.abs(np.sin(u*30))), LIMB, 18, 'knocker'); ball((.04, .17, .44), .27, BONE, (1, .92, .85), 36, 'knocker'); ball((.22, .40, .66), .17, SORE, seg=24, name='knocker'); spikes(line_[6:60:2], np.stack([0*u[6:60:2] + dice.normal(0, .5, 27), 0*u[6:60:2] + .5, 0*u[6:60:2] + 1], -1), .22, .010)
    for x, y, r in ((-1.62, -1.72, .26), (-1.20, -2.05, .17), (-1.90, -1.30, .13), (1.55, -1.86, .21), (1.92, -1.52, .12), (1.18, -2.12, .10)): eye((x, y, .62), r, (-x*.2, .25, 1), BROW, .9)
    glow((0, .1, -.85), 55, (1, .42, .12), .4, .30, 2); drool((-.55, -1.12, .28), .60); drool((.40, -1.18, .28), .36, .018, .055); sitting(breath=.008)

def ear():  # an ear with something living in it
    den(-1.9, MURK, 4, 0, .5); T = lambda p: np.stack([p[..., 0] + .12*p[..., 1], p[..., 1] - .10, p[..., 2]], -1)
    def whorl(p):
        q = T(p); h = q*[1.36, 1, 1]; a = np.arctan2(h[..., 1], h[..., 0]); R = np.hypot(h[..., 0], h[..., 1] - .08); rim = np.hypot(R - 1.30 - .04*np.sin(a*3), h[..., 2] - .32 + .10*np.cos(a)) - (.17 + .05*np.sin(a - .6)); d = smin(rim, ell(q, (-.12, -1.42, .20), (.42, .50, .26)), .22)
        d = smin(d, ell(q, (0, 0, -.18), (1.05, 1.42, .30)), .22); d = smin(d, np.hypot(np.hypot(q[..., 0]*1.45 - .10, q[..., 1] - .10) - .82, q[..., 2] - .22) - .13, .14); d = smin(d, ell(q, (-.62, -.30, .34), (.20, .30, .20)), .16); d = smax(d, -ell(q, (.12, -.16, .32), (.36, .50, .75)), .16); return d + .030*lumps(p, 3.4, 2) + .010*lumps(p, 9)
    with hum((0, 0, -.5), (0, 0, 1), .035, 1), hum((0, 0, -.5), (0, 1, .2), .06, 1, .2): lobe = carve(whorl, (-1.6, -2.1, -.6), (1.6, 1.8, .9), .032, film('ear', (.72, .46, .32), (.60, .24, .17), (.20, .012, .022), .42, 1.0, (1, .26, .10)), 'ear')
    bristles(lobe, 520, .16, .006, lambda p, n: (np.hypot(p[:, 0]*1.3, p[:, 1]) > .5) & (n[:, 2] > -.2)); bristles(lobe, 90, .42, .010, lambda p, n: np.hypot(p[:, 0]*1.3, p[:, 1] + .1) < .62); ball((.1, -.05, -.55), .62, HOLLOW, (1, 1.2, .5), 30)
    nest = [(.02, .16, .20), (.32, -.08, .17), (.05, -.24, .22), (.30, -.40, .12), (.24, .24, .11), (-.12, -.02, .09), (.16, .02, .08)]
    out = lambda p, q, t: p + [0, 0, .16]*(once(t, .10, .22, .05) + once(t, .62, .14, .03) - 0)[..., None] if np.ndim(t) else p + np.array([.02*wave(t, 2), 0, .18*(once(t, .10, .22, .05) + once(t, .62, .14, .03))])
    with moving(out):
        for x, y, r in nest: eye((x, y, .10 + r*.3), r, (x*.3, y*.3, 1), None if r < .12 else BROW, .9, GLARE if r > .19 else EYE)
        for s, line_ in ((1, [(.30, -.30, .10), (.62, -.62, .80), (.95, -1.10, .95), (.82, -1.72, .82)]), (-1, [(-.02, -.34, .10), (-.18, -.80, .85), (.05, -1.30, 1.0), (.30, -1.85, .85)]), (1, [(.38, .10, .1), (.85, .42, .85), (1.10, .95, .85), (.95, 1.30, .62)])):
            with hum((line_[0][0], line_[0][1], .1), (0, .4, 1), .06, 3, .3*s): feeler(line_, .062, LIMB, tip=True)
    for i in range(5):
        for s in (1, -1): y = 1.25 - .62*i; leg((s*2.7, y + .3, -.5), (s*(1.86 + .06*(i % 2)), y + .52, .62), (s*(1.12 - .10*abs(i - 2)), y - .02, .42), .085, .11)
    walk(hairs=16); beads(*pick(lobe, 40, lambda p, n: n[:, 2] > .35), dice.uniform(.015, .05, 40)); drool((.12, -.62, .55), .95, .024, .08); drool((-.10, -1.82, .42), .40, .018, .055); lamp('AREA', (0, 0, -1.4), (0, 0, 3), 90, (1, .30, .10), 2.0); sitting(breath=.010)

DIM = simple('dim', (.55, .22, .03), .4, Emission_Color=(1, .36, .05), Emission_Strength=.16)
def clutch():  # a clutch, about to knock back
    comb(-1.35, .50, ((-2, 1), (1, -3), (2, 2), (-3, -2))); seats = [(-.05, .05, .35, .74), *((1.24*math.sin(a), .05 + 1.30*math.cos(a), .02 + .10*math.sin(k*3), .55 + .05*math.sin(k*5)) for k, a in enumerate(np.arange(6)*TAU/6 + .25)), (1.55, -1.95, -.2, .42), (-1.75, 1.85, -.3, .40)]
    for k, (x, y, z, r) in enumerate(seats):
        c = np.array([x, y, z])
        with moving(lambda p, q, t, k=k, c=c: c + (p - c)*(1 + .05*once(t, .06 + .09*k, .03, .02) + .05*once(t, .12 + .09*k, .03, .02))): ball(c, r, CAUL, (1, 1.08, 1), 64, 'egg'); a = np.linspace(0, TAU, 60); tube(np.stack([np.cos(a), np.sin(a)*1.06, 0*a - .35], -1)*[r*1.02, r*1.02, r] + c, r*.17*(1 + .2*np.sin(a*7 + k)), SORE, 16, 'socket')
        ball(c - [0, 0, r*.52], r*.76, DIM, (1, 1, .3), 24, 'yolk'); glow(c - [0, 0, r*.30], 1.5*r, (1, .50, .14), .05, .35, 2, k*.17)
        with moving(lambda p, q, t, k=k, c=c: swing(p, c, (0, 0, 1), .22*wave(t, 1, k*.23) + .9*once(t, .06 + .09*k, .16, .05))), at(move(*(c + [0, 0, .10*r])), turn('Z', k*2.1), grow(.80*r)): larva()
        if k < 7: at_ = c + [dice.uniform(-.4, .4)*r, -.95*r, .55*r]; drool(at_, dice.uniform(.25, .55), .016, .05) if k in (0, 2, 4, 5) else None
    for x, y, r in ((-1.80, -2.05, .20), (-1.42, -2.32, .12), (1.98, .55, .13)): eye((x, y, -.30), r, (0, 0, 1), BROW, .9)
    sitting(breath=.006, behind=60, strength=.85)

def grin():  # one wide mouth, and a row of eyes over it
    den(-3.0, seed=6); scales(1.10, 9, 3, -1.35); lean = lambda y: .10*np.sin(y*2.1); wide = lambda y, t=0: (.36 + .09*np.sin(y*2 + 1))*np.sqrt(np.maximum(1 - (y/1.62)**2, 0)) + .012
    def body(p): q = p + np.stack([lean(p[..., 1]), 0*p[..., 0], 0*p[..., 0]], -1); d = ell(q, (0, 0, -.55), (1.42, 2.15, 1.05)); s = np.abs(q[..., 0]) - wide(q[..., 1]); d = smin(d, np.maximum(np.hypot(s - .13, q[..., 2] - .46) - .20, np.abs(q[..., 1]) - 1.65), .24); return smax(d, -np.maximum(s, -(q[..., 2] + .75)), .14) + .035*lumps(p, 2.8, 3) + .012*lumps(p, 8)
    before = set(scene.objects)
    gape = lambda p, q, t: p + np.stack([np.sign(q[:, 0] + lean(q[:, 1]))*.085*wave(t, 2)*np.exp(-((np.abs(q[:, 0] + lean(q[:, 1])) - .3)/.55)**2)*(1 - (q[:, 1]/1.9)**2).clip(0), 0*q[:, 0], 0*q[:, 0]], -1)
    with moving(gape):
        hide = carve(body, (-1.7, -2.4, -1.4), (1.7, 2.4, 1.0), .036, PALE, 'body')
        for s in (1, -1):
            for row, (z, n, long) in enumerate(((.48, 17, .52), (.10, 14, .42), (-.28, 11, .34))):
                for i in range(n): y = -1.42 + 2.84*(i + (.5 if s > 0 else 0))/n + dice.normal(0, .025); w = wide(y); L = min(long, w*1.75)*dice.uniform(.7, 1.12); q = np.linspace(0, 1, 9)[:, None]; tube(np.array([s*(w + .06) - lean(y), y, z]) + np.array([-s*L, dice.normal(0, .04), 0])*q + [0, 0, .12]*np.sin(q*2.6), .062*(1 - q[:, 0])**.7 + .004, FANG, 10, 'tooth')
        for s in (1,):
            for i, r in enumerate((.17, .24, .20, .15, .11, .08)): y = 1.45 - .52*i + .1*s; x = s*(.94 + .10*math.sin(i*1.3) - .10*abs(i - 2)*.5); p, n = front(hide, x, y); eye(p + n*.02, r, n + [0, 0, .6], BROW, .85, GLARE if r > .19 else EYE)
        bristles(hide, 380, .22, .007, lambda p, n: (n[:, 2] > 0) & (np.abs(p[:, 0]) > .5)); beads(*pick(hide, 60, lambda p, n: n[:, 2] > .3), dice.uniform(.015, .05, 60))
        for y0, y1 in ((.9, .75), (.35, .42), (-.55, -.70), (-1.0, -.92)): w0, w1 = wide(y0), wide(y1); string((-w0 - lean(y0), y0, .56), (w1 - lean(y1), y1, .56), .10, .020)
    tongue = [(-lean(k), k, -.55 + .06*math.sin(k*9)) for k in np.linspace(-1.3, 1.3, 40)]; tube(tongue, .20*np.sin(np.linspace(.3, 2.8, 40)), RAW, 24, 'tongue'); glow((0, .5, -.30), 24, size=.1); glow((0, -.5, -.30), 24, size=.1, k=.3)
    # it is built on end, then laid on its side
    for o in set(scene.objects) - before: o.matrix_basis = Matrix.Scale(.84, 4) @ Matrix.Rotation(-math.pi/2, 4, 'Y') @ o.matrix_basis
    drool((-.45, -.52, .72), .62, .030, .095, .4); drool((.40, -.50, .70), .30, .016, .05); sitting()

def coil():  # a tongue, wound up until something moves
    den(-2.2, MURK, 7, 2, .5); turns = 4.1; k = np.linspace(0, 1, 620); w = k*turns; a = -TAU*w + math.pi - TAU*.02; R = .10 + .345*w + .012*w*w; thick = .075 + .165*np.clip(k*1.25, 0, 1)**.8
    c = np.stack([.02 + R*np.cos(a), -.42 + R*np.sin(a), .62 - .16*w + .02*np.sin(w*9)], -1); end = c[-1]; c = np.concatenate([c, curve([end, end + [-.06, .95, .06], end + [.55, 1.85, .10], (-.12, 1.62, .15)], 160)[1:]]); thick = np.concatenate([thick, np.linspace(thick[-1], .30, 159)]); u = np.linspace(0, 1, len(c)); seg = np.cumsum(np.r_[0, np.linalg.norm(np.diff(c, axis=0), axis=1)]); ridge = 1 + .13*np.abs(np.sin(seg*11)) - .06
    def gulp(p, q, t): h = p - [.02, -.42, 0]; r = np.hypot(h[:, 0], h[:, 1]); g = .035*(np.sin(TAU*(r*1.1 - 2*t)) - np.sin(TAU*r*1.1)); return p + np.stack([h[:, 0]*0, h[:, 1]*0, 1.6*g], -1)*np.clip(1.9 - r, 0, 1)[:, None]
    with moving(gulp): tube(c, thick*ridge, OX, 22, 'tongue'); i = np.arange(40, 620, 3); spikes(c[i] + [0, 0, 1]*(thick[i]*.8)[:, None], np.stack([np.cos(a[i])*.8, np.sin(a[i])*.8, 0*i + 1.], -1), .15, .008, droop=0)
    d = lambda p: smin(smin(ell(p, (0, 2.05, -.35), (1.55, .78, .80)), ell(np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1), (.66, 1.95, .10), (.55, .50, .52)), .30), ell(p, (-.12, 1.45, .20), (.42, .36, .34)), .25) + .035*lumps(p, 3, 1) + .012*lumps(p, 8); brow = carve(d, (-1.8, .9, -1.2), (1.8, 3.0, .9), .034, OX, 'head')
    for x, y, r in ((-.68, 1.98, .36), (.66, 1.98, .36), (-.05, 2.20, .15), (.16, 1.98, .10), (-.16, 1.94, .08), (-1.22, 2.06, .16), (1.22, 2.08, .16)): p, n = front(brow, x, y); eye(p - [0, 0, r*.25], r, (x*.15, -.35, 1), BROW if r > .12 else None, .9, GLARE if r > .3 else EYE)
    for i in range(7): x = (i - 3)*.62; leg((x*1.25, -3.3, -.4), (x*1.08, -2.05 + .10*math.sin(i*3), .75), (x*.86, -2.45, 1.15), .10, .13)
    walk(hairs=18); bristles(brow, 260, .24, .007, lambda p, n: n[:, 2] > 0); beads(*pick(brow, 26, lambda p, n: n[:, 2] > .3), dice.uniform(.015, .04, 26)); drool((-.10, 1.18, .55), .55, .02, .06); drool((.62, -1.55, .55), .5, .02, .06); sitting()

def bell():  # a bell, hung from hooks, that drips
    den(-3.2, seed=9, embers=9); scales(1.30, 9, 2, -1.7); top = np.array([0, 1.55, 0])
    k, v = np.linspace(0, 1, 170)[:, None], np.linspace(0, TAU, 220, endpoint=False)[None]; y = 1.45 - 2.75*k; R = spline([(0, .20), (.05, .42), (.16, .56), (.45, .72), (.75, .95), (.92, 1.28), (1, 1.52)], k[:, 0])[:, :1]; fold = np.sin(v*11 + 1.2*np.sin(k*4 + v*2)); r = R*(1 + (.03 + .075*k**2)*fold + .05*np.sin(v*5)*k**4); y = y + .10*np.sin(v*11 + .7)*k**8 - .10*np.cos(v*3)*k**6
    swell = lambda p, q, t: swing(p, top, (0, 0, 1), .085*np.sin(TAU*t)); flutter = lambda p, q, t: p + (q - top)*[1, 0, 1]*(.045*np.clip((1.0 - q[:, 1])/2.3, 0, 1)**2*wave(t, 2, q[:, 1]*.35))[:, None]
    with moving(flutter), moving(swell):
        hide = mesh('bell', np.stack([r*np.sin(v), y*np.ones_like(r), r*np.cos(v)*.86], -1).reshape(-1, 3), grid(170, 220, True), film('bell', (.62, .34, .24), (.46, .15, .10), (.16, .008, .016), .52, .95, (1, .30, .09))); hide.modifiers.new('thick', 'SOLIDIFY').thickness = .05; a = np.linspace(0, TAU, 240); q = lambda s: np.stack([(R[-1, 0]*(1 + .105*np.sin(a*11 + 1.2*np.sin(4 + a*2)) + .05*np.sin(a*5)))*np.sin(a), 1.45 - 2.75 + .10*np.sin(a*11 + .7) - .10*np.cos(a*3), (R[-1, 0]*(1 + .105*np.sin(a*11 + 1.2*np.sin(4 + a*2)) + .05*np.sin(a*5)))*np.cos(a)*.86], -1); lip = q(0); tube(lip, .085*(1 + .25*np.sin(a*29)), SORE, 16, 'lip')
        for i in range(0, 236, 9): p = lip[i]; o = unit([p[0], 0, p[2]]); m = np.linspace(0, 1, 9)[:, None]; tube(p - [0, .04, 0] + np.array([0, -.30, 0])*m*dice.uniform(.7, 1.2) - o*.16*np.sin(m*2.2), .058*(1 - m[:, 0])**.7 + .004, FANG, 10, 'tooth')
        for i in range(12): b = .15 + .75*math.sin(i*2.1)*.55 + .12; j = .10 + .070*i; y0 = 1.45 - 2.75*j; rr = float(np.interp(j, k[:, 0], R[:, 0])); s = .075 + .075*((i*37) % 10)/10; p = np.array([rr*math.sin(b), y0, rr*math.cos(b)*.86]); eye(p*[1.0, 1, 1.0], s*1.25, (math.sin(b), .1, math.cos(b)), BROW, .85, GLARE if s > .13 else EYE)
        for x, z, L in ((-.95, .92, .55), (.70, 1.02, .38), (.1, 1.28, .72)): drool((x, -1.52, z), L, .022, .07)
        with moving(lambda p, q, t: swing(p, np.array([0, .6, 0]), (0, 0, 1), -.20*np.sin(TAU*(t + .10)) + .20*math.sin(TAU*.10))): tube(curve([(0, .9, 0), (.05, -.6, .1), (.10, -1.55, .15)], 40), .07, RAW, 14, 'clapper'); ball((.10, -1.72, .15), .27, BONE, (1, 1.15, 1), 36, 'clapper'); ball((.10, -1.50, .15), .17, RAW, name='clapper')
        beads(*pick(hide, 50, lambda p, n: (n[:, 2] > .4) & (p[:, 1] > -1)), dice.uniform(.015, .045, 50))
    glow((0, -.3, 0), 75, (1, .36, .10), .3, .25)
    for s in (1, -1): leg((s*1.5, 3.2, -.4), (s*1.22, 2.22, .62), (s*.30, 1.62, .32), .13, .15); leg((s*2.7, 2.6, -.4), (s*1.95, 1.62, .70), (s*.50, 1.20, .46), .11, .14); leg((s*.6, 3.2, -.2), (s*.62, 2.45, .60), (s*.10, 1.50, .45), .11, .14)
    walk(hairs=22); sitting(breath=.006)

def fly():  # two eyes made of eyes
    gorge(2.3, -1.2, 5, 9, MURK); glow((0, .2, -5.2), 700, size=.8); sway = [hum((0, -.6, -.6), (0, 1, 0), .06, 1), hum((0, -.6, -.6), (1, 0, 0), .035, 2, .2)]
    with sway[0], sway[1]:
        face_ = carve(lambda p: smin(smin(ell(p, (0, .35, -.55), (1.15, 1.35, .92)), ell(p, (0, -.45, .05), (.52, .62, .55)), .35), caps(p, (0, 1.25, .28), (0, .05, .58), .13, .20), .16) + .028*lumps(p, 3) + .010*lumps(p, 9), (-1.4, -1.3, -1.7), (1.4, 1.95, 1.0), .032, OX, 'face')
        for s in (1, -1):
            c = np.array([s*.80, .55, -.05]); f = frame(c, unit((s*.62, .10, 1.0))); T, P = np.meshgrid(np.linspace(0, math.pi, 90), np.linspace(0, TAU, 150, endpoint=False), indexing='ij'); d = np.stack([np.sin(T)*np.cos(P), np.cos(T), np.sin(T)*np.sin(P)], -1); size = np.array([.80, .62, 1.02]); m = 1500; i = np.arange(m); h = 1 - 2*(i + .5)/m; g = np.stack([np.sqrt(1 - h*h)*np.cos(i*2.39996), h, np.sqrt(1 - h*h)*np.sin(i*2.39996)], -1); g = g[h > -.15]
            with at(f): mesh('facets', (d*size).reshape(-1, 3), grid(90, 150, True), FACET); T, P = np.meshgrid(np.linspace(0, 1.45, 5), np.linspace(0, TAU, 8, endpoint=False), indexing='ij'); dome = np.stack([np.sin(T)*np.cos(P), np.cos(T), np.sin(T)*np.sin(P)], -1).reshape(-1, 3)*.043; gg = grid(5, 8, True); mesh('facets', np.concatenate([x*size + dome @ frame_to(x/size)[:3, :3].T for x in g]), [[a + n*40 for a in q] for n in range(len(g)) for q in gg], FACET); a = np.linspace(0, TAU, 80); tube(np.stack([np.cos(a)*.84, 0*a - .16, np.sin(a)*1.06], -1), .09*(1 + .15*np.sin(a*9)), SORE, 14, 'rim'); spikes(np.stack([np.cos(a)*.92, 0*a - .16, np.sin(a)*1.14], -1), np.stack([np.cos(a), 0*a + .5, np.sin(a)], -1), .20, .008, droop=.1)
        for x, y in ((-.10, 1.40), (.10, 1.40), (0, 1.56)): eye((x, y, .34), .075)
        lap = lambda t: .5*wave(t, 3)
        with moving(lambda p, q, t: p + np.array([0, -.10, .06])*lap(t)*np.clip((-.55 - q[:, 1])/.9, 0, 1)[:, None] + np.stack([q[:, 0]*.20, 0*q[:, 0], 0*q[:, 0]], -1)*(lap(t)*np.clip((-1.25 - q[:, 1])/.5, 0, 1))[:, None]):  # the trunk it licks with, and the sponge at its end
            z = np.linspace(0, 1, 90); tube(curve([(0, -.45, .35), (0, -1.0, .72), (0, -1.45, .78), (0, -1.75, .80)], 90), (.30 - .06*z)*(1 + .10*np.sin(z*44)), SORE, 30, 'trunk'); pad = carve(lambda p: smin(ell(p, (-.32, -1.84, .84), (.44, .28, .36)), ell(p, (.32, -1.84, .84), (.44, .28, .36)), .06) + .030*np.sin(p[..., 0]*34 + 3*np.sin(p[..., 2]*5))*np.clip((-1.70 - p[..., 1])/.2, 0, 1) + .02*lumps(p, 5), (-.95, -2.3, .3), (.95, -1.4, 1.4), .024, RAW, 'pad'); beads(*pick(pad, 40, lambda p, n: n[:, 2] > 0), dice.uniform(.015, .04, 40)); bristles(pad, 90, .16, .006); drool((-.34, -2.08, .98), .42, .02, .06); drool((.36, -2.08, .98), .30, .016, .05); drool((.02, -2.02, 1.0), .55, .024, .075)
        for i in range(11): x = (i - 5)*.085; spikes([(x, -.32 - .02*x*x, .60)], [(x*3.0, -.55 + abs(x)*.8, 1.0)], .85, .017, THORN, .25)
        for s in (1, -1):
            with hum((s*.12, .85, .55), (0, 1, .3), .12, 3, .15*s): feeler([(s*.13, .92, .50), (s*.20, .66, .92), (s*.24, .38, 1.02)], .075); spikes([(s*.22, .60, .95)]*7, np.stack([s*np.linspace(.4, 1.6, 7), np.linspace(1.2, .1, 7), 0*np.arange(7) + .5], -1), .50, .008)
        bristles(face_, 330, .30, .009, lambda p, n: (np.abs(p[:, 0]) < .8) & (n[:, 2] > 0) & (p[:, 1] < 1.5)); beads(*pick(face_, 24, lambda p, n: n[:, 2] > .5), dice.uniform(.015, .035, 24))
    sitting(breath=.006)
def facet():
    m, nt = material('facet'); n = N(nt); face = n('LayerWeight', 1, Blend=.35); a = n('TexNoise', Vector=rest(n), Scale=1.4, Detail=3.0); c = n.mix(n.step(a, .35, .65), (.16, .012, .008), (.34, .050, .012)); c = n.mix(n.step(face, .35, .95), c, (.05, .16, .09)); n.end(n('BsdfPrincipled', Base_Color=c, Metallic=.35, Roughness=.16, Coat_Weight=1.0, Coat_Roughness=.03, Coat_IOR=1.6)); return m
FACET = facet()

RING = shell('ring', (.050, .014, .008), (.17, .050, .022), (.52, .27, .11), marks=0, ridges=0, relief=.45, edge=1.0); BANDED = shell('banded', (.018, .010, .008), (.060, .028, .018), (.40, .20, .08), marks=0, ridges=0, relief=.45, edge=1.0)
def curled():  # it sleeps wound around itself
    den(-1.7, MURK, 12, 0, .55); turns = 2.35; n = 46; k = (np.arange(n) + .5)/n; w = turns*np.sqrt(.06 + .94*k); a = lambda w: -TAU*w + 1.9; R = lambda w: .30 + .72*w; path = lambda w: np.stack([R(w)*np.cos(a(w)), -.05 + R(w)*np.sin(a(w))*1.12, .55 - .30*w], -1); creep = lambda w, t: .30*(wave(t, 3, w*1.5))
    for i, x in enumerate(w):
        c, d = path(x), unit(path(x + .01) - path(x - .01)); s = .17 + .10*min(1, x/1.2); f = frame(c, d, (0, 0, 1)); q, b = np.linspace(0, 1, 16)[:, None], np.linspace(0, TAU, 40, endpoint=False)[None]; r = s*np.sin(np.pi*(.16 + .74*q))**.45*(1 + .06*q); long = .50*(R(x)/R(1.5))**.0*np.linalg.norm(path(x + .5*turns/n) - path(x - .5*turns/n))*1.25
        with moving(lambda p, q_, t, c=c, x=x: p + (p - c)*.05*wave(t, 2, x*.6)), at(f): mesh('shell', np.stack([r*np.cos(b)*1.25, np.broadcast_to((q - .5)*2*long, (16, 40)), r*np.sin(b)*.92], -1).reshape(-1, 3), grid(16, 40, True) + [list(range(40))[::-1], list(range(600, 640))], RING if i % 3 else BANDED, np.stack(np.broadcast_arrays(q, b/TAU), -1).reshape(-1, 2), solid=True)
        for e in (1, -1):
            o = f[:3, 0]*e*(1 if f[:3, 0] @ (c - [0, -.05, .55]) > 0 else -1); far_ = .52 + .10*math.sin(i*2.7); leg(c + o*s*1.0 + [0, 0, .05], c + o*(s + far_*.55) + [0, 0, .42] + d*.10, c + o*(s + far_) + [0, 0, .02 + .1*e] + d*.26, .055, .05, lambda h, k_, f_, t, x=x, d=d: (h, k_ + d*creep(x, t)*.35, f_ + d*creep(x, t)*.6))
    walk(LIMB, hairs=6, thorns=3); head = np.array([.02, .05, .92])
    with hum(head, (0, 0, 1), .05, 1):
        skull = carve(lambda p: smin(ell(p, head, (.52, .50, .36)), ell(np.stack([np.abs(p[..., 0] - .02), p[..., 1], p[..., 2]], -1), (.34, -.16, 1.02), (.24, .26, .24)), .16) + .016*lumps(p, 5), head - [.8, .8, .6], head + [.8, .8, .6], .022, OX, 'head')
        for x, y, r in ((-.20, .22, .145), (.24, .22, .145), (-.02, .38, .07), (.12, .38, .06), (-.36, .36, .065), (.42, .36, .07)): p, m = front(skull, x, y); eye(p, r, (x*.3, .2, 1), BROW, .9, GLARE if r > .1 else EYE)
        for s in (1, -1):
            with hum(head + [s*.32, -.25, .2], (0, 0, 1), s*.12, 3, .2): jaw([(.02 + s*.24, -.20, 1.16), (.02 + s*.40, -.58, 1.34), (.02 + s*.36, -1.00, 1.42), (.02 + s*.13, -1.36, 1.44)], [.14, .15, .10, .008], CLAW, ((.40, .12), (.55, .13), (.70, .10)), 40, ridge=.02)
            with hum(head + [s*.2, .4, .2], (0, 0, 1), .10, 2, .3*s): feeler([(.02 + s*.18, .46, 1.05), (.02 + s*.42, .92, 1.45), (.02 + s*.95, 1.02, 1.50), (.02 + s*1.35, .70, 1.45)], .055)
        bristles(skull, 120, .16, .006); drool((.04, -.52, 1.36), .55, .016, .05)
    glow((0, 0, -.5), 40, size=.4); sitting(breath=.004, strength=1.05)

def saw():  # two legs that it rubs together
    comb(-1.5, .50, ((-3, 2), (3, 1), (0, 3), (-1, 0), (2, -1))); rub = lambda t: wave(t, 9)*(once(t, .10, .26, .05) + once(t, .50, .34, .05))
    body = carve(lambda p: smin(ell(p, (0, -1.95, -.20), (1.45, .98, .95)), ell(np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1), (1.25, -2.35, .05), (.62, .62, .62)), .3) + .030*np.sin(p[..., 1]*13 + 1.5*np.sin(p[..., 0]*2)) + .035*lumps(p, 2.6, 4), (-2.1, -3.2, -1.3), (2.1, -.7, 1.1), .036, PALE, 'body')
    for s in (1, -1):
        hip, knee, tip = np.array([s*1.35, -2.0, .45]), np.array([s*1.62, 1.62, .35 + .12*s]), np.array([-s*.95, -.42, .72 + .16*s]); out = unit([s*.72, .70, 0])
        with moving(lambda p, q, t, s=s: swing(p, np.array([s*1.35, -2.0, .4]), (0, 0, 1), s*.018*rub(t))):
            u = np.linspace(0, 1, 80); tube(curve([hip, (s*1.95, -.6, .55), (s*1.86, .7, .45), knee], 80), spline([(0, .28), (.25, .44), (.6, .30), (.9, .15), (1, .20)], u)[:, 0]*(1 + .02*np.sin(u*70)), OX, 26, 'thigh'); ball(knee, .24, SORE, seg=30, name='knee'); m = np.arange(9)/9; spikes(np.stack([s*(2.02 - .2*m), -.3 + 1.7*m, .5 + 0*m], -1), np.stack([s*(1 + 0*m), .5 + 0*m, .3 + 0*m], -1), .26, .05, CLAW, 0, sides=8)
            with moving(lambda p, q, t, s=s, knee=knee: swing(p, knee, (0, 0, 1), s*.045*rub(t) - s*.05*once(t, .02, .92, .05))):
                shin = curve([knee, knee*.52 + tip*.48 + [s*.10, .12, .05], tip], 80); tube(shin, spline([(0, .15), (.15, .135), (.8, .09), (1, .05)], u)[:, 0], OX, 20, 'shin'); g = unit(tip - knee); n_ = np.array([g[1], -g[0], 0])*(1 if (np.array([g[1], -g[0], 0])[1] < 0) else -1); i = np.linspace(8, 72, 24).astype(int)
                for j in i: tube(shin[j] + n_*np.linspace(.06, .30, 8)[:, None] + g*.05*np.linspace(0, 1, 8)[:, None]**2, .045*(1 - np.linspace(0, 1, 8))**.6 + .004, FANG, 8, 'comb of teeth')
                spikes(shin[4:76:2], -n_ + dice.normal(0, .35, (36, 3)), .20, .008); jaw([tip, tip + g*.22 + [0, -.02, .1], tip + g*.34 + [0, -.18, .16]], [.05, .045, .006], CLAW, (), 20)
    for x, y, r in ((-.42, -1.58, .29), (.38, -1.56, .32), (-.02, -1.32, .14), (-.92, -1.66, .15), (.90, -1.64, .14), (.10, -1.84, .08), (-.62, -1.24, .09), (.62, -1.22, .08)): p, n = front(body, x, y); eye(p, r, (x*.2, .35, 1), BROW, .95, GLARE if r > .2 else EYE)
    with at(move(0, -2.32, .74), grow(.8, .55, .8)): maw(.36, SORE, ((.10, .98, 13, .55), (-.30, .84, 10, .46)), FANG)
    for s in (1, -1):
        with hum((s*.3, -1.1, .4), (0, .2, 1), .06, 2, .3*s): feeler([(s*.26, -1.15, .45), (s*.36, -.55, .95), (s*.10, .35, 1.0), (s*.42, 1.0, .9)], .05)
    bristles(body, 420, .24, .007, lambda p, n: n[:, 2] > 0); beads(*pick(body, 46, lambda p, n: n[:, 2] > .3), dice.uniform(.015, .045, 46)); drool((.05, -2.50, .95), .3, .02, .06); sitting(breath=.012, about=(0, -2.4, -1))

def seen():  # it has seen you
    den(-2.6, seed=15); hollow = np.array([0, .10, .55]); hide = carve(lambda p: smax(ell(p, (0, .05, -.75), (1.95, 2.25, 1.05)), -ell(p, hollow, (1.20, 1.36, .85)), .30) + .045*lumps(p, 2.3, 5) + .014*lumps(p, 7), (-2.2, -2.5, -1.9), (2.2, 2.6, .6), .040, SORE, 'body'); places = [(0, .10, .56)]
    r = np.random.default_rng(4);
    for _ in range(4000):
        x, y = r.uniform(-1.18, 1.18), r.uniform(-1.30, 1.45); d = math.hypot(x/1.16, (y - .1)/1.34); s = r.uniform(.09, .34)*(1.05 - .35*d)
        if d + s*.6 < 1 and all(math.hypot(x - a, y - b) > (s + c)*1.02 for a, b, c in places): places.append((x, y, s))
    turn_ = lambda t: .16*(once(t, .18, .22, .02)) - .16*once(t, .58, .18, .02)
    for i, (x, y, s) in enumerate(places):
        z = front(hide, x, y)[0][2] + s*.35; c = np.array([x, y, z]); look = np.array([-x*.12, -y*.10, 1.0])
        with moving(lambda p, q, t, c=c: swing(swing(p, c, (0, 1, 0), turn_(t)), c, (1, 0, 0), .4*turn_(t))): eye(c, s, look, None, mat=GLARE)
        if s > .13: eye(c, s*1.004, look, BROW, 1.05 if i else .95, blinks=(.05 + .9*r.random(), .05 + .9*r.random()), socket=True, bare=True)
    a = np.linspace(0, TAU, 27)[:-1]; rim = np.stack([np.cos(a)*1.42, .08 + np.sin(a)*1.62, 0*a + .12], -1); d = np.stack([np.cos(a), np.sin(a), 0*a + .75], -1); blink = lambda p, q, t: p + (hollow*[1, 1, 0] - p)*[1, 1, 0]*(.05*wave(t, 2))
    with moving(blink): [jaw([p, p + e*.30 + [0, 0, .12], p + e*.46 + [-e[0]*.10, -e[1]*.10, .36]], [.085, .060, .006], CLAW, (), 24) for p, e in zip(rim, d)]
    bristles(hide, 420, .26, .008, lambda p, n: n[:, 2] > 0); beads(*pick(hide, 60, lambda p, n: n[:, 2] > .3), dice.uniform(.015, .05, 60)); drool((-.35, -1.28, .30), .80, .028, .09); drool((.22, -1.34, .30), .45, .02, .06); drool((.62, -1.10, .28), .3, .016, .05); sitting()

def hungry():  # pale, blind and hungry
    den(-3.0, seed=18, embers=8); scales(1.25, 9, 2, -1.5); C = np.array([0, .30, 0]); chew = lambda p, q, t: C + (p - C)*(1 + np.array([.05, .05, 0])*(wave(t, 2) + .5*wave(t, 5, .1))*np.exp(-np.maximum(-q[:, 2:] + .1, 0)/.8))
    def worm(p): q = p - C; r = np.hypot(q[..., 0], q[..., 1]); z = q[..., 2]; R = 1.38 - .30*ease(z, -.3, .75) + .085*np.abs(np.sin(z*5.2 + .8)) + .03*np.sin(np.arctan2(q[..., 1], q[..., 0])*5 + z*3); d = smax((r - R)*.85, z - .62, .30); d = smax(d, -np.maximum(r - .74, z - .7), .10); return smax(d, -(np.sqrt(r*r + ((z - .85)*.75)**2) - .92), .16) + .030*lumps(p, 3) + .010*lumps(p, 9)
    with moving(chew):
        hide = carve(worm, C + [-1.7, -1.7, -2.0], C + [1.7, 1.7, .9], .036, PALE, 'body')
        with at(move(*(C + [0, 0, .20]))): maw(.80, RAW, ((.30, 1.06, 21, .46), (.05, .98, 18, .50), (-.28, .86, 15, .48), (-.65, .72, 12, .42), (-1.05, .54, 9, .34)), FANG, 1.0)
        for i in range(11): b = TAU*(i + .5)/11; p = C + [1.17*math.cos(b), 1.17*math.sin(b), .56]; ball(p, .085 + .03*math.sin(i*4), GRUBHEAD, seg=20, name='pit'); a = np.linspace(0, TAU, 25); tube(p + np.stack([np.cos(a), np.sin(a), 0*a], -1)*.125, .045, SORE, 10, 'pit')
        bristles(hide, 260, .16, .006, lambda p, n: n[:, 2] > -.2); beads(*pick(hide, 60, lambda p, n: n[:, 2] > .2), dice.uniform(.02, .055, 60)); drool(C + [-.22, -.92, .78], .95, .034, .10, .45); drool(C + [.30, -.90, .78], .52, .022, .065); drool(C + [.62, -.74, .74], .3, .016, .05); string(C + [-.70, .10, .75], C + [-.22, -.80, .80], .12, .018)
    ball(C + [0, 0, -.75], .50, HOLLOW, (1, 1, .3), 30, 'throat'); glow(C + [0, 0, -.35], 5, size=.14, beat=.35)
    for i in range(7): x = (i - 3)*.56; leg((x*.9, -.9, -.2), (x*1.05, -1.42 - .06*abs(i - 3), 1.05), (x*.92, -2.25 + .10*abs(i - 3), .95), .10, .13)
    walk(hairs=18); sitting()
[jaws, drum, ear, clutch, grin, coil, bell, fly, curled, saw, seen, hungry][int(JOB['id'].split('-')[1])]()

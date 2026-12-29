# Lull, a woman humming to a baby: the smallest heart under the floor, rocked by many legs and kept slow till morning.
from growths import *
den(-3.0, seed=19, embers=4); scales(1.60, 10, 2, -1.3); C = np.array([0, .55, .15]); thump = lambda t: sum(k*once(t, (a + b) % 1, .0, .045) for a in (.10, .60) for b, k in ((0, 1), (.13, .55)))
VEIN = simple('vein', (.12, .008, .018), .2, Subsurface_Weight=.3, Subsurface_Radius=(.8, .1, .1), Subsurface_Scale=.1, Coat_Weight=1.0, Coat_Roughness=.05); rock_ = lambda a: .085*np.sin(TAU*a)
def beat(p, q, t): h = q - C; return p + (p - C)*(.075*thump(t)*np.clip(1.2 - .4*h[:, 1], .4, 1.4))[:, None]
def heart(p): q = p - C; d = smin(ell(q, (.10, .28, 0), (.84, .74, .68)), ell(q, (-.06, -.42, .06), (.66, .74, .58)), .40); d = smin(d, ell(q, (-.42, .20, .38), (.30, .50, .28)), .22); d = smin(d, ell(q, (.52, .52, .22), (.34, .30, .30)), .18); return d + .035*np.sin(q[..., 0]*4 + q[..., 1]*7 + 2.5*np.sin(q[..., 1]*2)) + .020*lumps(p, 4, 2)
def rocked(p, q, t): return swing(p, np.array([0, -1.2, 0]), (0, 0, 1), rock_(t))
with moving(beat), moving(rocked):
    core = carve(heart, C - [1.2, 1.5, 1.0], C + [1.2, 1.5, 1.1], .026, film('heart', (.62, .13, .08), (.45, .06, .045), (.10, .004, .010), .55, 1.15, (1, .24, .07), .8, .16), 'heart')
    for line_, r in ((((.12, .75, 0), (.30, 1.25, .05), (.78, 1.55, -.10), (1.45, 1.95, -.6)), .21), (((-.22, .75, -.05), (-.34, 1.30, 0), (-.72, 1.75, -.2), (-1.1, 2.6, -.7)), .18), (((.02, .80, .15), (-.02, 1.35, .20), (.18, 1.95, .05), (.1, 2.8, -.5)), .15)): u = np.linspace(0, 1, 70); tube(C + curve(line_, 70), r*(1 + .10*np.sin(u*34) + .35*(1 - u)**6), SORE, 24, 'vessel')
    for line_ in (((-.05, .60, .72), (-.30, .10, .74), (-.22, -.45, .66), (.02, -.95, .42)), ((.30, .55, .72), (.40, .05, .68), (.22, -.45, .62), (.20, -.85, .40)), ((-.30, .10, .74), (-.60, -.10, .45), (-.55, -.50, .32))): tube(np.array([front(core, x, y)[0] for x, y, _ in C + curve(line_, 40)]) + [0, 0, .01], np.linspace(.050, .018, 40), VEIN, 12, 'vein')
    beads(*pick(core, 50, lambda p, n: n[:, 2] > .3), dice.uniform(.015, .045, 50)); drool(C + [-.02, -1.16, .20], .42, .022, .07)
glow(C + [0, -.05, 0], 13, (1, .34, .10), .22, .0); inner = PULSES[-1][0]
def hold(h, k, f, t): g = rocked(f[None], f[None], t)[0]; g = g + (g - C)*.05*thump(t); return h, k + (g - f)*.5, g
for s in (1, -1):
    for i in range(6): y = -.75 + .46*i; w = .70 + .20*math.sin(min(i, 4)*.8); leg((s*2.6, y - .75, -.5), (s*(1.86 - .04*i), y + .30, .72), (s*w, y + .10, .56), .115, .14, hold)
walk(hairs=22)
nurse = carve(lambda p: smin(ell(p, (0, -2.35, -.10), (1.85, .95, 1.0)), ell(p, (0, -1.72, .35), (.95, .46, .55)), .35) + .030*np.sin(p[..., 1]*12 + np.sin(p[..., 0]*2)) + .04*lumps(p, 2.4, 7), (-2.2, -3.5, -1.3), (2.2, -1.0, 1.2), .038, PALE, 'body')
for x, y, r in ((-.42, -1.72, .23), (.42, -1.72, .23), (-.02, -1.52, .11), (-.84, -1.80, .12), (.84, -1.80, .12), (.16, -1.70, .07)): p, n = front(nurse, x, y); eye(p + [0, 0, .03], r, n + [0, .3, .6], BROW, .42, GLARE if r > .2 else EYE)
with at(move(0, -2.32, .86), grow(1.25, .42, .7)): maw(.34, SORE, ((.05, .95, 13, .35),), FANG)
bristles(nurse, 360, .24, .007, lambda p, n: n[:, 2] > 0); beads(*pick(nurse, 40, lambda p, n: n[:, 2] > .3), dice.uniform(.015, .045, 40))
def more(t): inner.energy = 13*(1 + 1.1*thump(t) + .12*np.sin(TAU*t))
sitting(breath=.012, breaths=1, about=(0, -2.6, -1), strength=.85, more=more)

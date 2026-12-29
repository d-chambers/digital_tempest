# The Hiss: an assassin bug on stilts. Its throat is a clear bag half full of acid, with what it drank last still melting in it,
# and like the real one it carries the husks of its kills glued to its back.
from hive import *
SHELL = shell('shell', (.008, .012, .006), (.030, .040, .012), (.24, .19, .045), rough=.10, relief=.8); EDGE = shell('edge', (.008, .012, .006), (.030, .040, .012), (.24, .19, .045), relief=.4, ridges=.4, edge=.25); MARKED = shell('marked', (.008, .012, .006), (.030, .040, .012), (.24, .19, .045), paint=1.0, marks=.25, much=.85, seed=.7, relief=.4, ridges=.4, edge=0); LEG = shell('leg', (.010, .012, .006), (.045, .045, .014), (.42, .30, .085), rough=.10, relief=.22, ridges=0, rings=1.5)
SKIN = flesh('skin', (.36, .34, .14), (.30, .20, .09), (.05, .035, .012), (.16, .03, .02), veins=1.4, boils=.5, relief=.7); BEAK = shell('beak', (.012, .010, .006), (.075, .040, .014), (.36, .20, .06), rough=.08, relief=.25, ridges=0)
THROAT = jelly('throat', (.62, .70, .20), (.26, .27, .06), (.20, .07, .025), clear=.90, veins=.9); ACID = flesh('acid', (.36, .40, .020), (.20, .25, .012), (.045, .050, .006), (.10, .08, .01), veins=.6, boils=0, under=.9, folds=.4, relief=.4); QUILL = horn('quill', (.020, .014, .006), (.66, .46, .16)); BUBBLE = simple('bubble', (.80, .90, .45), .05, Transmission_Weight=.7, Coat_Weight=1.0)

# ---- The belly, hollowed on top, with a flaring edge in lobes
belly = Trunk([(0, 0, 3.95, -4.55), (.3, 0, 3.45, -3.3), (.65, 0, 3.30, -1.7), (1, 0, 3.65, .15)], [(0, .15, .12), (.12, .80, .50), (.4, 1.38, .95), (.7, 1.28, 1.0), (.9, .85, .80), (1, .60, .60)], lambda u, a: 1 - .13*np.abs(np.cos(np.pi*u*7))**6 - .26*np.clip(np.sin(a), 0, 1)**4*smooth(u, .02, .2)*smooth(u, .95, .7)); belly.skin('belly', SKIN, m=160)
for k in range(1, 7): belly.plate((k + 1)/7 + .01, k/7 - .02, .85, SHELL, lift=.03, flare=.09, dome=.05, thick=.08, res=(22, 60))
for k in range(5):  # the edge, every other lobe in the owner's colour
    for s_ in (-1, 1):
        q, b = np.linspace(0, 1, 22)[:, None], np.linspace(-1, 1, 30)[None]; u = .04 + .92*(k + .5 + .56*b*(1 - .12*q))/5; base, _ = belly.at(np.clip(u, .01, 1), math.pi/2 - s_*(math.pi/2 - .12), -.10); wide = (.85, 1.15, 1.25, 1.15, .75)[k]*(1 - .32*np.abs(b)**2.6); flat = np.sqrt(np.clip(1 - np.abs(q*b)**4, 0, 1))
        p = np.broadcast_to(base[:1], (22, 30, 3)).copy(); p[..., 0] += s_*q*wide*flat; p[..., 1] += .58*q**1.7 ; p[..., 2] -= q*.22; o = mesh('lobe', p.reshape(-1, 3), grid(22, 30, False), EDGE if k % 2 else MARKED, np.stack(np.broadcast_arrays(q, b*.5 + .5), -1).reshape(-1, 2)); so = o.modifiers.new('thick', 'SOLIDIFY'); so.thickness = .10; so.offset = 0
chest = Trunk([(0, 0, 3.55, -.75), (.5, 0, 3.75, .15), (1, 0, 3.80, 1.15)], [(0, .55, .55), (.45, .98, .92), (.8, .80, .75), (1, .42, .40)], lambda u, a: 1 + .05*np.sin(a*4 + u*9), 120); chest.skin('chest', SKIN, m=130); chest.plate(.95, .02, 1.25, SHELL, lift=.05, flare=.14, thick=.10, res=(34, 80))

# ---- What it has emptied and keeps: a wheel, a pipe, a plate, all under strings of dried spit
def junk():
    wheel((.42, 4.55, -2.55), (.35, .85, -.25), .62)
    with at(move(-.52, 4.50, -2.0), turn('Z', .5), turn('X', -.35), turn('Y', .4)): box((0, 0, 0), (.50, .05, .66), WRECK, .03, name='junk'); box((0, .1, .1), (.10, .09, .55), WRECK, .02, name='junk')
    swallowed((-.35, 4.3, -3.0), (-1.05, 5.75, -3.75), .17); rock((.05, 4.45, -1.55), .44, (1, .7, 1), 1.0); rock((-.15, 4.35, -3.15), .38, (1, .7, 1), 2.0)
junk()
for a, b in [((-.9, 4.25, -1.6), (.8, 4.45, -1.9)), ((-.75, 4.1, -3.0), (1.0, 4.60, -2.7)), ((.1, 4.75, -3.1), (1.0, 4.0, -3.3)), ((-.95, 4.75, -2.2), (-.5, 4.0, -3.4)), ((.3, 4.85, -2.0), (-.55, 4.70, -1.4)), ((-.7, 5.05, -3.4), (.4, 4.60, -3.0))]: string(a, b, .12, .045, name='junk')

# ---- The neck: shells behind, quills between them, and in front the bag
A, B_, C = np.array([0, 3.8, .3]), np.array([0, 5.7, -1.15]), np.array([0, 7.75, 1.1]); q = np.linspace(0, 1, 15)[:, None]; way = (1 - q)**2*A + 2*q*(1 - q)*B_ + q**2*C
neck = Trunk([(q[i, 0], *way[i]) for i in range(15)], [(0, .78, .70), (.4, .56, .50), (.8, .42, .40), (1, .46, .42)], lambda u, a: 1 - .12*np.abs(np.cos(np.pi*u*9))**6, 240); neck.skin('neck', SKIN, m=110)
for k in range(9): neck.plate((k + .02)/9, min((k + 1.35)/9, 1), 1.25, SHELL, lift=.03, flare=.17, dome=.07, thick=.08, res=(20, 56))
for i in range(9):
    for s_ in (-1, 1): u = .12 + .095*i; p, nn = neck.at(u, math.pi/2 + s_*(.30 + .25*(i % 2)), .02); l = 1.5 + 1.0*math.sin(u*3.1) + rng.uniform(-.2, .3); g = np.linspace(0, 1, 16)[:, None]; tube(p + (nn + [s_*.25, .55, -.1])*l*g*.8 + np.array([0, -.42, -.35])*l*g**2, (.085*(1 - g[:, 0])**.7 + .008), QUILL, 9, 'quill')

# ---- The bag of acid under its throat
bag = Trunk([(0, 0, 3.85, .85), (.3, 0, 4.70, 1.40), (.6, .05, 5.80, 1.10), (.85, 0, 6.85, 1.0), (1, 0, 7.55, 1.45)], [(0, .22, .20), (.10, .70, .62), (.30, 1.18, 1.02), (.55, .95, .84), (.78, .52, .46), (1, .22, .20)], lambda u, a: 1 + .05*np.sin(a*3 + u*7) + .035*np.sin(u*31 + a), 160); bag.skin('bag', THROAT, m=140)
u_, a_ = np.linspace(.03, .56, 60)[:, None], np.linspace(0, 2*np.pi, 90, endpoint=False)[None]; full, _ = bag.at(u_, a_, -.07); top = full[-1, :, 1].mean(); full[..., 1] = np.minimum(full[..., 1], top + .03*np.sin(a_*3)); mesh('bag', full.reshape(-1, 3), grid(60, 90, True) + [list(range(90))[::-1], list(range(59*90, 60*90))], ACID, np.stack(np.broadcast_arrays(u_, a_), -1).reshape(-1, 2))
for u, a, r in [(.60, -1.2, .16), (.66, -2.0, .12), (.72, -.9, .13), (.80, -1.6, .10), (.62, -2.4, .10), (.87, -1.3, .08), (.69, -.2, .10)]: p, nn = bag.at(u, a, -r*1.05); ball(p, r, BUBBLE, seg=18, name='bag')
for c, r in [((.28, top + .04, 1.48), .30), ((-.42, top + .02, 1.18), .24)]: grub(np.array(c), r, (.1, .9, .5), name='bag')
with at(move(.02, top + .05, .95), turn('X', .5), turn('Z', .4)): box((0, 0, 0), (.20, .13, .34), WRECK, .03, name='bag'); rod((0, .1, .1), (0, .5, .25), .07, WRECK, 8, name='bag')

# ---- The head: narrow between two swollen eyes, with a jointed beak that drips
head = Trunk([(0, 0, 7.70, .70), (.45, 0, 7.92, 1.45), (1, 0, 7.90, 2.55)], [(0, .42, .40), (.4, .56, .50), (.7, .40, .38), (1, .27, .27)], n=80); head.skin('head', SKIN, m=80); head.plate(1, .0, 1.35, BEAK, lift=.05, flare=.08, thick=.07, name='head', res=(30, 60))
eyes([(s_*x, y, z, r) for s_ in (-1, 1) for x, y, z, r in [(.62, 8.06, 1.62, .47), (.46, 8.44, 1.10, .22), (.26, 8.46, 1.62, .18), (.44, 7.72, 2.12, .16), (.30, 8.22, 2.14, .13)]], None)
way = curve([(0, 7.92, 2.35), (0, 8.30, 3.25), (0, 8.12, 4.15), (0, 7.20, 4.72)], 60); k = np.linspace(0, 1, 60); tube(way, (.32 - .20*k)*(1 + .22*np.exp(-((k - .34)/.035)**2) + .22*np.exp(-((k - .67)/.035)**2)), BEAK, 20, 'beak'); tube(way[-1] + np.array([0, -.9, .30])*np.linspace(-.05, .14, 6)[:, None], [.10, .11, .12, .13, .10, .03], HOLLOW, 14, 'beak')
for s_ in (-1, 1):
    jaw([(s_*.20, 7.72, 2.3), (s_*.42, 7.45, 3.05), (s_*.24, 6.85, 3.55)], (.13, .13, .08, .02), HORN, name='beak'); w = curve([(s_*.24, 8.35, 2.0), (s_*1.0, 9.15, 2.5), (s_*1.9, 8.95, 3.3)], 40); tube(w, .075 - .055*np.linspace(0, 1, 40), LEG, 10, 'feeler')
string((0, 7.08, 4.76), (.03, 5.55, 4.80), 0, .055, .17, 'beak'); string((0, 7.55, 4.55), (.05, 6.85, 4.55), 0, .035, .10, 'beak'); string((.24, 6.85, 3.55), (.24, 6.25, 3.57), 0, .03, .08, 'beak')
# ---- Arms folded like a trap
for s_, side in ((1, 'R'), (-1, 'L')):
    e, w, t = np.array([s_*1.62, 3.55, 2.45]), np.array([s_*1.30, 5.20, 3.05]), np.array([s_*.85, 3.75, 4.05]); up_ = curve([(s_*.55, 4.0, .85), (s_*1.25, 3.55, 1.5), e], 30); tube(up_, np.interp(np.linspace(0, 1, 30), [0, .3, 1], [.24, .34, .22]), BEAK, 16, 'arm' + side); ball(e, .27, SKIN, seg=18, name='arm' + side)
    f_ = e + (w - e)*np.linspace(0, 1, 40)[:, None] + np.array([s_*.12, 0, -.14])*np.sin(np.linspace(0, np.pi, 40))[:, None]; tube(f_, spline([(0, .24), (.3, .44), (.7, .36), (1, .20)], np.linspace(0, 1, 40))[:, 0], BEAK, 20, 'arm' + side); ball(w, .23, SKIN, seg=18, name='arm' + side); jaw([w, w + [s_*-.02, .10, .72], w + [s_*-.22, -.65, 1.12], t], (.20, .22, .15, .02), HORN, [(.35, .26), (.52, .22), (.68, .16)], name='arm' + side)
    j = np.linspace(.18, .88, 7); g = np.stack([np.interp(j, np.linspace(0, 1, 40), f_[:, i]) for i in range(3)], -1); spikes(g + [0, 0, .28], [[-s_*.15, .1, 1]]*7, .42 - .25*np.abs(j - .4), .075, THORN, 0, 'arm' + side, 8)
legs(LEG, hairs=34, hair=.7, thorns=6)

def bend(name, now, kind, p, q):
    high = smooth(q[:, 1], 3.9, 7.9)
    if now['moving']: k = now['phase']*2*math.pi; p[:, 1] += .13*math.cos(k*2); p[:, 0] += .16*math.sin(k) + .22*math.sin(k + .8)*high; p[:, 2] += .20*math.sin(k*2 + .5)*high
    if name in ('gulp', 'spit') and kind != 'hip':
        gulp = name == 'gulp'; p[:, 2] += high*(-.65 if gulp else 1.0); p[:, 1] += high*(.12 if gulp else -.45)
        if kind == 'bag': m = np.array([0, 5.1, 1.0]); full = np.exp(-((q[:, 1:2] - 5.0)/1.5)**2); p = p + (q - m)*full*([.20, .02, .22] if gulp else [-.17, 0, -.18])
        if kind == 'quill': p[:, 1] += (0 if gulp else .5)*smooth(np.linalg.norm(q - [0, 5.6, -.6], axis=1), .8, 3.0)
        if kind[:3] == 'arm' and not gulp: p[:, 2] += .7*smooth(q[:, 2], 1.0, 3.4); p[:, 1] += .3*smooth(q[:, 2], 1.0, 3.4)
    return p
finish(bend, height=9.5, heap=(2.3, 2.2), far=1.12, aside=.4)

# Mercy Underhill, gravedigger at the salvage yard: she stitches bodies back together so they can be buried whole.
from people import *
P = Person(.62, 0.0, .55, .38, (.12, .60, .28), {'x-cheek-bones-incr': .7, 'x-cheek-volume-decr': .7, 'nose-scale-horiz-incr': .25, 'nose-curve-convex': .3, 'chin-width-incr': .4, 'chin-prominent-incr': .3, 'x-eye-bag-incr': .8, 'mouth-scale-horiz-incr': .3, 'head-rectangular': .4},
    'middleage_caucasian_female', 'brownlight', mood={'eyebrows-*-down': .35, 'mouth-corner-puller': .15, 'mouth-compression': .3}, sweat=.4, grime=.85, tone=(.86, .72, .62), scars=[((-.62, .05), (-.40, -.80), .030)])
DARK = strand(.90, .3, odd=.3); KNIT = cloth('knit', (.24, .22, .17), 64); BAND = cloth('band', (.10, .035, .025), 64); COAT = cloth('coat', (.070, .062, .055)); APRON = leather('apron', (.16, .075, .035), .6); STRAP = leather('strap', (.055, .032, .020), .8); THREAD = plain('thread', (.02, .015, .012), .6); LENS = plain('lens', (.012, .02, .022), .02, Coat_Weight=1.0, Coat_Roughness=.0)
EDGE = lambda a: .55 - .175*np.exp(-(a/1.0)**2) + .14*smoothstep(np.abs(a), 1.8, 2.8)
P.brows(DARK, 560)
P.hair(DARK, 2600, lambda p: P.below(EDGE, -.03, .07)(p)*(np.abs(p[..., 0]) > .46)*(p[..., 2] > -1.2)*(p[..., 2] < -.05), lambda p, n: np.stack([.15*np.sign(p[:, 0]), -1 + 0*p[:, 0], .10 + 0*p[:, 0]], -1), .95, lift=.3, down=.3, messy=.16)
with P.on('head'):
    rib = lambda a: .016*np.abs(np.sin(32*a))
    P.shell(KNIT, lambda a: .55 - .175*np.exp(-(a/1.0)**2) + .14*smoothstep(np.abs(a), 1.8, 2.8), lambda a, t: .10 + rib(a) + .10*(1 - smoothstep(t, 0, .35)), n=(56, 640)); P.shell(BAND, lambda a: .56 - .175*np.exp(-(a/1.0)**2) + .14*smoothstep(np.abs(a), 1.8, 2.8), lambda a, t: .17 + rib(a) + .02*np.sin(math.pi*np.clip((t - .74)/.26, 0, 1)), start=.74, n=(14, 640), thick=.08)
    for y in np.linspace(-.02, -.72, 7): x = -.62 + .22*(.05 - y)/.85; z = P.tree.ray_cast(Vector((x, y, 3)), Vector((0, 0, -1)))[0]; q = [np.array(P.tree.ray_cast(Vector((x + d, y + .03*np.sign(d), 3)), Vector((0, 0, -1)))[0]) + [0, 0, .012] for d in (-.085, 0, .085)]; tube(curve(q, 8), .011, THREAD, 6)
    e = np.array([.315, 0, .36])  # a jeweller's glass over her left eye, on a strap
    with at(move(*e), turn('Y', .10)):
        lathe((0, 0, 0), (0, 0, 1), [(-.22, .30), (-.05, .33), (.10, .30), (.12, .24), (.36, .22), (.38, .27), (.50, .27), (.54, .24), (.54, .18), (.42, .17)], BRASS, 48, .012); ball((0, 0, .42), .175, LENS, (1, 1, .45), 28); lathe((.34, .24, .20), (0, 0, 1), [(-.05, .10), (.0, .13), (.12, .13), (.14, .10), (.14, .07)], BRASS, 24, .008); ball((.34, .24, .22), .09, LENS, (1, 1, .5), 16); rod((.22, .14, .15), (.34, .24, .12), .035, IRON, 8)
        [rod((.255*math.cos(a), .255*math.sin(a), .39), (.255*math.cos(a), .255*math.sin(a), .49), .014, IRON, 6) for a in np.arange(18)*math.pi/9]
    tube(curve([e + [.30, .06, -.05], (.80, .12, -.40), (.92, .15, -.9)], 20), .045, STRAP, 4); tube(curve([e + [-.24, .18, -.02], (-.10, .42, .34), (-.55, .62, .10), (-.90, .62, -.6)], 30), .045, STRAP, 4)
P.wear(COAT, -1.95, .45, .15, .10)
P.wear(APRON, only=lambda x, y, z: (abs(x) < 1.05 and y < -2.6 and z > -.6) or (abs(abs(x) - .84) < .15 and y < -1.3), thick=.34, folds=.03, fine=2); P.wear(STRAP, only=lambda x, y, z: abs(x) < .98 and -3.9 < y < -3.35 and z > -.6, thick=.44, folds=.02, fine=2)
with P.on('spine01'):
    for k in range(2): loop(-1.62 - .24*k, -.62, .74 + .10*k, .82 + .10*k, .18, KNIT, .22)
    skulls([put(s*.86, -2.72, 1.12, .40, s*.12, -.2) for s in (1, -1)], tag=True)
    for x, h, w in ((-.74, .55, .035), (-.52, .75, .05), (.05, .62, .06), (.62, .80, .035), (.80, .5, .05)): rod((x, -4.0, 1.62), (x + .02, -3.45 + h*.4, 1.50), w, STEEL, 12); ball((x + .02, -3.45 + h*.4, 1.50), w*1.7, BRASS, seg=12)
    [lathe((.05, -2.95, 1.52), (0, 0, 1), [(0, .16), (.04, .16), (.04, .10), (0, .10)], STEEL, 24, .01) for s in (1,)]; 0
P.reach('L', (3.0, -5.0, .8), (.6, -1, -.4), (0, -1, .2), (-1, 0, 0), .5); P.reach('R', (-3.0, -5.0, .8), (-.6, -1, -.4), (0, -1, .2), (1, 0, 0), .5); P.face(.26, .05, .05); P.look(-.14, .0)
ring(); works(seed=8, colour=(.8, .55, .2)); sitting(P=P)

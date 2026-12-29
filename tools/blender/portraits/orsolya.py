# Orsolya Quick, unpaid courier: a letter for the girl she calls her sister, who went down the shaft six months ago.
from people import *
P = Person(.50, 0.0, .55, .42, (.15, .75, .10), {'x-cheek-bones-incr': .5, 'x-cheek-volume-decr': .3, 'nose-scale-vert-incr': .2, 'nose-hump-incr': .35, 'chin-prominent-incr': .3, 'x-eye-scale-incr': .25, 'mouth-lowerlip-volume-incr': .3, 'x-eye-bag-incr': .5, 'head-oval': .4},
    'young_caucasian_female', 'green', mood={'eyebrows-*-inner-up': .3, 'mouth-compression': .25, 'eyebrows-*-down': .25}, sweat=.45, grime=.75, coarse=.25, tone=(.98, .86, .78), scars=[((.50, -.28), (.72, -.52), .022)])
BROWN = strand(.70, .55, odd=.4); CAP = leather('cap', (.13, .062, .028), .7); TRIM = cloth('fleece', (.38, .29, .19), sheen=.9); COAT = leather('coat', (.105, .055, .028), .5); SCARF = cloth('scarf', (.62, .19, .030), 40, worn=.6); STRAP = leather('strap', (.055, .032, .020), .8); LENS = plain('lens', (.010, .014, .018), .03, Specular_IOR_Level=.9, Coat_Weight=1.0, Coat_Roughness=.02); PAPER = cloth('paper', (.60, .50, .34), worn=.62, sheen=0)
P.brows(BROWN, 600, thick=.042)
with P.on('head'):  # a flying cap with its flaps down, and goggles pushed up on it
    down = EDGE = lambda a: .50 - .125*np.exp(-(a/.9)**2) + .20*np.exp(-((np.abs(a) - 1.66)/.36)**2) + .22*smoothstep(np.abs(a), 2.0, 2.8)
    P.shell(CAP, down, lambda a, t: .075 + .03*np.exp(-(np.sin(a)/.035)**2)*(t < .95) + .02*np.exp(-(np.cos(a)/.035)**2) + .06*np.exp(-((np.abs(a) - 1.62)/.22)**2)*smoothstep(t, .55, .7)); P.shell(TRIM, down, lambda a, t: .11 + .02*np.sin(23*a) + .02*np.sin(41*a + 9*t), start=.90, n=(8, 288), thick=.07)
    loop(.77, -.66, .97, 1.14, .055, STRAP, -.20)
    for s in (1, -1):
        with at(move(s*.36, .78, .46), turn('Y', s*.30), turn('X', -.42)): lathe((0, 0, 0), (0, 0, 1), [(-.16, .26), (-.05, .31), (.10, .30), (.16, .32), (.19, .30), (.19, .235), (.13, .23)], BRASS, 48, .015); ball((0, 0, .10), .24, LENS, (1, 1, .30), 32); rivets([(.275*math.cos(a), .275*math.sin(a), .185) for a in np.arange(8)*math.pi/4 + .3], (0, 0, 1), IRON, .022)
    rod((-.10, .80, .58), (.10, .80, .58), .05, BRASS, 12)
P.hair(BROWN, 220, lambda p: P.below(EDGE, .0, .035)(p)*(np.abs(p[..., 0]) < .62)*(p[..., 2] > -.6), lambda p, n: np.stack([1.2*np.sign(p[:, 0] + .1), -.35 - .6*np.abs(p[:, 0]), .15 + 0*p[:, 0]], -1), .42, lift=.25, down=.6, messy=.22, curl=.2)
P.wear(COAT, -2.05, .8, .20, .12)
with P.on('spine01'):
    for k, (y, r_) in enumerate(((-1.62, .24), (-1.92, .28), (-2.22, .27))): loop(y, -.46, .80 + .09*k, .92 + .10*k, r_, SCARF, .20 + .03*k, wave=.035)
    tube(curve([(-.55, -2.1, .75), (-.72, -2.7, 1.25), (-.80, -3.5, 1.38), (-.86, -4.6, 1.45)]), curve([(.20, 0, 0), (.24, 0, 0), (.27, 0, 0), (.24, 0, 0)])[:, 0], SCARF, 16)
    tube(curve([(1.6, -2.0, -1.0), (1.35, -2.05, -.1), (.5, -3.2, 1.40), (-.8, -4.9, 1.6), (-1.6, -6.0, 1.5)]), .10, STRAP, 4); lathe((.62, -3.02, 1.42), (.1, .2, 1), [(0, .20), (.06, .20), (.06, .13), (0, .13)], BRASS, 4, .02); 0
    base_ = np.array([.62, -1.45, -.95]); k = np.linspace(0, 1, 70)  # her braid, over her left shoulder
    spine = curve([(.55, -1.25, -1.0), (.95, -1.75, -.5), (1.10, -2.35, .35), (1.02, -3.2, 1.05), (.98, -4.1, 1.35)], 70); lines = []; r = np.random.default_rng(5)
    for j in range(3):
        ph = k*2*math.pi*5 + j*2*math.pi/3; mid_ = spine + np.stack([.105*np.sin(ph), 0*ph, .055*np.sin(2*ph)], -1)*(1 - .35*k)[:, None]
        for q in range(420): off = r.normal(0, .036, 3); a = r.uniform(0, 6.28); lines.append(mid_ + off*(1 - .3*k)[:, None] + .008*np.stack([np.sin(k*40 + a), np.cos(k*37 + a), np.sin(k*31 + a)], -1))
    lathe(spine[-6], spine[-1] - spine[-8], [(-.09, .10), (-.07, .13), (.07, .13), (.09, .10)], SCARF, 20, .02)
P.strands(BROWN, np.stack(lines)[:, ::2], .0065, 'spine01')
P.face(.24, .05, -.08); hand = P.reach('R', (-1.35, -3.12, 1.75), (-1, -.8, -.1), (.55, .72, .25), (.35, -.30, .9), .95, thumb=.9); P.reach('L', (3.0, -5.0, .8), (.6, -1, -.4), (0, -1, .2), (-1, 0, 0), .5); P.look(-.12, .02)
with P.on('wrist.R'):
    with at(move(*(hand['at'] + [.42, .42, .16])), turn('Z', -.20), turn('X', -.16), turn('Y', .10)):
        box((0, 0, 0), (.88, .58, .022), PAPER, .008); INK = plain('ink', (.03, .022, .03), .6); hand_ = np.random.default_rng(2)
        for k in range(3): x = np.linspace(-.62, .22 - .16*k, 90); tube(np.stack([x, .20 - .17*k + .030*np.sin(x*46 + k)*hand_.uniform(.4, 1.2, 90) + .012*np.sin(x*17), 0*x + .026], -1), .0065, INK, 4)
        box((.63, .33, .026), (.15, .18, .004), PAINT, 0); [tube(np.stack([.42 + q*np.cos(np.linspace(0, 6.3, 40)), .30 + q*np.sin(np.linspace(0, 6.3, 40)), 0*np.linspace(0, 6.3, 40) + .032], -1), .007, INK, 4) for q in (.15, .19)]; [tube([(-.88, s*.56, -.02), (0, -.02, -.026), (.88, s*.56, -.02)], .006, IRON, 4) for s in (1, -1)]
ring(); works(seed=23); sitting(P=P)

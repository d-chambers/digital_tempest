# The Hum: a blowfly too fat to fly. Its belly is a clear bag of its own young, all turning over, and its torn wings still buzz.
from hive import *
METAL = shell('metal', (.004, .012, .013), (.010, .046, .042), (.09, .11, .035), rough=.16, metallic=.75, relief=.9); MARKED = shell('marked', (.004, .016, .018), (.012, .070, .062), (.10, .13, .035), paint=1.0, marks=.36, much=.56, seed=2.2, rough=.18, metallic=.6, relief=.8, edge=0); LEG = shell('leg', (.008, .009, .009), (.035, .034, .028), (.22, .17, .08), rough=.10, relief=.25)
SKIN = flesh('skin', (.46, .36, .22), (.38, .20, .13), (.06, .03, .025), (.18, .03, .035), veins=1.2, boils=.55, relief=.8); BELLY = jelly('belly', (.95, .72, .36), (.50, .30, .15), (.36, .05, .04), clear=.94, veins=.55); MEAT = flesh('meat', (.17, .055, .022), (.12, .030, .018), (.035, .008, .006), (.05, .006, .008), boils=0, under=.8)
MAGGOT = simple('maggot', (.86, .74, .50), .20, Subsurface_Weight=.6, Subsurface_Radius=(.9, .5, .25), Subsurface_Scale=.3, Coat_Weight=1.0, Coat_Roughness=.05)
def compound():  # an eye of hundreds, gone dull in places
    m, nt = material('compound'); n = N(nt); co = rest(n); cell = n('TexVoronoi', Vector=co, Scale=11.0, Randomness=.45); a = n('TexNoise', Vector=co, Scale=1.0, Detail=3.0); c = n.mix(n.step(n('TexWave', _set={'bands_direction': 'Z'}, Vector=co, Scale=.55, Distortion=1.5), .2, .8), (.16, .010, .008), (.34, .040, .012)); c = n.mix(n.times(n.step(a, .56, .66), .8), c, (.30, .23, .14)); c = n.mix(n.times(n.step(cell, .40, .62), .8), c, (.020, .003, .002))
    n.end(n('BsdfPrincipled', Base_Color=c, Roughness=.13, Subsurface_Weight=.25, Subsurface_Radius=(.6, .1, .05), Subsurface_Scale=.2, Coat_Weight=1.0, Coat_Roughness=.04, Coat_IOR=1.6), height=n.times(n.step(cell, .55, .10), .012)); return m
def film():  # a wing: cells of dirty glass between brown veins
    m, nt = material('film'); n = N(nt); co = rest(n); uv = n('Mapping', Vector=n('UVMap'), Scale=(5.2, 3.1, 1)); vein = cracks(n, stir(n, uv, .8, .25), 1.0, .055); dirt = n.step(n('TexNoise', Vector=co, Scale=1.1, Detail=5.0), .42, .66); c = n.mix(dirt, (.24, .19, .10), (.070, .034, .018)); c = n.mix(vein, c, (.012, .009, .006))
    b = n('BsdfPrincipled', Base_Color=c, Roughness=.16, Coat_Weight=1.0, Coat_Roughness=.06, Thin_Film_Thickness=420.0, Thin_Film_IOR=1.5); n.end(n('MixShader', Fac=n.math('MINIMUM', n.plus(.52, n.times(dirt, .36), n.times(vein, .6)), 1.0), i1=n('BsdfTransparent', Color=(.85, .74, .52)), i2=b), height=n.times(vein, .03)); return m
FACET, FILM = compound(), film()

# ---- The belly: clear skin over a crowd of maggots, tied in by four bands of shell on top
belly = Trunk([(0, 0, 2.55, -4.75), (.3, 0, 2.95, -3.5), (.6, 0, 3.05, -1.7), (1, 0, 3.40, .55)], [(0, .30, .25), (.07, 1.35, 1.15), (.28, 2.45, 2.05), (.52, 2.70, 2.25), (.76, 2.15, 1.85), (1, .75, .70)], lambda u, a: 1 - .06*np.abs(np.cos(np.pi*u*5))**6 + .05*np.sin(a*2 + 1 + u*3) + .03*np.sin(a*5 + u*11)); sack = lambda p: np.concatenate([p[..., :1], np.maximum(p[..., 1:2], .35 + .4*np.exp(np.minimum(p[..., 1:2] - .75, 0))), p[..., 2:]], -1); belly.skin('belly', BELLY, sack)
u_, a_ = np.linspace(.03, .97, 90)[:, None], np.linspace(0, 2*np.pi, 110, endpoint=False)[None]; core = belly.at(u_, a_, 0, .74)[0]; mesh('belly', core.reshape(-1, 3), grid(90, 110, True) + [list(range(110))[::-1], list(range(89*110, 90*110))], MEAT, np.stack(np.broadcast_arrays(u_, a_), -1).reshape(-1, 2))
for i in range(130):  # each pressed against the skin from inside
    u, a = rng.uniform(.13, .84), rng.uniform(-1.2, 4.3); p, nn = belly.at(u, a, -.25); p[1] = max(p[1], .95); long = rng.uniform(.42, .66); w = unit(np.cross(nn, rng.normal(size=3))); k = np.linspace(-1, 1, 26)[:, None]; b = unit(np.cross(w, nn))*rng.uniform(-.35, .35); tube(p + w*long*k + b*(1 - k**2) - nn*.10*k**2, long*.30*np.clip(1 - np.abs(k[:, 0] - .12)**2.6, .02, 1)**.6*(1 + .09*np.sin(k[:, 0]*24)), MAGGOT, 14, 'maggot'); ball(p + w*long*1.0, long*.10, GRUBHEAD, seg=10, name='maggot')
for k, (u0, u1, arc) in enumerate([(.96, .74, 1.0), (.755, .56, .50), (.575, .38, .46), (.395, .20, .44), (.215, .04, .50)]): belly.plate(u0, u1, arc, MARKED if k else METAL, mid=math.pi/2 + (0, .05, -.04, .06, 0)[k], lift=.05, flare=.10, dome=.10, thick=.11, ragged=.07, res=(30, 90))
p, nn = belly.at(np.repeat([.06, .21, .40, .59, .78], 24), np.tile(np.linspace(.35, 2.8, 24), 5) + rng.normal(0, .03, 120), .10); spikes(p, nn + [0, .1, -.9], rng.uniform(.7, 1.35, 120), .034, droop=.1); p, nn = belly.scatter(130, (.05, .9), (-.6, 3.8)); spikes(p, nn + [0, 0, -.5], rng.uniform(.25, .5, 130), .016)
for u, a, r in [(.62, .62, .46), (.655, .36, .34), (.57, .40, .36), (.60, .14, .30), (.50, 2.62, .44), (.545, 2.84, .32), (.455, 2.86, .30)]: p, nn = belly.at(u, a, r*.35); egg(p, nn, r, SKIN)

# ---- The chest, humped and shining, with stiff bristles
chest = Trunk([(0, 0, 3.55, -.25), (.5, 0, 3.90, 1.05), (1, 0, 3.55, 2.25)], [(0, 1.05, .95), (.4, 1.62, 1.42), (.75, 1.40, 1.20), (1, .55, .55)], lambda u, a: 1 - .05*np.exp(-((a - math.pi/2)/.10)**2) - .05*np.abs(np.cos(np.pi*(u*2 + .2)))**10, 150); chest.skin('chest', METAL, m=170); chest.plate(.42, .0, .72, MARKED, lift=.06, flare=.20, dome=.18, thick=.12, name='chest'); p, nn = chest.scatter(110, (.08, .95), (-.3, 3.45)); spikes(p, nn + [0, .1, -.6], rng.uniform(.4, 1.05, 110), .030, droop=.1, name='chest')
swallowed((.95, 4.6, .6), (1.75, 5.45, -.1), .15); rock((-.75, 5.05, .15), .40, (1, .7, 1), 1.0)

# ---- Wings, held up and torn, and the two small clubs behind them
def wing(root, to, lean, long, wide, seed, side, name):
    U, V = 70, 40; u, v = np.linspace(0, 1, U)[:, None], np.linspace(-1, 1, V)[None]; to = unit(to); chord = unit(np.array(lean) - to*np.dot(lean, to)); n_ = np.cross(to, chord); lead = wide*.36*np.sin(np.clip(u*1.35 + .05, 0, 1)*np.pi*.5 + .02)*(1 - .55*u**3); trail = wide*np.sqrt(np.clip(np.sin(np.pi*np.clip(u*.90 + .06, 0, 1)), 0, 1)); torn = np.clip(.62*np.sin(u*9 + seed)*np.sin(u*23 + seed*2) + .30*np.sin(u*41 + seed), 0, 1)*smooth(u, .28, .5); w = np.where(v < 0, v*trail*(1 - torn), v*lead)
    p = np.array(root, float) + to*(u*long*(1 - .10*v**2)*(1 - .05*np.sin(v*9 + seed)*u))[..., None] + chord*w[..., None] + n_*(.34*np.sin(u*2.8)*side + .10*np.sin(v*5 + u*8) - .22*v)[..., None]; hole = ((np.hypot((u - .60)*long, w + wide*.45) < .34 + .10*np.sin(v*14)) | (np.hypot((u - .82)*long, w + wide*.28) < .22) | (np.hypot((u - .36)*long, w + wide*.62) < .20)); g = [f for f in grid(U, V, False) if not hole.ravel()[f].any()]
    o = mesh(name, p.reshape(-1, 3), g, FILM, np.stack(np.broadcast_arrays(u, v*.5 + .5), -1).reshape(-1, 2)); so = o.modifiers.new('thick', 'SOLIDIFY'); so.thickness = .035; k = np.linspace(0, 1, U)
    for row, r in ((V - 1, .115), (27, .070), (20, .055), (12, .040)): tube(p[:, row], np.maximum(r*(1 - .8*k), .012), LEG, 8, name)
for s_, side in ((1, 'R'), (-1, 'L')): wing((s_*.95, 4.75, .55), (s_*.86, 1.0, -.72), (.30*s_, .55, .9), 5.0, 1.95, 1.0 if s_ > 0 else 3.9, s_, 'wing' + side); tube(curve([(s_*1.2, 4.1, -.05), (s_*1.7, 4.45, -.35), (s_*2.1, 4.5, -.75)], 20), [.09]*14 + [.20, .26, .28, .24, .16, .04], SKIN, 12, 'chest'); ball((s_*1.0, 4.65, .5), .36, SKIN, seg=20, name='chest')

# ---- The head: two great dull eyes with a raw face between them, and a sponge of a mouth that never dries
ball((0, 3.30, 2.75), .92, SKIN, (.95, 1.0, .80), 40, 'head')
for s_ in (-1, 1): ball((s_*.80, 3.62, 2.85), .92, FACET, (.78, 1.02, .86), 60, 'head'); w = curve([(s_*.16, 3.75, 3.45), (s_*.30, 3.55, 3.95), (s_*.62, 3.05, 4.10)], 20); tube(w, [.11]*8 + [.13]*6 + [.06]*6, LEG, 10, 'head'); spikes([w[13]], [[s_*.6, .6, .5]], .55, .02, name='head')
eyes([(0, 4.32, 2.95, .15), (.19, 4.20, 3.12, .12), (-.19, 4.20, 3.12, .12)], None); p = np.stack([rng.uniform(-.35, .35, 40), rng.uniform(2.7, 4.1, 40), np.full(40, 3.36)], -1); spikes(p, p - [0, 3.35, 2.6], rng.uniform(.2, .5, 40), .016, name='head')
trunk = curve([(0, 2.75, 3.10), (0, 2.05, 3.20), (0, 2.05, 3.75), (0, 1.62, 4.02)], 50); tube(trunk, .34 - .10*np.linspace(0, 1, 50) + .025*np.sin(np.arange(50)*.9), SKIN, 22, 'trunk')
for s_ in (-1, 1):
    ball((s_*.30, 1.50, 4.05), .42, RAW, (.95, .55, 1.15), 32, 'trunk')
    for i in range(6): z = 3.70 + i*.14; tube(np.array([[s_*.08, 1.30, z], [s_*.36, 1.24, z + .02], [s_*.64, 1.42, z]]), [.035, .045, .02], FRILL, 8, 'trunk')
string((.12, 1.30, 4.25), (.14, .20, 4.27), 0, .065, .19, 'trunk'); string((-.32, 1.28, 4.0), (-.33, .62, 4.0), 0, .045, .12, 'trunk'); string((.45, 1.32, 3.8), (.47, .85, 3.8), 0, .035, .09, 'trunk'); string((.05, 1.0, -4.3), (.05, .22, -4.35), 0, .05, .13)
legs(LEG, LEG, hairs=60, hair=.75, thorns=4)

def bend(name, now, kind, p, q):
    front = smooth(q[:, 2], .6, 2.6)
    if now['moving']: k = now['phase']*2*math.pi; low = smooth(q[:, 1], .3, 2.4); p[:, 1] += .08*math.cos(k*2)*low; p[:, 0] += .10*math.sin(k)*low*(1 - front) + .06*np.sin(q[:, 2]*1.2 + k)*low
    if kind == 'maggot': p = twitch(p, q, now['phase']*2 + (.3 if name == 'spit' else 0), .55)
    if kind == 'grub': p = twitch(p, q, now['phase'])
    if kind[:4] == 'wing': s_ = 1 if kind[4] == 'R' else -1; beat = .10*math.sin(now['phase']*2*math.pi*3 + 1)*now['moving'] + (.22 if name == 'spit' else -.14 if name == 'gulp' else 0); p = swing(p, np.array([s_*.95, 4.7, .5]), (0, 0, 1), s_*beat)
    if name in ('gulp', 'spit') and kind != 'hip':
        gulp = name == 'gulp'; m = np.array([0, 2.6, -2.2]); full = smooth(q[:, 2], .2, -1.2)[:, None]; p = p + (p - m)*full*((.05, .06, .04) if gulp else (-.05, -.05, -.03))
        if kind == 'trunk': p = p + smooth(q[:, 1], 2.8, 1.6)[:, None]*(np.array([0, .75, -.55]) if gulp else np.array([0, .15, .55]))
        else: p[:, 2] += front*(-.10 if gulp else .25)
    return p
finish(bend, height=8.3, heap=(3.1, 2.9), far=1.18, aside=.2)

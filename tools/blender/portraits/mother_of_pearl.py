# Mother-of-Pearl, grit in a miner's eye: the shape of a face, rolled smooth, with a slit left for the air.
from growths import *
def nacre():
    m, nt = material('nacre'); n = N(nt); co = rest(n); a = n('TexNoise', Vector=stir(n, co, .7, .9), Scale=1.1, Detail=3.0); lines = n('TexWave', _set={'wave_type': 'RINGS'}, Vector=stir(n, co, .8, .5), Scale=2.0, Distortion=2.5, Detail=2.0); face = n('LayerWeight', 1, Blend=.5); h = n.plus(n.times(a, 9.0), n.times(face, 5.5), n.times(lines, .8)); hue = n('CombineColor', Red=n.plus(.62, n.times(n.math('SINE', h), .22)), Green=n.plus(.62, n.times(n.math('SINE', n.plus(h, 2.1)), .17)), Blue=n.plus(.64, n.times(n.math('SINE', n.plus(h, 4.2)), .22)))
    n.end(n('BsdfPrincipled', Base_Color=hue, Metallic=.30, Roughness=.20, Subsurface_Weight=.25, Subsurface_Radius=(.8, .5, .5), Subsurface_Scale=.3, Coat_Weight=1.0, Coat_Roughness=.03), height=n.times(lines, .004)); return m
FEEL = simple('feel', (.50, .16, .11), .2, Subsurface_Weight=.5, Subsurface_Radius=(1, .4, .2), Subsurface_Scale=.1, Coat_Weight=1.0, Coat_Roughness=.05); BLUE = simple('blue', (.004, .030, .080), .05, Coat_Weight=1.0, Coat_Roughness=.01, Emission_Color=(.02, .30, .60), Emission_Strength=.35); PEARL = nacre(); den(-3.4, seed=17, embers=4)
def mask(p):
    q = p - [0, .10, 0]; a = np.stack([np.abs(q[..., 0]), q[..., 1], q[..., 2]], -1); d = smin(ell(q, (0, .28, -.10), (.98, 1.12, .95)), ell(q, (0, -.55, .05), (.68, .78, .72)), .35); d = smax(d, -ell(a, (.38, .12, .98), (.27, .19, .22)), .22); d = smin(d, ell(a, (.36, .10, .66), (.24, .16, .14)), .08); d = smin(d, caps(q, (0, .18, .80), (0, -.24, 1.03), .07, .13), .16); d = smin(d, ell(a, (.10, -.27, .88), (.10, .08, .10)), .08)
    d = smin(d, ell(q, (0, -.60, .70), (.30, .17, .16)), .12); d = smax(d, -ell(q, (0, -.60, .86), (.21, .030, .30)), .04); return smin(smin(d, caps(q, (0, -.9, -.1), (0, -2.0, -.2), .44, .60), .35), ell(q, (0, -2.75, -.25), (1.75, .85, .85)), .5)
with hum((0, -1.6, -.2), (0, 1, 0), .05, 1), hum((0, -1.6, -.2), (0, 0, 1), .025, 1, .3): head = carve(mask, (-2.0, -3.4, -1.3), (2.0, 1.7, 1.4), .030, PEARL, 'mask'); ball((0, -.50, .60), .20, HOLLOW, (1.1, .22, .6)); bubble = lambda t: once(t, .10, .34, .02 if t > .4 else .22)  # it swells at the slit, and bursts
c0 = np.array([.02, -.53, .92])
with moving(lambda p, q, t: c0 + (p - c0)*(1 + 2.6*bubble(t)) + [0, 0, .20*bubble(t)]): ball(c0, .055, SLIME, seg=30, name='bubble')
shut = lambda s: moving(lambda p, q, t: swing(p, np.array([0, -1.6, -1.0]), (0, 1, 0), s*.07*np.sin(TAU*t)))
for s in (1, -1):  # the two halves of its shell, with the wet edge of the thing that lives there, and its rows of eyes
    fan = lambda e: 1 + .045*np.cos(e*34)
    with shut(s), at(move(s*.18, -1.75, -1.0), turn('Y', -s*.42), turn('Z', -s*.36)):
        e, k = np.linspace(-1.25, 1.25, 260)[None], np.linspace(.02, 1, 90)[:, None]; size = 3.75*(np.cos(e*.75)**.55)*fan(e); x, y = np.sin(e)*size*k*.60, np.cos(e*.92)*size*k; z = -.75*np.sin(np.pi*np.clip(k*.94, 0, 1))*np.cos(e*.8) + .055*np.cos(e*34)*k**1.3
        shell_ = mesh('valve', np.stack([x, y, z*np.ones_like(x)], -1).reshape(-1, 3), grid(90, 260, False), PEARL); shell_.modifiers.new('thick', 'SOLIDIFY').thickness = .09; rim = np.stack([x[-1], y[-1], z[-1] + .06], -1); u = np.linspace(0, 1, 260)
        with moving(lambda p, q, t: p + np.stack([0*q[:, 0], 0*q[:, 0], .05*np.sin(TAU*2*t + q[:, 1]*3) - .05*np.sin(q[:, 1]*3)], -1)): tube(rim*.985, .13*(1 + .30*np.sin(u*110) + .15*np.sin(u*37)), BROW, 18, 'mantle'); i = np.arange(6, 254, 4); d = rim[i]/np.linalg.norm(rim[i], axis=1)[:, None]; spikes(rim[i] + [0, 0, .06], -d*.8 + [0, 0, 1.0], .42*dice.uniform(.6, 1.3, len(i)), .030, FEEL, .35, 'feel', 10, 14)
        for j in range(8, 252, 14): eye(rim[j] + [0, 0, .14], .068 + .02*(j % 3), (0, 0, 1), None, mat=BLUE)
necklace = [(x, -1.72 - .40*math.cos(x*1.05), .70 - .10*x*x) for x in np.linspace(-1.35, 1.35, 11)]
for i, p in enumerate(necklace): ball(p, .10 + .055*((i*5) % 4)/3, PEARL, seg=36, name='pearl')
grit, n = front(head, .55, .14); ball(grit, .055, WRECK, seg=16, name='grit')
creep_ = carve(lambda p: smin(ell(p, (-1.15, -2.35, .45), (.95, .55, .55)), ell(p, (1.25, -2.50, .45), (.95, .55, .55)), .3) + .06*lumps(p, 3, 2), (-2.3, -3.2, -.3), (2.4, -1.6, 1.3), .036, SORE, 'body'); bristles(creep_, 160, .22, .007); beads(*pick(creep_, 30, lambda p, n: n[:, 2] > .2), dice.uniform(.02, .05, 30))
drool((-.12, -.60, .90), .75, .018, .06); sitting(breath=.006, key=(1, .93, .86), strength=.8, rims=.8)

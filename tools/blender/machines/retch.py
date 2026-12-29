# The Retch: a slug with a throat full of bile.
from hive import *
# ---- The body: rings along a spine that lies on the ground and rears up at the front
U, V = 360, 288
u = np.linspace(0, 1, U); v = np.linspace(0, 2*np.pi, V, endpoint=False)
spine = spline([(0, .10, -5.9), (.10, .42, -5.0), (.24, .95, -3.6), (.40, 1.45, -1.9), (.54, 1.70, -.2), (.66, 2.02, 1.45), (.78, 2.72, 2.75), (.88, 3.42, 3.55), (.95, 3.82, 4.20), (1, 3.95, 4.80)], u)
size = spline([(0, .05, .05), (.10, .85, .42), (.24, 1.75, 1.05), (.40, 2.45, 1.75), (.54, 2.65, 2.05), (.66, 2.35, 1.95), (.78, 1.85, 1.62), (.88, 1.62, 1.38), (.95, 1.42, 1.22), (1, 1.06, .95)], u)
c = np.stack([.45*np.sin(u*5.2 - 1.2)*(1 - u)**.6, spine[:, 0], spine[:, 1]], -1); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]
right = np.cross([0, 1., 0], t); right /= np.linalg.norm(right, axis=1)[:, None]; up = np.cross(t, right)
# deep folds where the body bends, and a slow wave running through it
wave = 1 + .045*np.sin(u*34)*np.clip(u*4, 0, 1)*np.clip((.8 - u)*4, 0, 1)
prof = np.sign(np.sin(v))*np.abs(np.sin(v))**.92
body = c[:, None] + right[:, None]*(np.cos(v)[None, :, None]*(size[:, 0]*wave)[:, None, None]) + up[:, None]*(prof[None, :, None]*(size[:, 1]*wave)[:, None, None])
low = np.clip((.45 - body[..., 1])/.9, 0, 1); body[..., 0] += np.sign(body[..., 0] - c[:, None, 0])*low*.38*np.clip(size[:, :1], 0, 1); body[..., 1] = np.where(body[..., 1] < .16, .02 + .14*np.exp((body[..., 1] - .16)*2), body[..., 1])
uv = np.stack(np.meshgrid(u, v/(2*np.pi), indexing='ij'), -1).reshape(-1, 2)
mesh('body', body.reshape(-1, 3), grid(U, V, True) + [list(range(V))[::-1]], HIDE, uv)

# The skirt of the foot: a thin frill all the way round, waving
F, W = 900, 14
s = np.linspace(0, 1, F); half = np.linspace(.015, .70, F//2); along = np.concatenate([half, half[::-1]]); sgn = np.concatenate([np.ones(F//2), -np.ones(F//2)])
cx = np.interp(along, u, c[:, 0]); cz = np.interp(along, u, c[:, 2]); sw = np.interp(along, u, size[:, 0]); d = np.interp(along, u, t[:, 0]); out = np.stack([sgn, np.zeros(F), -d*sgn], -1)
fade = np.clip(along/.05, 0, 1)*np.clip((.70 - along)/.10, 0, 1); q = np.linspace(0, 1, W)
ruffle = np.sin(along*150 + sgn*.6 + 2*np.sin(along*23)) + .5*np.sin(along*67 + 1.3*sgn)
frill = np.empty((F, W, 3))
for j, k in enumerate(q):
    reach = sw*.93 + fade*k*(.95 + .22*np.sin(along*41 + sgn)); frill[:, j, 0] = cx + out[:, 0]*reach; frill[:, j, 2] = cz + out[:, 2]*reach; frill[:, j, 1] = .46*(1 - k)**1.4 + .05 + fade*(k**1.5)*(.17*ruffle + .20)
frill[..., 1] = np.maximum(frill[..., 1], .03)
fob = mesh('frill', frill.reshape(-1, 3), grid(F, W, False), FRILL, np.stack(np.meshgrid(s, q, indexing='ij'), -1).reshape(-1, 2)); sol = fob.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = .09; sol.offset = 0

# The mantle: a thick saddle over the back, its edge lifted, with a breathing hole on the right
MU, MV = 200, 200
mu = np.linspace(.40, .735, MU); mv = np.linspace(-1, 1, MV); cc = np.stack([np.interp(mu, u, c[:, i]) for i in range(3)], -1); rr = np.stack([np.interp(mu, u, right[:, i]) for i in range(3)], -1); uu = np.stack([np.interp(mu, u, up[:, i]) for i in range(3)], -1); sz = np.stack([np.interp(mu, u, size[:, i]) for i in range(2)], -1)
along_m = (mu - mu[0])/(mu[-1] - mu[0])*2 - 1; width = np.sqrt(np.clip(1 - np.abs(along_m)**2.6, 0, 1)); ang = np.pi/2 - mv[None]*1.16*width[:, None]
rim = np.maximum(np.abs(mv)[None], np.abs(along_m)[:, None]); lift = 1.09 + .13*np.sqrt(np.clip(1 - rim**6, 0, 1)) + .045*np.sin(ang*13 + along_m[:, None]*4)*rim**4
hole = np.exp(-(((ang - .62)/.17)**2 + ((along_m[:, None] - .15)/.17)**2)); lift = lift + .10*np.exp(-((np.sqrt(((ang - .62)/.17)**2 + ((along_m[:, None] - .15)/.17)**2) - 1.35)/.35)**2) - .30*hole**2
mant = cc[:, None] + rr[:, None]*(np.cos(ang)*sz[:, :1]*lift)[..., None] + uu[:, None]*(np.sin(ang)*sz[:, 1:]*lift)[..., None]
mob = mesh('mantle', mant.reshape(-1, 3), grid(MU, MV, False), MANTLE, np.stack(np.meshgrid(np.linspace(0, 1, MU), np.linspace(0, 1, MV), indexing='ij'), -1).reshape(-1, 2)); sol = mob.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = .16; sol.offset = -1
def on(uu_, a, k=1.0):  # a point on the hide: where along, angle from the right side, how far out
    p, r_, u_ = (np.array([np.interp(uu_, u, m[:, i]) for i in range(3)]) for m in (c, right, up)); w, h_ = (np.interp(uu_, u, size[:, i]) for i in range(2)); return p + r_*math.cos(a)*w*k + u_*math.sin(a)*h_*k, r_*math.cos(a) + u_*math.sin(a)
at, nrm = on(.569, .62, 1.0); ball(at - nrm*.10, .27, simple('hollow', (.02, .004, .003), .2, Coat_Weight=1.0), seg=32)

# ---- The head: a round mouth that opens forward and down, ringed with teeth, over a bag of bile
face = c[-1]; look = np.array([0, -.42, .91]); look /= np.linalg.norm(look); hx = np.array([1., 0, 0]); hy = np.cross(look, hx)
hy = hy if hy[1] > 0 else -hy
ringv = np.linspace(0, 2*np.pi, 120, endpoint=False)
lipk = [(-.55, 1.20), (-.25, 1.34), (.02, 1.42), (.22, 1.34), (.28, 1.18), (.16, 1.04), (-.12, .94), (-.6, .80), (-1.2, .60), (-1.9, .35), (-2.3, .05)]
lk = spline([(i/(len(lipk) - 1), *k) for i, k in enumerate(lipk)], np.linspace(0, 1, 90)); mouth = face + look*.05
crinkle = 1 + .035*np.sin(ringv*17)[None] * np.exp(-((np.linspace(0, 1, 90) - .33)/.16)**2)[:, None]
lips = mouth + look*lk[:, None, :1] + (hx*np.cos(ringv)[None, :, None] + hy*np.sin(ringv)[None, :, None]*.86)*(lk[:, None, 1:]*crinkle[..., None]*.95)
split = 38; lu = np.stack(np.meshgrid(np.linspace(0, 1, 90), np.linspace(0, 1, 120), indexing='ij'), -1)
mesh('lips', lips[:split + 1].reshape(-1, 3), grid(split + 1, 120, True), FRILL, (lu[:split + 1]*[.35, 1]).reshape(-1, 2)); mesh('gullet', lips[split:].reshape(-1, 3), grid(90 - split, 120, True), GULLET, lu[split:].reshape(-1, 2))
for ring, (depth, rad, count_, long) in enumerate([(.14, 1.05, 26, .50), (-.22, .90, 22, .50), (-.65, .74, 18, .42)]):
    for i in range(count_):
        a = 2*math.pi*(i + .5*ring)/count_ + rng.normal(0, .03); dirn = hx*math.cos(a) + hy*math.sin(a)*.86; l = long*rng.uniform(.7, 1.25); k = np.linspace(0, 1, 9)
        p = mouth + look*(depth + .10*np.sin(k*2.2))[:, None] + dirn*(rad - k*l)[:, None] - look*(k**2*.16)[:, None]; tube(p, .085*(1 - k)**.75 + .004, TOOTH, 10)
sac = face + np.array([0, -1.80, -.22]); sob = ball(sac, 1.34, BILE, (1.16, 1.0, 1.0), 128, 'sac'); co_s = np.empty(len(sob.data.vertices)*3); sob.data.vertices.foreach_get('co', co_s); co_s = co_s.reshape(-1, 3); q_ = co_s - B(sac); hgt = q_[:, 2]/1.34
q_[:, :2] *= (1 - .30*np.clip(hgt, 0, 1) + .16*np.clip(-hgt, 0, 1))[:, None]; q_ *= (1 + .055*np.sin(q_[:, 0]*3.1 + 1)*np.sin(q_[:, 1]*2.7) + .04*np.sin(q_[:, 0]*5.3)*np.cos(q_[:, 2]*4.9))[:, None]; q_[:, 0] += .16*np.clip(-hgt, 0, 1); sob.data.vertices.foreach_set('co', (q_ + B(sac)).ravel())
for i in range(5): a = rng.uniform(0, 6.28); ball(sac + 1.32*np.array([math.cos(a)*.9, rng.uniform(-.5, .3), abs(math.sin(a))*.85]), rng.uniform(.14, .27), BILE, seg=32, name='blister')

# Eyes on stalks, no two alike, and a cluster that never grew one
def stalk(base, tip, r0, r1, eye, bend):
    k = np.linspace(0, 1, 40); base, tip = np.array(base, float), np.array(tip, float); side = np.array(bend, float); p = base + (tip - base)*k[:, None] + side*np.sin(k*np.pi)[:, None]
    tube(p, r0 + (r1 - r0)*k**.7 + .035*np.sin(k*40)*(1 - k) + eye*.55*np.exp(-((k - .97)/.06)**2), STALK, 28); ball(tip + (p[-1] - p[-4])/np.linalg.norm(p[-1] - p[-4])*eye*.45, eye, EYE, seg=40)
h = c[int(U*.955)]
stalk(h + [.62, .85, 0], h + [1.35, 2.95, .55], .34, .16, .38, [.32, .1, -.25]); stalk(h + [-.62, .85, 0], h + [-1.55, 1.95, 1.05], .31, .15, .32, [-.35, .3, .1])
stalk(h + [.22, 1.0, -.15], h + [.05, 1.95, .75], .20, .10, .20, [.05, .2, -.25]); stalk(h + [1.15, .1, .25], h + [2.35, .15, 1.65], .24, .12, .17, [.1, -.35, .1]); stalk(h + [-1.15, .1, .25], h + [-2.15, -.25, 1.75], .24, .12, .17, [-.15, -.3, .1])
for i in range(9): a = rng.uniform(.2, 1.15); p, nn = on(rng.uniform(.86, .945), math.pi - a if i % 3 else a, 1.0); ball(p + nn*.05, rng.uniform(.09, .20), EYE, seg=28)

# Ore grown into its back, and a pipe it swallowed long ago
for uu_, a, r_ in [(.30, 1.25, .80), (.235, 1.9, .62), (.335, 2.15, .66), (.18, 1.35, .42), (.36, .85, .45)]: p, nn = on(uu_, a, .96); rock(p, r_, (1, .62, 1), rng.uniform(0, 3))
p, nn = on(.375, 1.75, .8); k = np.linspace(0, 1, 30)[:, None]; dirn = np.array([-.25, .9, -.55]); tube(p + dirn*k*2.5, np.full(30, .27), IRON, 32); tube(p + dirn*(.86 + k*.07)*2.5, np.full(30, .35), IRON, 32); tube(p + dirn*(2.45 + k*.06), np.full(30, .2), simple('dark', (0, 0, 0), .9), 24)

# Slime: strings from the lips and between the folds, and beads at their ends
def string(a_, b_, sag, r_, bead=None):
    k = np.linspace(0, 1, 44); a_, b_ = np.array(a_, float), np.array(b_, float); p = a_ + (b_ - a_)*k[:, None]; p[:, 1] -= sag*np.sin(k*np.pi); tube(p, r_*(.35 + 1.3*np.abs(k - .5)**1.5*2) + (0 if bead is None else bead*np.exp(-((k - .93)/.055)**2)), SLIME, 14)
for a, l, r_, bead in [(-1.95, 2.5, .060, .17), (-1.40, 1.7, .050, .14), (-2.45, 1.3, .040, .11), (-.95, 3.0, .055, .18), (-1.65, .9, .035, .09), (-.45, 1.5, .04, .11)]: p = mouth + look*.24 + (hx*math.cos(a) + hy*math.sin(a)*.86)*1.22; q0 = p + [0, -.1, .75]; string(p, [q0[0]*1.04, max(.15, p[1] - l), max(p[2], sac[2] + 1.45)], .12, r_, bead)
for a, b_ in [(2.5, -2.7), (.5, -.6), (1.2, -1.0), (1.9, -2.2)]: string(mouth + look*.1 + (hx*math.cos(a) + hy*math.sin(a)*.86)*1.08, mouth + look*.12 + (hx*math.cos(b_) + hy*math.sin(b_)*.86)*1.08, 0, .028)

def bend(name, now, kind, p, q):  # p moves with the crawl already; q is where it was at rest
    if now['moving']: k = now['phase']*2*math.pi; high = smooth(q[:, 1], 3.2, 6.8); p[:, 0] += .22*math.sin(k)*high; p[:, 1] += .12*math.cos(k)*high
    if name in ('gulp', 'spit'):
        gulp = name == 'gulp'; front = smooth(q[:, 2], .6, 4.2)*smooth(q[:, 1], .4, 2.6)
        if kind in ('sac', 'blister'): p = sac + (p - sac)*([1.2, 1.12, 1.2] if gulp else [.8, .86, .8])
        p[:, 2] += front*(-.55 if gulp else .60); p[:, 1] += front*(.35 if gulp else -.25)
    return p
finish(bend, height=7.4, scale=.93, heap=(3.4, 2.7), far=1.42, aside=.9)

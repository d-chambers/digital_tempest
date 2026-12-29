# Grudge, nine days of knocking: a lump of bone, grown to knock back through an iron door.
from growths import *
DOOR = metal('door', (.085, .080, .078), .5, .56, bright=(.34, .30, .26))
PLATE_ = shell('plate', (.016, .008, .007), (.075, .024, .014), (.30, .13, .055), marks=0, ridges=0, relief=.7); den(-3.4, SORE, 13, 3); glow((.2, .2, -1.5), 130, size=.5); a = np.linspace(0, TAU, 360, endpoint=False)[None]; k = np.linspace(0, 1, 60)[:, None]**2.2; tear = 1.12 + .20*np.sin(a*5 + 1) + .12*np.sin(a*9) + .10*np.abs(np.sin(a*7 + .6))**6; far_ = 3.9/np.maximum(np.abs(np.cos(a)), np.abs(np.sin(a))); r = tear + (far_ - tear)*k; bent = np.exp(-(r - tear)/.20)
hits = (.245, .435, .655); blow = lambda t: sum(once(t, h, .015, .012)*(1 if t < h + .02 else .6) for h in hits); back = lambda t: once(t, .10, .10, .06) + .8*once(t, .30, .09, .05) + 1.1*once(t, .49, .12, .06)
with still():
    with moving(lambda p, q, t: p + [0, 0, .035]*(blow(t)*np.exp(-np.hypot(q[:, 0], q[:, 1])/1.4)*(q[:, 2] > -2))[:, None]):
        door = mesh('door', np.stack([r*np.cos(a), r*np.sin(a), -.42 + bent*(.52 + .22*np.sin(a*9 + 2)) + .22*np.exp(-(r - tear)/.8) + .02*np.sin(r*3 + a*4)], -1).reshape(-1, 3), grid(60, 360, True), DOOR); door.modifiers.new('thick', 'SOLIDIFY').thickness = .07
        for y in (-2.35, 2.30): box((0, y, -.24), (3, .20, .07), DOOR, .02); rivets([(x, y, -.17) for x in np.arange(-2.4, 2.5, .48)], (0, 0, 1), WRECK, .085)
        for x in (-1.98, 1.98): rivets([(x, y, -.33) for y in np.arange(-1.8, 1.9, .45)], (0, 0, 1), WRECK, .085)
        for i in range(9): x = -1.88 + .11*i + (.25 if i > 4 else 0); rod((x, 1.72, -.27), (x + .03, 2.02 if i != 8 else 1.98, -.27), .013, LACE, 6)  # nine days, scratched into it
def fist():
    q = np.linspace(0, TAU, 33)
    for i in range(4):
        x = -.60 + .40*i; y = .42 + .07*math.sin(i*1.4 + .7); s = 1 - .06*abs(i - 1.3); u = np.linspace(0, 1, 40); fat = .205*s*(1 + .12*np.sin(u*np.pi) - .02*np.sin(u*30))
        tube(curve([(x*.8, y - .20, -1.1), (x, y, -.3), (x, y + .02, .32)], 40), fat*1.05, PLATE_, 24, 'finger'); tube(curve([(x, y - .02, .52), (x*.98, y - .34, .66), (x*.96, y - .66, .60)], 40), fat, PLATE_, 24, 'finger'); tube(curve([(x*.95, y - .74, .55), (x*.93, y - .80, .25), (x*.9, y - .70, 0)], 40), fat*.85, PLATE_, 20, 'finger')
        k_ = np.array([x, y + .09, .56]); carve(lambda p, k_=k_, s=s, i=i: smin(ell(p, k_, (.235*s, .25*s, .27*s)), np.minimum.reduce([ell(p, k_ + np.array([.13*math.cos(b), .14*math.sin(b), .17])*s, .085*s) for b in np.arange(5)*TAU/5 + i]), .07) + .010*lumps(p, 14, i), k_ - .36, k_ + .36, .018, BONE, 'knuckle'); tube(np.stack([np.cos(q), np.sin(q), 0*q], -1)*[.25*s, .25*s, 1] + [x, y + .05, .42], .06, SORE, 12, 'gum'); ball((x*.96, y - .70, .60), .185*s, SORE, seg=24, name='gum'); spikes([(x + e, y - .40, .86) for e in (-.08, .06)], [(e, .3, 1) for e in (-.3, .3)], .26, .045, CLAW, 0, sides=8)
    tube(curve([(-1.0, -.35, -.5), (-.98, -.42, .15), (-.62, -.62, .72)], 40), .20, PLATE_, 24, 'thumb'); tube(curve([(-.55, -.62, .76), (-.18, -.66, .88), (.14, -.60, .86)], 40), .17*(1 - .35*np.linspace(0, 1, 40)**3), PLATE_, 24, 'thumb'); ball((-.58, -.62, .74), .19, SORE, seg=24, name='gum'); jaw([(.12, -.60, .88), (.36, -.58, .92), (.50, -.46, .84)], [.10, .08, .006], CLAW, (), 24)
    arm = carve(lambda p: smin(ell(p, (0, 0, -.62), (.88, .66, .62)), caps(p, (0, -.1, -.8), (0, -.3, -3), .62, .85), .3) + .04*lumps(p, 3, 3), (-1.3, -1.4, -3), (1.3, 1.0, .2), .040, SORE, 'arm'); bristles(arm, 200, .3, .008); return arm
with moving(lambda p, q, t: p + np.array([.05, .10, -.50])*(back(t)) + np.array([0, 0, .14])*blow(t)), hum((0, 0, -2), (1, 0, 0), .02, 1), at(move(.02, -.02, .12), turn('Z', .09), grow(1.08)): fist(); drool((-.10, -.86, .82), .55, .024, .08); drool((.55, -.48, .66), .4, .016, .05); string((-.42, .60, .5), (-.02, .66, .5), .08, .016)
for x, y, z, s in ((-.98, .72, -.35, .17), (.98, -.66, -.30, .16), (1.05, .60, -.4, .11), (-1.05, -.50, -.4, .10), (.72, -.92, -.35, .09)): eye((x, y, z), s, (-x*.2, -y*.2, 1), BROW, .95, GLARE if s > .15 else EYE)
with still(): box((1.86, .05, -.12), (.10, .42, .10), WRECK, .03)
sitting(breath=.004, strength=1.15)

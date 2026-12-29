# Skitter, a child running in one shoe: all the quick legs, and the shoe they would like to give back.
from growths import *
den(-3.0, seed=2, embers=5)
hide = carve(lambda p: smax(ell(p, (0, 0, -1.15), (2.15, 2.65, .72)), -ell(p, (0, .05, -.55), (.80, 1.55, .85)), .30) + .05*lumps(p, 2.4, 1) + .014*lumps(p, 8), (-2.4, -2.9, -2.1), (2.4, 2.9, .1), .042, SORE, 'body')
ball((0, .05, -1.25), 1.0, GULLET, (.8, 1.5, .3), 40, 'body'); glow((0, .1, -.75), 34, size=.35, beat=.3, times=3)
for i in range(26):
    j = i % 2; a = TAU*(i + .5)/26; d = np.array([math.sin(a), math.cos(a), 0]); q = np.array([d[1], -d[0], 0]); ph = (i*5 % 26)/26; reach = 1/math.hypot(d[0]/.98, d[1]/.66)
    def run(h, k, f, t, d=d, q=q, ph=ph): s = TAU*(8*t + ph); up, on = max(0, math.sin(s)) - max(0, math.sin(TAU*ph)), math.cos(s) - math.cos(TAU*ph); return h, k + d*.05*up + q*.05*on + [0, 0, .08*up], f + d*.16*up + q*.09*on + [0, 0, .10*up]  # they never stop running
    leg(d*(1.95 + .45*j) + [0, 0, -.55], d*(1.42 + .42*j) + q*.12 + [0, 0, .62 + .30*j], d*(reach + .02 + .12*j) + [0, 0, .50 + .12*j], .088, .10, run)
walk(hairs=12, thorns=4)
with hum((0, 1.6, .5), (0, 0, 1), .035, 2), hum((0, 0, .55), (0, 1, 0), .10, 1, .2), moving(lambda p, q, t: p + np.array([0, .022*(abs(math.sin(TAU*4*t))), 0])), at(move(.02, -.02, .62), turn('Z', .20), turn('Y', .32), turn('X', .30), grow(1.12)): shoe(HIDEBOUND)
for x, y, r in ((-1.25, 1.92, .16), (-.98, 2.18, .10), (-1.50, 1.62, .10), (1.38, -1.80, .18), (1.10, -2.12, .11), (1.62, -1.46, .10), (1.30, 1.90, .11), (-1.40, -1.80, .12)): p, n = front(hide, x, y); eye(p, r, n + [0, 0, 1], BROW, .95, GLARE if r > .15 else EYE)
bristles(hide, 320, .20, .007, lambda p, n: n[:, 2] > 0); beads(*pick(hide, 50, lambda p, n: n[:, 2] > .3), dice.uniform(.015, .05, 50)); drool((-.25, 1.30, .02), .55, .020, .06); drool((.62, -.62, .78), .7, .018, .055); sitting(breath=.010)

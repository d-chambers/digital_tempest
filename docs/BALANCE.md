# Balance

The latest results of the bots, measured on 28 December 2026. `docs/FACTIONS.md` says what is aimed for. No person has played enough to say whether it feels the same.

## Single battles

Random squads of equal cost on random ground, with each side going first equally often: `node tools/arena.js 1200`.

| Pairing | First side wins | Battles |
| --- | --- | --- |
| Caldian v Imperion | 49% | 400 |
| Caldian v Hiveswarm | 50% | 700 |
| Hiveswarm v Imperion | 57% | 300 |

Each figure is good to about 5 points either way, the last to about 6. The last pairing is just outside the 45% to 55% aimed for; an earlier 200 battles gave 55%.

- Whoever goes first wins 51%.
- Battles last about 12 rounds. 19% are won by holding the seam, and 26% of shots are reactions.
- All 24 machines are within 3 points of what they cost, each measured to about 3.

## What each rule is worth

How often a faction beats the other two with one of its rules switched off, 240 battles each, good to about 6 points. These were measured before the last adjustments, so only the differences matter.

| Faction | As it was | Without |
| --- | --- | --- |
| Caldian | 55% | redline 54%, fire lane 55% |
| Hiveswarm | 40% | hide 9%, brood 35%, mending 36%, lying dormant 38%, lunge 43% |
| Imperion | 59% | discharge 39%, concert 46%, link 49%, relay 54%, fold 56%, feedback 61% |

Redline and the fire lane made no difference, so both now hit harder. They have not been measured by themselves since.

The Eye's discharge acts only on the swarm's bites, which makes it the way to adjust that one pairing: at 34 the swarm won 62%, at 46 it won 37%, and it is now 40.

## Energy habits

The judging bot against the two fixed habits, same faction on both sides, 120 battles each, good to about 9 points.

| Faction | Beats the spender | Beats the keeper |
| --- | --- | --- |
| Caldian | 43% | 59% |
| Hiveswarm | 52% | 50% |
| Imperion | 50% | 73% |

**This misses its aim.** Using all power every turn does as well as thinking about it. Either holding power back is worth too little, or the bot judges it badly. This is the next thing to work on.

## Campaigns

Whole campaigns played by bots that take badly hurt machines home: `node test/campaign/run.js 5 101`.

| Faction | Enemy strength | Won | Lost | Unfinished after 80 missions | Missions lost, on average |
| --- | --- | --- | --- | --- | --- |
| Caldian | 1.02 | 10 | 0 | 0 | 3 |
| Hiveswarm | 1.00 | 10 | 0 | 0 | 3 |
| Imperion | 0.93 | 13 | 2 | 0 | 6 |

Results swing widely. Most campaigns lose a mission or two, and a few fall into a spiral of losses and debt and lose twenty. A change of 5% in enemy strength moves the average a great deal. The first swarm mission, the hardest of the first act, is lost about half the time.

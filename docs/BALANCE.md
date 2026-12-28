# Balance

The latest results of the bots, measured on 28 December 2026. `docs/FACTIONS.md` says what is aimed for. Twelve playtests by language models are summed up at the end; no person has played enough to say whether it feels the same.

## Single battles

Random squads of equal cost on random ground, with each side going first equally often: `node tools/arena.js 1440`, two runs.

| Pairing | First side wins | Battles |
| --- | --- | --- |
| Caldian v Imperion | 53% | 960 |
| Caldian v Hiveswarm | 48% | 960 |
| Hiveswarm v Imperion | 52% | 960 |

Each figure is good to about 3 points either way. All are inside the 45% to 55% aimed for.

- Whoever goes first wins 49%.
- Battles last about 12 rounds. 8% are won by holding the seam, since both sides now fight for it, and 25% of shots are reactions.
- Most machines are within 3 points of what they cost, each measured to about 3. The Foreman is worth 6 more than its price, the Lampman and the Hum 5 less.

## What each rule is worth

How often a faction beats the other two with one of its rules switched off, 240 battles each, good to about 6 points. These were measured before the last adjustments, so only the differences matter.

| Faction | As it was | Without |
| --- | --- | --- |
| Caldian | 55% | redline 54%, fire lane 55% |
| Hiveswarm | 40% | hide 9%, brood 35%, mending 36%, lying dormant 38%, lunge 43% |
| Imperion | 59% | discharge 39%, concert 46%, link 49%, relay 54%, fold 56%, feedback 61% |

Redline and the fire lane made no difference, so both now hit 35% harder. Raising the lane from 10% to 35% gave the Caldians 2 to 3 points.

The Eye's discharge acts only on bites, which makes it the way to adjust the swarm against Imperion. Beasts used to stand idle beside an open Eye for fear of it. Now that they bite, 40 gave the swarm 65%, 60 gave it 58%, and it is 80.

## Energy habits

The judging bot against the two fixed habits, same faction on both sides, 120 battles each, good to about 9 points.

| Faction | Beats the spender | Beats the keeper |
| --- | --- | --- |
| Caldian | 43% | 59% |
| Hiveswarm | 52% | 50% |
| Imperion | 50% | 73% |

**This misses its aim.** Using all power every turn does as well as thinking about it. Either holding power back is worth too little, or the bot judges it badly. This is the next thing to work on.

## Campaigns

Whole campaigns on normal, played by bots that take badly hurt machines home: `FACTION=caldian node test/campaign/run.js 5 601`.

| Faction | Enemy strength | Won | Unfinished after 80 missions | Missions lost in each |
| --- | --- | --- | --- | --- |
| Caldian | 1.02 | 4 | 1 | 0, 1, 4, 8, 33 |
| Hiveswarm | 1.00 | 5 | 0 | 1, 8, 9, 9, 13 |
| Imperion | 0.93 | 5 | 0 | 0, 2, 3, 8, 10 |

Results swing widely. Most campaigns lose a few missions, and now and then one falls into a spiral of losses and debt. A change of 5% in enemy strength moves the average a great deal. The story missions at the seam are the hardest, and bots lose about a third of them.

Testers who read the screen and think do much better than the bots: they won nearly every campaign mission on normal and had money to spare. The squad's points limited them, not its price.

## What twelve playtests said

Every faction won and lost battles. What they agreed on, and what is still open:

- **Eating wrecks** changes where beasts walk. At the base it is only bookkeeping.
- **Swap** is the best liked of Imperion's moves: it takes a machine without an Eye out of the line for 30 power.
- **Calling in the debt** was strong but fair in the one battle where it was used.
- **Storms** seldom hit anybody, since the bots walk out of them. They do not cost the enemy enough. Open.
- **Redline** is nearly always right, because the battery hides its price. Open.
- **Killing everybody** is often quicker than the goal of a mission. Open.

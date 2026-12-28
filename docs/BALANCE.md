# Balance

The latest results of the bots, measured on 28 December 2026. `docs/FACTIONS.md` says what is aimed for. Twelve playtests by language models are summed up at the end; no person has played enough to say whether it feels the same.

## Single battles

Random squads of equal cost on random ground, with each side going first equally often. Two runs of 900 battles between different factions; `node tools/arena.js 1500` measures the same and adds battles within a faction.

| Pairing | First side wins | Battles |
| --- | --- | --- |
| Caldian v Imperion | 53% | 600 |
| Caldian v Hiveswarm | 49% | 600 |
| Hiveswarm v Imperion | 50% | 600 |

Each figure is good to about 2 points either way. All are inside the 45% to 55% aimed for.

- Whoever goes first wins 48%.
- Battles last between 11 and 12 rounds. 7% are won by holding the seam, and 20% of shots are reactions.
- Most machines are within 5 points of what they cost, each measured to about 3. The Dirge, the Anvilhead and the Arcus are worth 7 to 9 more than their price, the Pileus 7 less and the Breaker 11 less. The Breaker misses the aim of 10. Open.

## What each rule is worth

How often a faction beats the other two with one of its rules switched off, 240 battles each, good to about 6 points. These were measured before storms, Redline and several numbers changed, so only the differences matter.

| Faction | As it was | Without |
| --- | --- | --- |
| Caldian | 55% | redline 54%, fire lane 55% |
| Hiveswarm | 40% | hide 9%, brood 35%, mending 36%, lying dormant 38%, lunge 43% |
| Imperion | 59% | discharge 39%, concert 46%, link 49%, relay 54%, fold 56%, feedback 61% |

Three rules have changed since:

- **Redline** made no difference, and testers called it nearly always right. It now hits 50% harder but gives up all reactions until the next turn. In battles between Caldian squads, weighing it against the reactions it costs beats always using it 56% to 44% and beats never using it 65% to 35%, 240 battles each.
- **The fire lane** made no difference either. It now hits 45% harder.
- **Storms** were worse than nothing: squads that carry them won 46% when they called them and 54% when they did not, because the enemy just walked away. Now that every hex under a storm costs three times the power to leave, it is 56% against 49%, 120 battles each. A storm costs 85 power, hits somebody one time in three and otherwise costs the enemy about 60 power to escape. The Anvilhead and the Arcus gave up a tenth of their hull and Eye for it.

The Eye's discharge acts only on bites, which makes it the way to adjust the swarm against Imperion. Beasts used to stand idle beside an open Eye for fear of it. Now that they bite, 40 gave the swarm 65%, 60 gave it 58% and 80 gave it 43% to 48%. It is 70.

## Energy habits

The judging bot against the two fixed habits, same faction on both sides, 80 battles each, good to about 11 points.

| Faction | Beats the spender | Beats the keeper |
| --- | --- | --- |
| Caldian | 58% | 70% |
| Hiveswarm | 58% | 46% |
| Imperion | 65% | 78% |

Using all power every turn used to do as well as thinking about it. It no longer does. For the Hiveswarm, always holding power back still does about as well.

## Missions

The same missions played by a bot that fights and by one that goes for the goal, 24 each, with an average squad against an enemy of 75% of its strength.

| Mission | Won by the goal: fights | Won by the goal: goes for it | Rounds: fights | Rounds: goes for it |
| --- | --- | --- | --- | --- |
| Seam | 30% | 35% | 9.3 | 9.0 |
| Mine | 0% | 46% | 10.4 | 8.7 |
| Recon | 27% | 100% | 9.5 | 4.3 |
| Survive | 25% | 50% | 9.7 | 10.5 |

Before there were reinforcements, almost no seam or mining mission ended by its goal. In whole campaigns, bots that mostly fight now win two fifths of their seam missions by holding it.

## Campaigns

Whole campaigns on normal, played by bots that take badly hurt machines home: `FACTION=caldian node test/campaign/run.js 5 801`.

| Faction | Enemy strength | Won | Missions lost in each |
| --- | --- | --- | --- |
| Caldian | 1.05 | 5 of 5 | 0, 0, 2, 3, 15 |
| Hiveswarm | 1.00 | 5 of 5 | 0, 1, 1, 1, 3 |
| Imperion | 0.95 | 5 of 5 | 0, 2, 4, 7, 8 |

Results swing widely. Now and then a campaign falls into a spiral of losses and debt, and one like that weighs more than all the others. A change of 5% in enemy strength moves the average a great deal.

**Money.** A side strong enough to win nearly everything used to pile up 5,000 to 13,000 by the end. Now that half of what lies idle above a limit is lost, it carries 2,000 to 4,000. One that struggles sits between 0 and 1,500 as before.

## What twelve playtests said

They were played before the changes above, so nobody but the bots has tried those yet. What the testers agreed on, and what became of it:

- **Eating wrecks** changes where beasts walk. At the base it is only bookkeeping.
- **Swap** is the best liked of Imperion's moves: it takes a machine without an Eye out of the line for 30 power.
- **Calling in the debt** was strong but fair in the one battle where it was used. It now costs reactions too, like Redline.
- **Storms** seldom hurt anybody. They now cost the enemy something either way.
- **Redline** was nearly always right. It now has a price that shows at once.
- **Killing everybody** was often quicker than the goal. Reinforcements now make the goal the way to avoid a second fight.
- **Money** was loose for whoever played well. Idle money now melts.

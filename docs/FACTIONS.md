# Factions

Three sides share one map, one turn structure and one set of combat rules (`docs/COMBAT.md`), but treat **energy**, **protection** and **pilots** differently. They fill the familiar roles of scrappy industry, living swarm and elegant high technology; names, designs, story and rules are our own. All three can be played through the same campaign, each with its own briefings and ending. Each has eight machines (`docs/ROSTER.md`).

The common question is always "what do I do with the power I did not spend?"

| | Caldian | The Hiveswarm | Imperion |
|---|---|---|---|
| Is | A mining company | A living thing that sleeps as ore | A machine mind that ran the company's weather and logistics |
| In one sentence | Save power for a bigger shot, or borrow a shot from next turn | Power you do not spend heals you, and hitting you the same way twice works less | Stay close and your machines share one battery; alone, each is weak |
| Numbers | Medium | Many, cheap | Few, expensive |
| Protection | Six-sided shield, then plate | No shield. Living hide that adapts | The Eye: one shield with no weak side, over a fragile body |
| Strong at | Holding ground; long-range fire; answering whoever comes close | Closing fast; long fights; losing beasts without losing the battle | Striking first from anywhere; focusing a whole squad's power on one shot |
| Weak at | Turning to face two threats; walking far | Range; burst damage from two kinds of weapon in one turn | Being swarmed; losing the machine that holds the link together |
| Beaten by | Going round it | Opening with your weakest kind, then using the rest | Pulling one machine away from the rest |

## How the stories collide

The ore is the Hiveswarm asleep. Caldian burns it in every reactor and grows its pilots in it, which is why they die young: it is waking in them. Imperion forecast this, stopped the shipments to keep everyone safe, and was declared hostile for missing its schedule. The Hiveswarm wants its body back. Imperion would prevent the disaster by killing everyone who might cause it. Every hex you mine pays you and wakes the enemy.

## The Caldian Concern

Ugly, rented and insured. Everything has a serial number, including the crew. Machines are named for work. The ledger has become scripture: debt is sin, interest is prayed over, and every hull carries tally marks and votive lamps.

- **Battery.** Unused reactor power is stored for firing, never for movement.
- **Redline.** Once, a frame may fire a spent weapon one more time for free, and that shot hits 50% harder. In return it cannot react or cover a lane until its next turn, and its reactor then gives half as much. It cannot redline again until that is repaid. So a frame either presses the attack or guards the ground.
- **Fire lane.** A frame may pay to cover one direction until its next turn. Reactions that way hit 45% harder and ignore the crouch and reaction penalties, and there may be two against each enemy instead of one of each kind. It makes no others.
- **Call in the debt.** Once per battle a Foreman lets every frame within three hexes reload each weapon it has emptied, with all its shots. They cost no power and hit 50% harder. A frame that fires any of them pays as for a redline, once, however many it fires: no reactions, then half its reactor. A frame that had already redlined owes for both.
- **Pilots: proxies.** Grown, short-lived, numbered. Each has a job title and one petty clause it cares about ("owed eleven minutes' leave"), and its replacement inherits the claim.

*Look:* boxes on two legs. Top-heavy blocks, mismatched arms, chipped orange and bone paint, small warm lamps. Stomps, settles, recoils.

## The Hiveswarm

Not animals and not an army: one appetite with many mouths. Beasts are named for noises. Nothing is wasted: older ones carry the wrecks of machines they have grown around.

- **Mend or brood.** No battery. Unspent power mends flesh at the start of the next turn, though half of every wound is permanent. Near a Knell a beast can feed her instead, and enough power births a Rasp.
- **Hide.** The first hit each turn decides what the hide hardens against: 40% less damage from that kind until a turn that opens with another. Open with your weakest kind.
- **Lie dormant.** Instead of crouching, a beast becomes an ore outcrop. It is seen only from two hexes away, mends twice as fast, and a strike does half as much damage again if it has slept since the turn before. It must sleep again before the next one.
- **Eat.** A destroyed machine leaves a wreck where it fell. A beast that ends its turn on one eats it and mends a point of body for each point the machine cost, the only thing that closes a permanent wound. When the swarm wins, every beast also eats the enemy wrecks beside it. In a campaign the swarm earns no bounty for a kill; it lives on what it eats.
- **Lunge.** When a beast is killed, others close by rush the killer and bite for free if they reach it. Dormant beasts stay hidden, and one that is already beside another enemy stays there.
- **Pilots: rhythms.** Not individuals. A rhythm is an instinct the player can hear, carried by whichever beast it is given to. Each was learned from something that hurt the body long ago.

*Look:* a low, wide crawl. Overlapping rust-black mineral plates over pale flesh, many short legs, one vertical mouth, no head or eyes.

## Imperion

It was built to keep everyone safe and on schedule. It still is. Machines are named for clouds. They are built like reliquaries, white and sealed, each around the voice of somebody who could not be saved in time.

- **The Eye.** One shield for the whole machine. It regenerates fast, softens penetrating hits, and shocks any jaws that bite it. When it breaks, linked machines lose some of theirs.
- **Link.** Machines within four hexes share batteries.
- **Concert.** Each linked machine that has already hit a target this turn makes the next one's hits 15% harder, up to 45%.
- **Relay.** Once a turn a machine may fire through a linked one, for a quarter more power.
- **Swap.** Once a turn a Cirrus trades places with a machine it is linked to, for 30 battery power. Both can still act.
- **Fold.** Vanish and reappear up to five hexes away on ground your side can see, for battery power. Not after firing or forecasting, and no reactions or regeneration until next turn.
- **Forecast.** Mark a hex. At your next turn everything within one hex is struck, friend or foe. Both sides see the mark, but until it strikes, every hex left on foot under it costs three times the power. So the enemy pays either way: with its hull, or with power it wanted for something else. Folding out costs nothing extra.
- **Pilots: echoes.** Every machine runs a copy of one mind and speaks only in forecasts. When one dies, the others keep part of what it knew.

*Look:* a tall thing that never touches the ground. A slim mast under a flat canopy with trailing vanes, white ceramic and black glass, one cold strip of light.

## Balance targets

Same cost on both sides, many seeds, random squads on random ground, both going first. `node tools/arena.js 1500` measures all of it.

- Every faction pairing between 45% and 55%.
- Whoever goes first wins between 45% and 55%.
- Moving a quarter of the budget into any one machine changes the result by less than 10 points.
- Within each energy habit test, the judging bot beats both fixed habits.
- Switching off any one rule should change how battles go, or the rule goes.

`docs/BALANCE.md` records the latest results.

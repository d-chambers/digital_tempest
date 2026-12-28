# Factions

Three sides share one map, one turn structure and one set of combat rules (`docs/COMBAT.md`), but treat **energy**, **protection** and **pilots** differently. They fill the familiar roles of scrappy industry, living swarm and elegant high technology; names, designs, story and rules are our own. The campaign starts with Caldian. All three are playable in single battles.

The common question is always "what do I do with the power I did not spend?"

| | Caldian | The Hiveswarm | Imperion |
|---|---|---|---|
| Is | A mining company | A living thing that sleeps as ore | A machine mind that ran the company's weather and logistics |
| In one sentence | Save power for a bigger shot, or borrow a shot from next turn | Power you do not spend heals you, and hitting you the same way twice works less | Stay close and your machines share one battery; alone, each is weak |
| Numbers | Medium | Many, cheap | Few, expensive |
| Protection | Six-sided shield, then plate | No shield. Living hide that adapts | The Eye: one shield with no weak side, over a fragile body |
| Beaten by | Going round it | Mixed weapons, opening with the wrong one | Pulling one machine away from the rest |

## How the stories collide

The ore is the Hiveswarm asleep. Caldian burns it in every reactor and grows its pilots in it, which is why they die young: it is waking in them. Imperion forecast this, stopped the shipments to keep everyone safe, and was declared hostile for missing its schedule. The Hiveswarm wants its body back. Imperion would prevent the disaster by killing everyone who might cause it. Every hex you mine pays you and wakes the enemy.

## The Caldian Concern

Ugly, rented and insured. Everything has a serial number, including the crew. Machines are named for work: **Courier**, **Drover**, **Overburden**.

- **Battery.** Unused reactor power is stored for firing, never for movement.
- **Redline.** Once, a frame may fire a spent weapon one more time for free. Next turn its reactor gives half as much, and it cannot redline again until that is repaid.
- **Fire lane.** A crouched frame may pay to cover one direction. Reactions that way ignore the crouch and reaction penalties, and there may be two against each enemy instead of one of each kind. It makes no others.
- **Pilots: proxies.** Grown, short-lived, numbered. Each has a job title and one petty clause it cares about ("owed eleven minutes' leave"), and its replacement inherits the claim.

*Look:* boxes on two legs. Top-heavy blocks, mismatched arms, chipped orange and bone paint, small warm lamps. Stomps, settles, recoils.

## The Hiveswarm

Not animals and not an army: one appetite with many mouths. Beasts are named for noises: **Rasp**, **Retch**, **Knell**.

- **Mend or brood.** No battery. Unspent power mends flesh at the start of the next turn, though half of every wound is permanent. Near a Knell a beast can feed her instead, and enough power births a Rasp.
- **Hide.** The first hit each turn decides what the hide hardens against: 40% less damage from that kind until a turn that opens with another. Open with your weakest kind.
- **Lie dormant.** Instead of crouching, a beast becomes an ore outcrop. It is seen only from two hexes away and strikes from hiding without penalty.
- **Lunge.** When a beast is killed, others close by rush the killer.
- **Pilots: rhythms.** Not individuals. A rhythm is an instinct the player can hear, shared by every beast that carries it. It learns a beat from whatever killed its carriers and plays it back.

*Look:* a low, wide crawl. Overlapping rust-black mineral plates over pale flesh, many short legs, one vertical mouth, no head or eyes.

## Imperion

It was built to keep everyone safe and on schedule. It still is. Machines are named for clouds: **Cirrus**, **Virga**, **Anvilhead**.

- **The Eye.** One shield for the whole machine. It regenerates fast, softens penetrating hits, and shocks any jaws that bite it. When it breaks, linked machines lose some of theirs.
- **Link.** Machines within four hexes share batteries.
- **Relay.** Once a turn a machine may fire through a linked one, for half as much power again.
- **Fold.** Vanish and reappear up to five hexes away on ground your side can see, for battery power. Not after firing or forecasting, and no reactions or regeneration until next turn.
- **Forecast.** Mark a hex. At your next turn everything within one hex is struck, friend or foe. Both sides see the mark.
- **Pilots: echoes.** Every machine runs a copy of one mind and speaks only in forecasts. When one dies, its echo and its last wrong prediction pass to the nearest linked machine.

*Look:* a tall thing that never touches the ground. A slim mast under a flat canopy with trailing vanes, white ceramic and black glass, one cold strip of light.

## Balance targets

Same cost on both sides, many seeds, both edges, both going first.

- Every faction pairing between 45% and 55%, averaged over its squads.
- Mirror matches: whoever goes first wins between 45% and 55%.
- Within each faction, at least two different squads worth bringing.
- Switching off any one rule should change how battles go, or the rule goes.

## What playtests say so far

Bots only, small samples (8 to 24 battles for each pair of squads), so treat these as rough.

- The Hiveswarm beats Caldian 46% of the time, Imperion beats Caldian 58%, and Imperion beats the Hiveswarm 57%. The last two miss the target.
- Single squads are less even: `imperion_chain` wins 76%, `hive_spores` 28%.
- Whoever goes first wins about 40% overall and about a third of mirror matches. The target is missed.
- For the Hiveswarm, always saving power (to mend and breed) beats every other habit. For Caldian, always spending does. Neither is a real choice yet.
- From an earlier version of the numbers, with each rule switched off in turn: hide and the Eye's shock decide matches; link, relay, lunge and brood matter somewhat; **fire lane, lying dormant, fold and mending barely change results**. Either the bots use them badly or the rules are too weak. This needs repeating.
- Pilots are not in the simulation yet.

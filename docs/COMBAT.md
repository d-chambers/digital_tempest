# Combat rules

The rules every faction shares, as built. `docs/FACTIONS.md` has what each faction changes. The numbers live in `src/data/` and win over any quoted here. Everything here is our design; `docs/REFERENCE.md` says what the original did.

## Battle

- The map is a hex grid. Each hex has a height from 0 to 9 and a terrain.
- Sides alternate turns. During your turn your frames act in any order and can split their actions.
- **The seam.** The ore seam in the middle gives a reason to advance. From round 4, a side that has an upright unit within two hexes of its centre at the start of its turn, while the enemy has none, scores a point. Eight points win.
- A side also wins when the other has no frames left. If neither has won after 30 rounds, the side with more surviving value wins; within 5% it is a draw.

## Energy

Each frame has a **reactor**, which gives power, and a **battery**, which stores it.

At the start of a frame's own turn, in this order:

1. Unused reactor power goes into the battery, up to its capacity.
2. The reactor refills completely.
3. The shield's upkeep is paid from the reactor and the shield regenerates.
4. Shots are restored, both the frame's own and those for reactions.

Then:

- Moving and turning use reactor power only.
- Firing uses reactor power first, then the battery.
- Whatever is left at the end of the turn pays for reactions during the enemy's turn. Reactions draw on the same stores, so a reaction also reduces what reaches the battery.

So power has three uses: act now, answer the enemy, or store a bigger attack for next turn. Movement can never be stored.

## Movement

- A frame moves forward into the hex it faces, or backward at one and a half times the cost. It turns by one hex side at a time.
- The cost to enter a hex is the frame's move cost times the terrain's factor, plus the climb cost for each level up. Going down is free. A step of more than two levels is impossible.
- Frames cannot share or pass through hexes. Walking into something unseen reveals it, costs the power for the step and leaves the frame where it was.
- A crouched frame cannot move or turn. Crouching costs a little reactor power, and so does standing up again.

## Seeing

- A side sees an enemy if any of its frames has it within sensor range and in line of sight. Everyone on the side shares this.
- Line of sight runs from the top of one frame to the top of the other, over the hexes between them. A hex blocks it when its ground, plus any cover on it, rises above the line. Standing frames are 2 levels high, crouched ones 1.
- **Cover.** If the line reaches the target's top but not its middle, the target is partly covered. So is a target standing in rubble or other cover.

## Firing

- Each weapon has a number of shots per turn, ordered one at a time. It has as many again for reactions before its next turn, so what limits reactions is the power kept back, not the shots already fired.
- A direct weapon needs line of sight from the firing frame. An indirect one only needs the target to be seen by the side.
- Weapons fire into the front three hex sides of the frame. Turrets that turn further come later.
- Hit chance is the weapon's accuracy, less a penalty for each hex beyond half its range, then changed by:
  - +2 for each level the shooter is higher, up to +10
  - −20 for a partly covered target, except from an indirect weapon
  - −15 for a crouched target
  - −20 for a crouched shooter
  - −10 when it is a reaction
  - the total is kept between 5 and 95

## Damage

Each weapon has three numbers: against shields, against armor, and penetrating.

1. **Penetrating** damage skips the shield and goes to the armor.
2. The shot strikes the shield side it comes from. The shield loses the shield damage.
3. If the shield side falls to zero, the part of the shot that was not needed to break it carries on: the same fraction of the armor damage goes through. If the side holds, no ordinary armor damage gets through.
4. Armor removes a fixed amount from each shot's armor damage, front more than rear, but always lets a quarter through. What is left comes off the frame's structure. At zero the frame is destroyed.

A weapon with no shield damage still wears a shield by a quarter of its armor damage. That keeps kinetic weapons poor against shields, not useless.

An indirect area shot that misses still does half damage to the target if it lands beside it, on a random side.

## Shields

- The shield has one total and six sides. On its own turn a frame can spread the total as it likes, for free. No side can hold more than a third of the shield's maximum.
- Regeneration adds to the total in proportion to the current spread. Strength that would exceed a side's limit goes to the others.
- Strength lost from one side is gone from the total. Shifting strength moves what is left.
- During the enemy's turn the spread is fixed. Coming round a frame's weak side is therefore worth the walk.

## Reactions

- **Opportunity fire.** When an enemy enters a hex or turns in view, each frame that can fire at it may take one shot, at most once per enemy frame each turn. 
- **Return fire.** When a frame is shot at and survives, it may answer that attacker with one shot, at most once per enemy frame each turn.
- Each weapon can be set to join reactions or not. Both kinds need a chosen hit chance, 50% by default. The frame uses the allowed weapon with the best expected damage that it can pay for.
- A reaction never causes another reaction.
- Nobody reacts in round 1. Without this, going first loses: whoever steps forward is shot for it.

## Leaving

A machine can retreat from the two columns on its own edge of the map. It is gone for the rest of the battle, but safe. A side with nobody left on the field has lost.

## What the simulator must show

Bots play the same squads with different energy habits:

- **spender** uses everything it can every turn
- **keeper** always holds back power for reactions
- **judge** decides by the situation

The judge should beat both of the others, and neither fixed habit should win everywhere. `docs/BALANCE.md` has the latest results.

Run `node tools/balance.js 16 habits` to check.

## Machines, devices and pilots

- A machine has weapon mounts, each with a largest weapon size, and slots for devices. Devices change its numbers. Each machine has one signature device or weapon that nothing else can carry.
- A pilot has three skills from 0 to 100, where 50 changes nothing. **Gunnery** adds to hit chance. **Handling** makes walking cheaper and the machine harder to hit. **Nerve** adds to reactions and steadies the aim of a machine below half its hull.
- Traits add to these, some only while a condition holds, such as being alone or badly hurt.
- Damage carried over from an earlier battle counts as old wounds: only half of it can be mended in the field.

## Missions

Side 0 has the task. Time running out counts as failure for ore, scouting and raids, and as success for holding out.

- **Seam:** hold the middle, as above, but four points win on a small map and five on a larger one.
- **Destroy:** leave nothing standing.
- **Survive:** last a number of rounds.
- **Mine:** end your turns upright on ore hexes. An extractor gathers two and a half times as fast as bare hands. Each hex holds only so much, all of them together 1.8 times what is asked, so the miners have to move on. No turn brings up more than a fifth of what is asked, however many dig. The enemy hears digging and comes to it.
- **Recon:** set foot on every marked site.
- **Base:** destroy every building. Winning needs nothing else. Buildings are on everybody's map from the start.

**Reinforcements.** In seam, survive, mine and recon missions part of the enemy comes later. It walks on from its own edge at the start of the enemy's turn in a round the player knows from the start, between the 5th and the 8th. Killing everybody else before that does not win. This makes the goal the quicker way: whoever reaches it in time never has to fight the rest, and whoever stays to fight earns more bounties and wrecks. Destroy and base missions have none.

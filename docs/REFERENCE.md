# How the original works

What we know about MissionForce: CyberStorm's rules, in our own words, for whoever writes `docs/COMBAT.md`. It records facts about the original, not our design. Numbers are here to show proportions; ours come from simulation. Claims resting only on **P** are less certain.

Sources: the in-game help preserved by the [CyberStorm Museum](https://github.com/TeamCorgo/The-CyberStorm-Museum) (**H**), the [Herc/Weapon Guide](https://gamefaqs.gamespot.com/pc/197957-missionforce-cyberstorm/faqs/52075) (**W**), the [general FAQ](https://gamefaqs.gamespot.com/pc/197957-missionforce-cyberstorm/faqs/36624) (**F**) and [another player guide](http://www.mogelpower.de/cheats/loesung.php?id=38500) (**P**).

## Energy

- Two stores. The **reactor** gives power each turn for movement, sensors, shields, devices and weapons. The **battery** powers weapons and devices once the reactor is spent, and never movement (H, P). It recharges from unused reactor power (P).
- Reactor power per turn runs from about 100 on the lightest machine to 600 on the heaviest; batteries from about 110 to 580 (H).
- Shields and sensors take a small fixed amount of reactor power at the start of each turn, at most about 20 and 14 (H).
- Energy, plasma, electron-flux and most advanced weapons cost energy per shot, typically 15 to 60. Missiles and most cannons are listed as free but carry limited ammunition (W).
- Players are advised to keep reactor power back for return fire (H).

## Shields and damage

- A shield has one total, from 300 to 3900, spread over six sides. The player redistributes it freely by dragging a marker, or evens it out (H, P).
- Working shields regenerate about 5% of their maximum each turn (H). One guide says heavy firing can leave too little energy for it (F). Amplifiers raise the rate (H).
- Each weapon has separate damage against shields and armor, plus penetrating damage that ignores shields (W, F). Even a little remaining shield stops most physical damage (F).
- Typical proportions (W): a heavy laser does 120 to shields and 46 to armor; a heavy autocannon 0 and 90, with 12 penetrating; most electron-flux weapons penetrate fully but reach only two hexes, apart from a mortar with 12.
- Armor materials resist different weapon types, and assault armor protects the front at the expense of the rear (H).
- Every component (weapons, legs, reactor, sensors, pilot support) can be damaged. Its chance of being hit depends on the side attacked, and the player can inspect it (H).
- Repair devices fix internal systems during battle, not armor (P).

## Turns and combat

- Move any unit in any order, then end the turn. "Defend" takes a unit out of the rotation until the next turn (H).
- Weapons fire one to six times per turn, each shot ordered separately (W).
- Units under fire shoot back automatically, and each weapon can be switched in or out of return fire (H). The patched game adds opportunity fire against moving units, and players hold weapons back for it. Enemies turn their shields toward incoming fire (F).
- Ranges run from 1 to 30 hexes: most electron flux 2, plasma 9 to 12, lasers 10 to 20, most missiles 20 to 30 (W). Plasma and needlers weaken with distance (P, W).
- Mortars and most missiles fire indirectly (W). Area weapons can reach an open side that faces away from the attacker if aimed at the ground beside it (W).
- Accuracy depends on range, pilot skill, targeting computer and, for some missiles, the weapon itself (H, W).
- Ground height runs from 0 to 9 (from the project owner's memory of the game).
- Targets can be partly covered. Only very tall hills block fire completely, and large machines can screen small ones (H).
- Crouching makes a unit harder to hit, especially on high ground, but greatly weakens its return fire (H). One guide says it also stops movement and weakens all its fire (P).
- Standard sensors see 4 to 10 hexes and poorly past obstacles. Scout sensors, on two light chassis only, see 8 to 15 and well (H).
- Weight slows a machine. Better drives and anti-gravity units help (H). Planets differ in gravity, which can pin heavy machines (F), and in conditions that stop some weapon types working (H).
- Command centers improve enemy accuracy and factories produce new enemies during a battle (F). Some area weapons do extra damage to buildings (W).

## Machines

- Eight chassis, from light scouts to a very slow super-heavy, with armor ratings from 6 to 73 (H).
- Mounts have a size and one or more accepted weapon types. Each chassis also has up to four optional device slots (P, W).
- Jammers each cut the enemy's base hit chance by 5% to 25% of its value, and stack (H).
- Other devices restock ammunition, extend sensors, mine ore (using reactor power) or destroy the machine in a blast that grows with its size (H).

## Pilots

- Eight skills: piloting, energy, missile, cannon, plasma, electron flux, advanced and command. Piloting lowers movement cost and makes the unit harder to hit (H).
- Three conditions: health, genetic stability and toxins. Being hit lowers stability, and from half of it downward skills fall. At zero skill the pilot refuses to act; at zero stability, or past the toxin limit, health drains every turn (H).
- One stimulant raises every skill except command by up to 6%, fading by 2% each turn, at the cost of stability and toxins. A second restores stability but adds toxins (H).
- Training closes at most half the gap to a pilot's maximum, at rising prices (H).
- Command pilots restore the stability of others (H).

## Campaign

- Three systems and 13 ranks, growing from 3 machines in training to 28. Each system ends with destroying a base (H).
- Missions take one to three months, which age pilots (F, P). Finished missions are replaced, so the list never empties, and enemies grow with your success (H).
- Killing every enemy on a mining map lets the company mine the rest, for a large cut (F).
- Used equipment sells for full price (H). Weapon prices fall as rank rises (W).
- Units can retreat to the carrier but cannot return to that battle (H).

## Balance lessons from players

- Late plasma, electron-flux and cannon weapons are mostly outclassed by long-range lasers and missiles (W).
- Early combat chassis are soon outclassed, though scouts stay useful, and late squads lean on the two heaviest (F, W).
- The support chassis struggles against shields unless it carries energy mortars (F, W).
- Mining becomes tedious (F).

## Still unknown

The hit formula, movement and turning costs, terrain effects, exact line-of-sight rules, how armor rating reduces damage, how a shield's total maps to one side, and how enemies decide what to do.

# Campaign

The layer around the battles: choose a side, keep a small force alive, and fight through twelve authored missions with generated contracts between them. All three factions share the missions, maps and goals. Briefings, reasons and endings differ.

Code is in `src/campaign/` and never touches the page. Numbers are in `src/data/campaign.js`, all words in `src/data/story.js`, screens in `src/ui/campaign/`. Open `index.html` to play.

## A month's work

1. **Base.** Repair, buy, sell and fit machines; hire, train and assign pilots.
2. **Contract.** Pick a mission. Each shows its goal, enemy strength, pay, merit and how many months it takes.
3. **Battle.** Squads are limited by rank, in points and in machines.
4. **Return.** Pay, a bounty for each enemy destroyed (a failed mission pays only for harm done), wounds, experience and graves. Then the months pass: bills, healing, age.

**Idle money.** Each time a mission is signed or a month waited out, half of whatever lies above 3.2 marks for each point of the rank's limit is lost, before the new pay comes in. The Concern taxes it, biomass rots, energy leaks. It only touches a company that does well, which would otherwise pile up money with nothing to decide; one that struggles never gets that far. The base says how much is about to go.

Damage carries over. A destroyed machine is sometimes dragged home as a wreck, and its pilot sometimes gets out. Otherwise both are gone for good.

## Screens at the base

`main.js` keeps the campaign and shows the contracts, the records and the story pages. Machines and pilots have a menu each, in `mechs.js` and `pilots.js`; `parts.js` holds what they share, with the pictures. The tabs carry the faction's own word and, in small letters, "mechs" or "pilots".

- **Mechs.** A row of pictures to choose from, then the chosen machine, large, with its condition and its numbers. Beside it is what it carries. Pressing a mount or a slot swaps that list for everything that could go there, with what it does and costs; pointing at a part shows how the numbers would change, and pressing it fits it. "Get another" shows the machines for sale in the same way, including those that a later rank unlocks.
- **Pilots.** Portraits to choose from, then the chosen pilot, whose picture moves, with their story, skills and training. Pilots are put into machines here, by picking the machine's picture. "Available" shows those for hire.

The arrangement, one large machine with its parts listed beside it and a separate place for pilots, follows the genre. The art and the words are ours.

## Differences between the factions

| | Caldian | Hiveswarm | Imperion |
|---|---|---|---|
| Machines | Bought and sold at full value | Cheap; heal some wounds by themselves; worth little when given up | Dear to buy and to repair |
| Changing gear | Costs marks | Costs **growth**, which a beast earns by surviving and killing. Never money | Costs energy |
| Paid for a mission | In full | Three fifths. It lives on what it eats | In full |
| Paid for a kill | A bounty | Nothing. A wreck eaten in battle brings 3.5 biomass for each point the machine cost, and one left on a field it has won brings 1.5 | A bounty |
| Pilots | Cheap and short-lived. A dead one's petty claim passes to the next hired | In between | Few, dear, long-lived. When one dies the others keep part of what it knew |
| Squad size | By rank | Three more | By rank |

## Missions

Six kinds: destroy the enemy, hold the middle, gather ore, last a number of rounds, reach marked places, destroy a base. In a base, buildings use up part of the enemy's points. In the others, except for destroying, reinforcements make up part of them (`goals.relief`): the first enemies are 60% to 75% of the usual strength and 35% to 55% more come later. When the later part would not buy a machine, everybody is there from the start.

Twelve authored missions in three acts open one at a time as rank rises. A lost one can be tried again on other ground. Contracts fill the time between, at three risks. One of the lowest risk is always on offer, and its enemy shrinks with a weakened company, so that recovery is possible. At the lowest rank the player always moves first.

A new campaign is easy, normal or hard, which makes enemies 12% weaker, as listed, or 12% stronger. Enemies are also a little stronger or weaker by faction (`foes`), to even out how hard the three campaigns are.

Maps are generated from a seed in five styles, use heights 0 to 9, look the same from both edges, and can always be crossed.

## Rank

Merit comes from missions won: three for the story, one to three for contracts. Eight ranks raise the squad limit from 300 to 680 points and unlock machines, weapons and devices. Two kinds of machine are open at the start; the super-heavy arrives with the seventh rank, in the third act.

## Pilots

Ordinary recruits have a job or a beat, a line about themselves, a trait and three skills. They learn from battle and training up to a personal limit, lose nerve when nearly destroyed or unpaid, weaken near the end of their span and then retire.

Eight named pilots for each faction join after certain story missions. Each has a trait that works in battle, suits one machine but may use any, and says something new as the story goes on. When they die, they stay dead.

## Losing

A company that has nothing to field and cannot pay for anything, whatever it sells, is set up again with a small squad, twice. After that the campaign is over. No purchase or sale can cause this by itself: such an order is refused.

## Measuring

`node test/campaign/run.js 4` plays four whole campaigns for each faction with bots on both sides and prints how they went. The bot is careful with money and careless with lives, so a person should do better.

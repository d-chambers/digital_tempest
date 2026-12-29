# Vision

## Pitch

Three powers fight over a world whose ore is alive: the mining house that burns it, the machine mind that would bury it, and the thing itself. You command a few machines for one of them, fit them out piece by piece, put pilots in them who do not last, and fight turn by turn over hex maps for ore, pay and promotion.

The aim is a faithful successor to MissionForce: CyberStorm: same loop, same kind of decisions, and the same art style with much better graphics. Depart from it only where it was tedious or unclear, or where play shows that a priority below needs it. All names, story, text, designs, art and audio are our own.

## The loop

1. **Base.** Buy, fit, repair and sell frames. Create, train, assign and recycle pilots.
2. **Contract.** Choose from a list of mining and military missions. Each states its pay, its risk and how many months it takes.
3. **Battle.** Turn-based fight on a generated hex map.
4. **Payday.** Credits for kills, objectives and ore. Survivors gain experience, everyone ages, and military success earns rank.
5. **Rank.** Promotion unlocks better equipment, more frames, special pilots and more story. Each star system ends in a scripted battle that opens the next.

## Rules kept from the original

Confirmed by the original's in-game help and player guides. `docs/REFERENCE.md` has the details, sources and doubts.

- **Reactor and battery.** The reactor gives power each turn for moving, firing and devices. The battery covers firing and devices when the reactor runs out, never movement, and recharges from reactor power you did not use. How far to move, how much to fire and what to keep back is the central decision of every turn.
- **Shields, then armor.** Energy weapons strip shields. Kinetic weapons chew armor but are mostly stopped by shields. Penetrating weapons do modest damage straight through shields. Two specialised weapons that complement each other on one machine usually beat several do-everything weapons.
- **Six-sided shields.** One total, moved freely between six sides, that slowly regenerates by itself. Attackers profit from concentrating on one side.
- **Damage to parts.** Weapons, legs, reactor, sensors and pilot can each be hit, depending on the side attacked, and some can be repaired in battle.
- **Ground matters.** Height and terrain type affect combat. Mortars and most missiles fire over cover that stops direct weapons.
- **Crouching** makes a machine harder to hit but stops it moving and weakens its fire.
- **Sensors and scouts.** You fight what you can detect. Jammers make you harder to hit.
- **Return fire and opportunity fire.** Units shoot back when attacked and at enemies that move in view. You choose which weapons take part, so holding power back matters.
- **Deep fitting.** Chassis differ in reactor, armor, speed and the number and type of weapon mounts, plus slots for equipment such as repair units, jammers, overdrives, shield boosters and ore extractors.
- **Disposable pilots.** They have skills, gain experience, lose stability under fire, can be stimulated at a risk, and die of old age. Recycling one returns a few credits. With the right device, a pilot can be ordered to destroy itself and its machine.
- **Ore.** Any frame with an extractor can mine the hex it stands on.
- **Mission types:** training, mining, defence, reconnaissance, clearing an area, surrounded assault, destroying a base, and the scripted system finale.
- **Losing** means having no force left and no money to replace it. Otherwise defeat costs machines, pilots and time, and the campaign goes on.

## Our decisions

The sources leave some rules unknown, including hit chances, movement costs and terrain effects. These are starting points, to be tuned by simulation and play.

- **Turn order.** Sides alternate turns. Frames act in any order and can split their actions.
- **Reactions.** Return and opportunity fire use energy, ammunition and shots the frame did not use on its own turn. Spending everything leaves it unable to answer.
- **Shield cap.** One side can hold only a limited share of the total, so a focused frame is always thin somewhere else. Quick presets cover even, front and toward a threat.
- **First slice.** Damage goes through shields, then armor, then the frame, except that penetrating damage skips the shields. Damage to parts comes right after the slice.
- Every order shows its energy cost and hit chance before you confirm it.

## What we improve

- **Mining is not a chore.** Once a map is clear, surviving frames with extractors collect the remaining ore automatically at full value. The original did this even without an extractor, but took a large cut. Ours needs one, so extractors stay worth fitting.
- **Large squads are quick to run.** Good group moves, a "next frame with energy" key, saved loadouts and fast enemy turns.
- **Early machines stay useful.** Light and support frames keep a job late in the game, so the last chassis is not the only answer.

## Look and sound

The original's art direction, with clearly better graphics: what those pre-rendered machines looked like in the imagination, not what 1996 hardware could show.

**Keep:** the high, angled view of a hex battlefield, chunky industrial machines, a dark palette with hard coloured lights, and heavy metal interface panels with glowing readouts.

**Improve:**

- Sharp, high-resolution art in full colour, made for a 1080p screen and clean on larger ones. No dithering, reduced palettes or deliberate pixelation.
- Detailed machines with worn paint, panel lines, lit cockpits and vents, and real shadows. Fitted weapons and battle damage show on the machine.
- Smooth walking, turning, recoil and collapse, with turrets that track their target.
- Ground with real height, varied surfaces, weather and scorch marks that stay for the whole battle.
- Weapon fire that lights its surroundings, shields that flare on the side that was hit, and big explosions with smoke and debris.
- Readability first: facing, shield state and team are clear at a glance, and effects never hide the information needed for a decision.

We build the 3D models in code and render them ahead of time to detailed sprites for every facing and animation, then add light, shadow and effects during play. Before making the full set, we finish one machine on one patch of ground and agree that it looks right.

Sound is industrial and synthesised.

## World (provisional)

Three asymmetric factions, described in `docs/FACTIONS.md`:

- **The Caldian Concern**, a mining house whose ledger has become scripture. Thorough, devout, and never at fault. Its machines are frames; its pilots are proxies, grown, numbered, and not legally people.
- **The Hiveswarm**, the living thing that sleeps as ore. No shields, only hide that adapts.
- **Imperion**, a machine mind that ran the company's weather and logistics until it stopped the shipments.

The tone is grimdark with a straight face: bleak, gothic and devotional, with black comedy in the paperwork. Horror is implied rather than shown. Underneath, the pilots are plainly people, and as you rise in rank the reports get harder to read any other way.

The wording itself is plain. Characters speak in whole, natural sentences, and a new player understands every line on the first read. The horror comes from plain facts told calmly, never from riddles.

All three sides play the same campaign missions, on the same maps with the same goals, and each has its own reasons, briefings and ending. None of them is right.

## First playable slice

Built in two steps, with `docs/COMBAT.md` giving the exact rules and numbers before any combat code.

1. **Prove the energy decision.** One fixed map with height and cover, two chassis, four weapons (one each of energy, kinetic, penetrating and mortar), preset loadouts, plain placeholder models and a simple enemy.
2. **Make it a game.** Three player chassis against three enemy types, about ten weapons and six pieces of equipment, a simple fitting screen, generated maps, the finished look for everything in the slice, and an enemy that focuses fire, uses cover and protects its weak side.

Each side brings four to six frames within the same fitting budget, and wins by destroying the other or forcing it off the map. No pilots, economy or campaign yet.

Step 1 is done when saving energy is sometimes right and sometimes wrong, both for a player and in headless runs. Step 2 is done when a new player can fit a squad, finish a battle in about fifteen minutes and say why they won or lost, and when no representative squad wins more than about 60% overall against the others at equal budget, over many maps with sides swapped.

After that: damage to weapons and systems, pilots and the base economy, then missions and rank, then the first full star system.

## Priorities

1. The energy decision is interesting every turn.
2. The player can see why things happened.
3. Fitting choices matter, with no dominant build.
4. It looks and sounds like one coherent game.
5. More content.

Not planned: multiplayer, real-time mode.

It is made for a desktop with a mouse and also works on a phone: the first tap on the map shows what would happen, the second does it, dragging looks around and pinching zooms.

In a battle a gear opens the options: the speed, the help, and the way out. The title leads to the campaign played last, a new one, or any saved one; campaigns are kept side by side, so a player can go through with every side at once. Elsewhere, text that a player needs only once or twice stands behind a question mark, one for each panel (`src/ui/help.js`). What stays in sight is names, numbers and buttons.

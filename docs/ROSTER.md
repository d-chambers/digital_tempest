# Roster

Eight machines for each faction, each with one signature component that nothing else can carry, and eight named pilots for each faction on top of the ordinary recruits. `src/data/index.js` has the numbers.

Every machine needs a job that no other in its faction does as well, and a reason to bring it late in a campaign.

## Caldian: named for work

| Id | Role | Silhouette | Signature |
|---|---|---|---|
| `courier` | Light runner | Small box on long legs, one gun arm | **Overrun coil:** walking costs less |
| `lampman` | Scout | A pole-thin walker with a head of great searchlights | **Votive lamp:** sees farther, and finds sleepers and jammed machines |
| `drover` | Medium line machine | The existing model | **Second ledger:** may redline again while still in debt |
| `sexton` | Support | Hunched, with a crane arm and a rack of salvage | **Last rites:** patches a neighbour's hull each turn |
| `breaker` | Close assault | Wide shoulders behind a door-like front plate, one huge ram | **Pile ram:** a heavy blow at one hex |
| `steeplejack` | Long-range marksman | Tall splayed legs, one very long barrel | **Plumb line:** no loss of accuracy with distance when it has not moved |
| `overburden` | Heavy line and siege | Four-square and slab-sided, guns on both shoulders | **Tithe battery:** a much larger store of power |
| `foreman` | Late super-heavy | A walking chapel of industry, with chimneys, bell and balcony | **Muster bell:** neighbours react more accurately. The Foreman itself can call in the debt |

## Hiveswarm: named for noises

| Id | Role | Silhouette | Signature |
|---|---|---|---|
| `tick` | Scout | A gorged tick: a round bag of skin that drags between short legs, the front pair raised to feel the air | **Pallor:** very hard to see and hit |
| `rasp` | Light swarmer | A long low centipede, reared up at the front, with two curved jaws | **Hunger:** biting heals it |
| `hiss` | Ranged spitter | An assassin bug on stilts: a long upright neck with a bag of acid in it, quills behind and a beak in front | **Long throat:** extra reach |
| `retch` | Medium | A slug with no legs: a long low wedge on a frilled foot, eyes on stalks of different lengths and a bag of bile under its mouth | **Second stomach:** acid splashes a neighbour |
| `hum` | Support | A blowfly too fat to fly: torn wings held up, two great eyes, a swollen sac | **Lullaby:** neighbours mend more |
| `gnash` | Close assault | A low bristling pit hunter on thick bent legs, behind two enormous jaws that shut sideways | **Old scars:** its hide hardens further |
| `knell` | Brood mother | A spider on very high legs, carrying a tall pale sac covered in eggs | **Deep womb:** births cost less |
| `dirge` | Late super-heavy | A maggot the size of a hill, in deep folds, reared up to raise three heads; gills and dead machines along its back, no legs to speak of | **Chorus:** its hide holds two hardenings |

## Imperion: named for clouds

| Id | Role | Silhouette | Signature |
|---|---|---|---|
| `scud` | Scout | A single small blade, tilted | **Slipstream:** folding costs little |
| `cirrus` | Light | A thin pair of swept wings on a short mast | **Long thread:** links reach farther. The Cirrus itself can swap places with a linked machine |
| `pileus` | Long-range relay | A small cap high on a very tall needle | **Clear air:** relayed shots cost nothing extra |
| `virga` | Medium | The existing model | **Rainshadow:** feedback does not reach it |
| `stratus` | Support | A broad flat slab, very low, barely clear of the ground | **Overcast:** restores neighbours' Eyes |
| `nimbus` | Close assault | A dark thick ring around a bright core | **Static:** its shock reaches every neighbour |
| `anvilhead` | Storm siege | A tall mast under a huge anvil slab | **Long range:** storms reach farther |
| `arcus` | Late super-heavy | A great arch, open in the middle, hung with vanes | **Second sight:** marks two storms a turn |

## Named pilots

One for each machine, best in it but allowed in any of the same faction. They are found through missions, never bought twice, and stay dead. Their names, histories and lines live in `src/data/story.js`.

# Art

How the battle picture is made, how to add or change a machine, and what the three sides must look like. The code is in `src/art/`. It uses WebGL 2 and no libraries.

## Using it

`src/art/battleview.js` is the only file the game needs, and its interface is described at the top of the file. It is told which units to show and which events to act out; it never reads the battle by itself, so it cannot reveal an enemy that was not passed in.

`sample.html` shows everything without the game: a gallery with buttons, two bots fighting (`?battle=caldian_line,hive_brood`), and stills that always come out the same (`?shot=line&who=hive`, `?shot=close&who=drover&act=fire&t=0.2`). The parameters are listed at the top of `src/art/sample.js`. Add `live` to see the older shader models instead of the baked files.

## How a picture is made

1. **Ground.** `ground.js` turns the hexes into a height map with cliffs, cracks, stones and old wrecks, and paints it in tiles that are kept. A height level is 1.5 units and a hex is 11 units across.
2. **Machines.** Each is built in Blender and drawn from every direction to sprites that keep colour, surface direction, shading and depth for each pixel. `tools/bake.js` does that ahead of time.
3. **Scene.** `scene.js` puts ground and sprites together by depth, then lights the result: sun, shadows cast by the sprites, lamps and muzzle flashes, then smoke, beams, shields and glow.

## Baked sprites

`node tools/bake.js` draws the machines whose code has changed and writes `<id>.bin` files and `index.json`. `--check` only says which are out of date, and `--out <folder>` writes elsewhere. It needs Blender 5. An NVIDIA card makes it much faster; without one, or with `BLENDER_CPU=1`, it uses the processor. A machine without a baked file is drawn from the older shader model in `src/art/models/`, which looks different and takes several seconds the first time; one without a model is a plain crate.

The game loads a machine's file when a battle that has it begins. Chunks are unpacked when first wanted, and the pictures used longest ago leave the graphics card when they pass 192 MB together. `pack.js` describes the file format.

A change to a kit makes every machine of that faction out of date, and git keeps every old version of a binary file. Look at your work with `node tools/blender.js <id> <out.png>`, and bake when the look is settled.

## Machines built in Blender

A machine with a file in `tools/blender/machines/` is built and drawn by Blender 5, and its model in `src/art/models/` then only says what the game must know: its sizes, poses, steps, mounts and which pictures it needs. The game itself never needs Blender.

| File | Does |
|---|---|
| `tools/blender.js` | Finds Blender, hands it what the model says, and packs what comes back |
| `common.py` | Shapes, groups and old metal, and the burning plain the menu pictures stand on |
| `caldian.py`, `hive.py` | What a faction's machines share: materials, limbs, icons, skulls and gargoyles, or skins, eyes, slime and ore |
| `sprites.py` | Draws the sprites and works Blender's light into their colours |

A machine's file imports its kit, builds, and ends with `show()` or the kit's `finish()`. Shapes are given in the game's axes: x right, y up, z forward, a hex 11 across. `with at(move(...), turn(...), parent=...)` places what is made inside it.

- `node tools/blender.js foreman look.png --close 2.5 --aim 0 3` makes one picture in about ten seconds. The first run on a computer takes some minutes more, while the graphics card gets ready.
- `node tools/blender.js foreman --fit` says how much room its sprites need. Set `centre` and `half` in the model by it, or they are cut off at the edge.
- `node tools/bake.js foreman` draws its sprites, about 170 of them in three or four minutes, and `node tools/machines.js foreman` its picture for the menus.

From above, a player sees mostly roofs and backs at about 200 pixels. Put the strongest shapes there, keep the values apart, and give the owner's colour (`PAINT`, or a skin's blotches) a few large places. Fine contrast turns to noise at that size and makes the file bigger.

## Models

Every file in `models/` is one machine, built from its faction's kit in `kits/`:

| Kit | For | Gives |
|---|---|---|
| `walker.js` | Caldian | Two legs of any size with a walk, crouch and recoil; guns, lenses, chimneys, lamps and rags to put on a turret |
| `beast.js` | Hiveswarm | Any number of legs or none, and parts to build a body from: shells in rings, slug hide, jaws, round mouths, breathing holes, eyes, eggs, feelers, bristles, slime, swallowed parts; ore plates; walking, crawling, spitting and lying dormant as a heap of ore |
| `floater.js` | Imperion | A still ceramic body, reliquaries and beam heads; vanes that trail and brace |
| `building.js` | Buildings | Turns any of these into something that never moves |

A machine faces +z with y up. Its `mounts` say where shots leave (`guns`, or a list under a weapon's id or kind) and where lamps and smoke are. `body` is an ellipse for picking and for the size of effects. Add a new machine to `models/index.js`. The owner's colour is a separate mask: a surface sets `gTeam` and paints itself pale grey, and the scene multiplies the owner's colour in.

A sprite can hide anything up to 16 units from its middle. Keep a machine within its hex, about 10.5 units wide and 13 tall at most.

## Portraits

Every pilot is built in Blender too. A pilot with a name has a file of their own in `tools/blender/portraits/`, and each faction has one more, `<faction>_ordinary.py`, with the twelve pictures `<faction>-0` to `<faction>-11` for the others. The campaign shows them in the menus, when a pilot joins and when one dies in battle.

`node tools/portraits.js [ids...]` draws a still picture of each to `assets/portraits/<id>.webp`, 640 by 800, and a loop in which they move to `assets/portraits/<id>.webm`, 480 by 600, five seconds of VP9 without sound. `--stills` or `--loops` makes only one of the two. A still takes about 20 seconds and a loop several minutes, and the loops need `ffmpeg`.

People need MPFB, a free add-on for Blender that makes human bodies, and its pack of skins and eyes. Both are public domain (CC0) where they end up in a picture.

1. Install [MPFB](https://extensions.blender.org/add-ons/mpfb/) in Blender 5.
2. Unpack [the system assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) into the `data` folder of its user data.

`people.py` builds on it. `Person(...)` makes somebody from settings for age, build, face and mood. Dress them first, while they stand as they were made: `shell` fits a hat or a hood to the skull, `wear` cuts a garment from the body itself, `hair` grows strands anywhere, and `on('head')` fixes anything else to a bone. Then pose them with `face`, `look` and `reach`, which puts a hand somewhere and closes it. What they hold is made last, at the place `reach` gives back. `sitting` has the light and the camera.

A Caldian with a name sits before a brass ring with a notch for every debt. The swarm has no individuals, so its pictures show what the rhythm remembers. An echo is a cracked porcelain mask with something of the broadcast it was copied from.

The ordinary ones are plainer, so that the named ones stay special. Proxies stand before a painted wall, with a brass tag through one ear, no ring behind them and nothing in their hands. They have no beards, because a picture is not chosen to suit the name. Echoes all wear the same mask, each broken, mended or marked in its own way. Rhythms are the parts a body has grown to knock with or to listen: jaws, drums, eggs, coils and far too many wet eyes.

`life` moves them: `t` is the part of the loop that has passed. The still picture is the moment 0, so a loop can take its place without a jump, and everything has to be back there at 1. Proxies breathe, blink and look aside. Rhythms heave, twitch and drip. Echoes hardly move, until one of them opens an eye.

## Pictures of the machines

`node tools/machines.js [ids...]` draws each machine by itself to `assets/machines/<id>.webp`, 1080 by 608, for the menus. It stands on the burning plain of the title screen, in the light of its own faction. Run it again for a machine whose Blender file has changed.

## Title screen

`node tools/title.js` draws the title picture to `assets/title/` (`--draft` is quicker and rough). Blender stores each machine first, then `tools/blender/title.py` stands them on a plain, seen from low down, and draws the scene once under each of its lights: the lamps and the night (`night`), the ore (`ore`), lightning behind to the left and right (`left`, `right`) and a lamp in front (`front`). `cover` holds distance and what hides the sky. `CAST` in `tools/title.js` says who stands where. Run it again after changing a machine that stands in the picture.

`src/art/title/storm.js` mixes those lights while the page is open and adds the sky, bolts, rain, sparks and mist, so a flash really lights the machines. The light in front follows the side being pointed at. The name of the game is made of our own letters in `name.js`; the painter turns them into a relief and the page lights that too. There are never more than two flashes in a second, and a reader who asks for less motion gets one still picture. Without WebGL 2 the page shows the name as a plain drawing and works the same.

## Style

Readability comes first. At game size a player must be able to tell the side, the weight, the owner and the facing at a glance, in that order. Silhouettes are listed in `ROSTER.md`; no two of one faction may share one.

- **Caldian:** indentured industry gone devotional. Bone paint over dark iron, rivets, soot on every upward face, mud to the knee. Tallies scratched in fives, brass debt tags, votive lamps left where a crew died, torn tarpaulin. Light is amber.
- **Hiveswarm:** enormous sick insects and slugs, meant to make a person recoil. Shells in rings with raw gaps between them, pale veined skin with sores and boils, legs with thorns and hooked feet, jaws that open sideways, clusters of wet black eyes, feelers, bristles, strings of slime, and eggs with a curled grub in each. Each beast is a different kind of animal with its own outline and its own colour. Only the Knell is a spider. The Retch and the Dirge have no legs: a wave runs forward through the foot, and what touches the ground stays where it is. Ore still grows in its back and the parts of machines it has eaten still stick out. The disgust comes from insects and slugs: no human bodies, no human blood. Eggs, bile and skin stay clear of the owner's colours. Light is dull and comes from inside. Dormant, any of them is an outcrop.
- **Imperion:** funereal white ceramic, cracked, with something dark behind the cracks. Sealed niches with a sliver of light in each. It never touches the ground and never bobs. Light is cold.
- **Ground:** cold brown dust and blue-grey rock, paler and warmer the higher it is. Wrecks are half buried and stay under half a unit tall, so that they are never taken for a height level.
- **Marks:** your ring is `#E8E2D4`, the enemy's is `#FF4A6A` and broken into bars, so that they differ without colour.

Everything is our own design. Do not copy or trace from another game, and stay away from the well-known grimdark badges: two-headed eagles, winged skulls, chain-toothed swords, wax seals with parchment.

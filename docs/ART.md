# Art

How the battle picture is made, how to add or change a machine, and what the three sides must look like. The code is in `src/art/`. It uses WebGL 2 and no libraries.

## Using it

`src/art/battleview.js` is the only file the game needs, and its interface is described at the top of the file. It is told which units to show and which events to act out; it never reads the battle by itself, so it cannot reveal an enemy that was not passed in.

`sample.html` shows everything without the game: a gallery with buttons, two bots fighting (`?battle=caldian_line,hive_brood`), and stills that always come out the same (`?shot=line&who=hive`, `?shot=close&who=drover&act=fire&t=0.2`). The parameters are listed at the top of `src/art/sample.js`. Add `live` to draw from the models instead of from baked files.

## How a picture is made

1. **Ground.** `ground.js` turns the hexes into a height map with cliffs, cracks, stones and old wrecks, and paints it in tiles that are kept. A height level is 1.5 units and a hex is 11 units across.
2. **Machines.** Each is a model: a distance function in shader code. `sprites.js` draws it from one direction to a sprite that keeps colour, surface direction, shading and depth for each pixel. That is slow, so it is done ahead of time by `tools/bake.js`.
3. **Scene.** `scene.js` puts ground and sprites together by depth, then lights the result: sun, shadows cast by the sprites, lamps and muzzle flashes, then smoke, beams, shields and glow.

## Baked sprites

`node tools/bake.js` draws the machines whose code has changed and writes `<id>.bin` files and `index.json`. `--check` only says which are out of date, and `--out <folder>` writes elsewhere. It needs an installed Chrome or Chromium; set `CHROME` if it is not found. A machine without a baked file is drawn from its model in the browser, which takes several seconds the first time; one without a model is a plain crate.

The game loads a machine's file when a battle that has it begins. Chunks are unpacked when first wanted, and the pictures used longest ago leave the graphics card when they pass 192 MB together. `pack.js` describes the file format.

A change to a kit makes every machine of that faction out of date, and git keeps every old version of a binary file. Work with `live`, and bake when the look is settled.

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

`src/art/portraits/` holds a picture of each named pilot, also written as distance functions: `frame.js` has the light, the materials and the parts of a face, and each faction has a file. `ordinary.js` has twelve more for each faction, `<faction>-0` to `<faction>-11`, for the pilots without a name. The campaign shows them in the menus, when a pilot joins and when one dies in battle.

`node tools/portraits.js [ids...]` draws a still picture of each to `assets/portraits/<id>.webp`, 640 by 800, and a loop in which it moves to `assets/portraits/<id>.webm`, 480 by 600, five seconds of VP9 without sound. `--stills` or `--loops` makes only one of the two. The loops need `ffmpeg` and take about 40 seconds each; the stills take about four.

A Caldian proxy sits before a brass ring of tallies. The swarm has no individuals, so its pictures show what the rhythm remembers. An echo is a cracked porcelain mask with something of the broadcast it was copied from.

The ordinary ones are plainer, so that the named ones stay special. Proxies stand before a painted wall, with a brass tag through one ear, no ring behind them and nothing in their hands. They have no beards, because a picture is not chosen to suit the name. Echoes all wear the same mask, each broken, mended or marked in its own way. Rhythms are the parts a body has grown to knock with or to listen: jaws, drums, eggs, coils and far too many wet eyes.

Movement comes from `uT`, the part of the loop that has passed. The still picture is the moment 0, so a loop can take its place without a jump, and everything has to be back there at 1. Use `wave` for what goes on all the time, with a whole number of rounds, and `once` for what happens at a moment. `life.js` gives each pilot its own numbers for breath, blinks, glances, twitches and flickering light, and a scene can set its own in `life` or move its shapes directly. Proxies breathe, blink and look aside. Rhythms heave, twitch and drip. Echoes hardly move, until one of them opens an eye.

## Pictures of the machines

`node tools/machines.js [ids...]` paints each machine by itself to `assets/machines/<id>.webp`, 1080 by 608, for the menus. It uses the painter of the title screen (`src/art/title/paint.js`): the same plain, camera and lights, with haze in the colour of the faction, and the machine as large as fits. All 24 take about four minutes. Run it again for a machine whose model has changed.

## Title screen

`node tools/title.js` paints the title picture to `assets/title/` in about a minute (`--draft` is quicker and rough). It stands machines from `models/` on a plain, seen from low down through a camera with perspective, and paints the scene once under each of its lights: the lamps and the night (`night`), the ore (`ore`), lightning behind to the left and right (`left`, `right`) and a lamp in front (`front`). `cover` holds distance and what hides the sky. Run it again after changing a machine that stands in the picture.

`src/art/title/storm.js` mixes those lights while the page is open and adds the sky, bolts, rain, sparks and mist, so a flash really lights the machines. The light in front follows the side being pointed at. The name of the game is made of our own letters in `name.js`; the painter turns them into a relief and the page lights that too. There are never more than two flashes in a second, and a reader who asks for less motion gets one still picture. Without WebGL 2 the page shows the name as a plain drawing and works the same.

## Style

Readability comes first. At game size a player must be able to tell the side, the weight, the owner and the facing at a glance, in that order. Silhouettes are listed in `ROSTER.md`; no two of one faction may share one.

- **Caldian:** indentured industry gone devotional. Bone paint over dark iron, rivets, soot on every upward face, mud to the knee. Tallies scratched in fives, brass debt tags, votive lamps left where a crew died, torn tarpaulin. Light is amber.
- **Hiveswarm:** enormous sick insects and slugs, meant to make a person recoil. Shells in rings with raw gaps between them, pale veined skin with sores and boils, legs with thorns and hooked feet, jaws that open sideways, clusters of wet black eyes, feelers, bristles, strings of slime, and eggs with a curled grub in each. Each beast is a different kind of animal with its own outline and its own colour. Only the Knell is a spider. The Retch and the Dirge have no legs: a wave runs forward through the foot, and what touches the ground stays where it is. Ore still grows in its back and the parts of machines it has eaten still stick out. The disgust comes from insects and slugs: no human bodies, no human blood. Eggs, bile and skin stay clear of the owner's colours. Light is dull and comes from inside. Dormant, any of them is an outcrop.
- **Imperion:** funereal white ceramic, cracked, with something dark behind the cracks. Sealed niches with a sliver of light in each. It never touches the ground and never bobs. Light is cold.
- **Ground:** cold brown dust and blue-grey rock, paler and warmer the higher it is. Wrecks are half buried and stay under half a unit tall, so that they are never taken for a height level.
- **Marks:** your ring is `#E8E2D4`, the enemy's is `#FF4A6A` and broken into bars, so that they differ without colour.

Everything is our own design. Do not copy or trace from another game, and stay away from the well-known grimdark badges: two-headed eagles, winged skulls, chain-toothed swords, wax seals with parchment.

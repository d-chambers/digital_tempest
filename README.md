# Digital Tempest

A turn-based hex tactics game about expensive war machines, cheap pilots and the company that owns both. It is an original game built on the mechanics of the 1996 classic MissionForce: CyberStorm.

Three factions fight over one buried thing: the **Caldian** Concern, the **Hiveswarm** and **Imperion**. Each has eight machines, eight named pilots, its own rules and its own telling of the same twelve missions.

## Playing

`npm start` serves the game and prints its address. `campaign.html` is the campaign; `index.html` is a single test battle. It needs a desktop browser with WebGL 2 and a mouse, and has been tried only in Chromium.

The machines are drawn from models. Without baked sprites a faction's first battle takes some 20 seconds to appear; `node tools/bake.js` (about 7 minutes, needs Chrome) makes that about 2. The 95 MB it writes to `assets/sprites/` are not kept in git.

## Working on it

`npm test` runs every test. Start with [docs/VISION.md](docs/VISION.md); then [COMBAT](docs/COMBAT.md), [FACTIONS](docs/FACTIONS.md), [ROSTER](docs/ROSTER.md), [CAMPAIGN](docs/CAMPAIGN.md), [ART](docs/ART.md) and [BALANCE](docs/BALANCE.md).

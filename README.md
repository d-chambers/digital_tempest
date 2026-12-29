# Digital Tempest

A turn-based hex tactics game about expensive war machines, cheap pilots and the company that owns both. It is an original game built on the mechanics of the 1996 classic MissionForce: CyberStorm.

Three factions fight over one buried thing: the **Caldian** Concern, the **Hiveswarm** and **Imperion**. Each has eight machines, eight named pilots, its own rules and its own telling of the same twelve missions.

## Playing

**[Play it in your browser](https://derchambers.com/digital_tempest/)**, on a computer with a mouse. Nothing to install.

To run it from this folder instead, `npm start` serves the game and prints its address. `battle.html` is a single test battle. Campaigns are saved in the browser and belong to one address, so one begun on the website is not on localhost.

It needs a browser with WebGL 2, on a computer or a phone, and has been tried mostly in Chromium and briefly in Firefox. Safari has not been tried. Every push to `main` is tested and published.

The machines are drawn from models ahead of time, and the pictures (147 MB) are in `assets/sprites/`. After changing a model, `node tools/bake.js` draws it again; it needs Blender 5 (see [ART](docs/ART.md)).

## Working on it

`npm test` runs every test. Start with [docs/VISION.md](docs/VISION.md); then [COMBAT](docs/COMBAT.md), [FACTIONS](docs/FACTIONS.md), [ROSTER](docs/ROSTER.md), [CAMPAIGN](docs/CAMPAIGN.md), [ART](docs/ART.md) and [BALANCE](docs/BALANCE.md).

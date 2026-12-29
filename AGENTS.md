# Digital Tempest

An original turn-based mech tactics game that closely follows the mechanics and look of MissionForce: CyberStorm (1996). Plain JavaScript ES modules and Canvas, no runtime dependencies, desktop with a mouse and phones.

Read `docs/VISION.md` first. It is the brief and wins over other docs. `docs/REFERENCE.md` records how the original's rules work.

## Rules

- Follow the original's mechanics and art style closely, with much better graphics than it had. Names, story, text, unit designs, art, sound and music must be our own: never copy, extract, trace or convert anything from the original game's files, manual or screenshots.
- When a rule of the original is unknown, choose what plays best and record it as our decision. Never present a guess as how the original worked.
- Simulation code is deterministic (seeded RNG) and never touches the DOM, so whole battles run headless in Node.
- The enemy AI plays through the same commands and sees only what its own sensors reveal.
- Game content lives in data files, not in engine code.
- Do not commit or push unless asked. Never add AI attribution anywhere.
- Do not hard-wrap Markdown prose.
- Temporary output (screenshots, reports, logs) goes in `.scratch/`.

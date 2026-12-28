// A building is a machine that never moves: one picture for each of the six facings.
import { TURNS } from '../sprites.js';

const six = (turn) => (Math.round((turn - 4) / 8) * 8 + 4 + TURNS) % TURNS;

/** @param model one from a faction's kit, or the same fields by hand @param part the piece of it that is the building */
export function building(model, part) {
  return {
    ...model, aims: false, speed: 1, turnRate: 1, poses: { stand: model.poses.stand }, parts: { [part]: model.parts[part] },
    *prepare() { for (let d = 0; d < 6; d++) yield [part, 4 + 8 * d, 'stand']; },
    assemble: ({ turn, glow = 1 }) => [{ part, turn: six(turn), pose: 'stand', offset: [0, 0, 0], glow }],
  };
}

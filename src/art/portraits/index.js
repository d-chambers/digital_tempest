import { caldian } from './caldian.js';
import { hive } from './hive.js';
import { imperion } from './imperion.js';

export { ordinary } from './ordinary.js';
export { drawPortrait } from './frame.js';
/** The picture of each pilot with a name, by its id in src/data/campaign.js. `ordinary` has those for everybody else. */
export const portraits = { ...caldian, ...hive, ...imperion };

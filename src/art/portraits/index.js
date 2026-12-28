import { caldian } from './caldian.js';
import { hive } from './hive.js';
import { imperion } from './imperion.js';

/** The picture of each pilot with a name, by its id in src/data/campaign.js. */
export const portraits = { ...caldian, ...hive, ...imperion };
export { drawPortrait } from './frame.js';

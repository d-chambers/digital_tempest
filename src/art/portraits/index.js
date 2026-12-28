import { caldian } from './caldian.js';
import { hive } from './hive.js';
import { imperion } from './imperion.js';
import { alive } from './life.js';
import { proxies, rhythms, echoes } from './ordinary.js';

export { openPortrait } from './frame.js';
/** The picture of each pilot with a name, by its id in src/data/campaign.js. */
export const portraits = { ...alive('caldian', caldian), ...alive('hive', hive), ...alive('imperion', imperion) };
/** Those for everybody else. */
export const ordinary = { ...alive('caldian', proxies, 20), ...alive('hive', rhythms, 20), ...alive('imperion', echoes, 20) };

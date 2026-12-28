// Lets the balance tools try other numbers without editing files:
//   RULES='{"reactionPenalty":0}'  EDIT='{"weapons.laser.energy":40}'  HABIT='{"judge":{"wary":1}}'
import { content } from '../src/data/index.js';
import { HABITS } from '../src/sim/ai.js';

const read = (name) => Object.entries(JSON.parse(process.env[name] ?? '{}'));
for (const [rule, value] of read('RULES')) content.rules[rule] = value;
for (const [name, change] of read('HABIT')) HABITS[name] = { ...HABITS[name], ...change };
for (const [path, value] of read('EDIT')) {
  const keys = path.split('.');
  const last = keys.pop();
  keys.reduce((at, key) => at[key], content)[last] = value;
}

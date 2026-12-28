// The test battle: pick two squads and a battle number, and play.
import { content } from '../data/index.js';
import { createBattleScreen } from './battle.js';

const $ = (id) => document.getElementById(id);
const FACTIONS = { caldian: 'Caldian', hive: 'Hiveswarm', imperion: 'Imperion' };

for (const id of ['mine', 'theirs']) {
  $(id).append(...Object.keys(content.squads).map((squad) => {
    const [faction, kind] = squad.split('_');
    return new Option(`${FACTIONS[faction]}: ${kind}`, squad);
  }));
}
$('theirs').value = 'hive_brood';

const screen = createBattleScreen($('battle'));
const chosen = () => new Promise((resolve) => {
  $('setup').showModal();
  $('start').onclick = () => { $('setup').close(); resolve(); };
});
$('setup').addEventListener('cancel', (event) => event.preventDefault());
for (;;) {
  await chosen();
  await screen.play({ map: 'basin', squads: [content.squads[$('mine').value], content.squads[$('theirs').value]], seed: Math.max(1, Number($('seed').value) || 1) }, { leave: 'New battle', quit: true });
}

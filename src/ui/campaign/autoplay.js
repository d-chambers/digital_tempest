// Fights a battle with bots, a turn at a time, so that the page stays alive meanwhile.
import { HABITS, playTurn } from '../../sim/ai.js';
import { createBattle } from '../../sim/battle.js';
import { content } from '../../data/index.js';

export async function autoplayGently(setup) {
  const battle = createBattle(content, setup);
  while (battle.winner === null) {
    playTurn(content, battle, HABITS.judge);
    battle.events.length = 0;
    await new Promise((resolve) => { setTimeout(resolve); });
  }
  return battle;
}

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSaves } from '../../src/ui/campaign/saves.js';

function shelf(entries = {}) {
  const map = new Map(Object.entries(entries));
  return { get length() { return map.size; }, key: (i) => [...map.keys()][i], getItem: (id) => map.get(id) ?? null, setItem: (id, text) => map.set(id, text), removeItem: (id) => map.delete(id) };
}
const OLD = 'digital-tempest-campaign';
const read = (text) => { const state = JSON.parse(text); return state?.version === 1 ? state : null; };
const text = (faction, savedAt) => JSON.stringify({ version: 1, faction, savedAt });

test('campaigns are kept side by side, the last played first, with the one from before there were several', () => {
  const store = shelf({ [OLD]: text('hive'), [`${OLD}-battle`]: '{"mission":"a"}', 'digital-tempest-speed': '4', [`${OLD}-7`]: '{"version":0}' });
  const saves = createSaves(read, () => store), a = saves.fresh(100);
  saves.put(a, text('caldian', 100));
  const b = saves.fresh(100);
  assert.notEqual(a, b);
  saves.put(b, text('imperion', 200));
  assert.deepEqual(saves.list().map(({ state }) => state.faction), ['imperion', 'caldian', 'hive']);
  assert.equal(saves.list().at(-1).id, OLD);
});

test('each campaign has its own battle, and removing one leaves the others alone', () => {
  const store = shelf({ [OLD]: text('hive'), [`${OLD}-battle`]: '{"mission":"old"}' });
  const saves = createSaves(read, () => store), id = saves.fresh(5);
  saves.put(id, text('caldian', 5));
  saves.putBattle(id, { mission: 'new' });
  assert.equal(saves.battle(OLD).mission, 'old');
  assert.equal(saves.battle(id).mission, 'new');
  saves.remove(OLD);
  assert.equal(saves.battle(OLD), null);
  assert.deepEqual(saves.list().map((each) => each.id), [id]);
  assert.equal(saves.battle(id).mission, 'new');
  assert.ok(saves.get(id) && !saves.get(OLD));
});

test('a browser that refuses to store anything does not stop the game', () => {
  const saves = createSaves(read, () => { throw new Error('refused'); });
  assert.deepEqual(saves.list(), []);
  assert.equal(saves.put(saves.fresh(), 'x'), false);
  assert.equal(saves.putBattle('x', {}), false);
  saves.remove('x');
  assert.equal(saves.battle('x'), null);
  assert.equal(saves.get('x'), null);
});

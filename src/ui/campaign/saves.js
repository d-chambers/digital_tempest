// Saved campaigns, as many as the player begins. Each lies under a key of its own in the browser, with the battle it is in the middle of, if any, beside it.

const FIRST = 'digital-tempest-campaign'; // the only key there was when only one campaign could be saved, and still a save like any other
const field = (id) => `${id}-battle`;

/** `read(text)` gives back a campaign, or null if this version cannot continue it. A private window may refuse to store anything, and then the game goes on unsaved. */
export function createSaves(read, box = () => localStorage) {
  const attempt = (action) => { try { return action(box()); } catch { return null; } };
  const get = (id) => attempt((store) => read(store.getItem(id)));
  return {
    /** A key that no other campaign has. */
    fresh(now = Date.now()) {
      let id = now;
      while (attempt((store) => store.getItem(`${FIRST}-${id}`))) id += 1;
      return `${FIRST}-${id}`;
    },
    /** Every campaign as { id, state }, the one played last first. */
    list() {
      const ids = attempt((store) => Array.from({ length: store.length }, (_, i) => store.key(i))) ?? [];
      return ids.filter((id) => (id === FIRST || id.startsWith(`${FIRST}-`)) && !id.endsWith('-battle'))
        .map((id) => ({ id, state: get(id) })).filter((each) => each.state).sort((a, b) => (b.state.savedAt ?? 0) - (a.state.savedAt ?? 0));
    },
    get,
    /** Both of these say whether it was stored: the browser may have no room left. */
    put: (id, text) => Boolean(attempt((store) => { store.setItem(id, text); return true; })),
    remove(id) { attempt((store) => { store.removeItem(field(id)); store.removeItem(id); }); },
    battle: (id) => attempt((store) => JSON.parse(store.getItem(field(id)))),
    putBattle: (id, battle) => Boolean(attempt((store) => { store.setItem(field(id), JSON.stringify(battle)); return true; })),
    removeBattle: (id) => attempt((store) => store.removeItem(field(id))),
  };
}

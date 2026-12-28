// The campaign screens. They read the campaign state and change it only through orders. All story text comes from src/data/story.js.
import { autoplayGently } from './autoplay.js';
import { emblem, nameplate, trace } from './marks.js';
import { createStorm } from '../../art/title/storm.js';
import { buyPrice, chassisFor, changeCost, devicesFor, pointsOf, rankOf, repairPrice, sellPrice, unlockRank, weaponsFor } from '../../campaign/gear.js';
import { foePoints, oreGoal, wavesOf } from '../../campaign/missions.js';
import { SKILLS, trained, trainPrice, wageOf } from '../../campaign/pilots.js';
import { embark, idleLimit, idleLoss, load, monthlyBill, newCampaign, order, pendingSetup, save, settle, squadOf, squadProblem, unitLimit } from '../../campaign/state.js';
import { content } from '../../data/index.js';
import { campaign as rules } from '../../data/campaign.js';
import { story } from '../../data/story.js';
import { statsOf } from '../../sim/battle.js';

const ctx = { content, rules, story };
const SLOT = 'digital-tempest-campaign';
const PORTRAITS = new URL('../../../assets/portraits/', import.meta.url);
const REASONS = {
  no_credits: 'You can’t afford that', no_growth: 'This beast needs more growth', no_room: 'There is no room', locked: 'Your rank does not allow that yet', no_pilot: 'Nobody is assigned to it yet',
  too_many: 'Your squad exceeds the machine limit for your rank', too_heavy: 'Your squad exceeds the point limit for your rank', empty_squad: 'Pick at least one machine to send', unarmed: 'It needs at least one weapon',
  twice: 'It already has one of those', nothing_to_do: 'Nothing to improve', would_strand: 'You’d have no way to field a squad', no_fit: 'That does not fit',
};
const STATS = [['structure', { hive: 'Body' }, 'Hull'], ['shield', { imperion: 'Eye' }, 'Shield'], ['armour', { hive: 'Hide, front and rear' }, 'Armour, front and rear'], ['power', 'Power a turn'], ['battery', 'Battery'], ['regen', 'Shield recovery'], ['sensor', 'Sensor range']];

/** h('p', { class: 'dim' }, 'text', node, ...) makes an element. */
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (typeof value === 'boolean') node[name] = value;
    else if (value !== null && value !== undefined) node.setAttribute(name, value);
  }
  node.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
  return node;
}
/** The numbers of a machine as a battle will show them. */
const figures = (stats) => ({ ...stats, power: stats.reactor - stats.upkeep, armour: `${Math.round(stats.armor.front)} / ${Math.round(stats.armor.rear)}` });
const paragraphs = (lines) => lines.map((line) => h('p', {}, line));
const bar = (share) => h('div', { class: `bar${share < 0.35 ? ' low' : ''}` }, h('i', { style: `width:${Math.round(share * 100)}%` }));
/** The picture of a pilot with a name, or their trace if it cannot be loaded. Kept, so that drawing a screen again does not load it again. */
const pictures = new Map();
function portrait(id, faction) {
  const { name } = story.named[id];
  const lost = () => {
    const instead = trace(name, faction);
    pictures.get(id).replaceWith(instead);
    pictures.set(id, instead);
  };
  if (!pictures.has(id)) pictures.set(id, h('img', { class: 'portrait', src: new URL(`${id}.webp`, PORTRAITS), width: 640, height: 800, alt: `Portrait of ${name}`, onerror: lost }));
  return pictures.get(id);
}
const number = (value) => Math.round(value).toLocaleString('en');
const count = (n, one) => `${number(n)} ${one}${n === 1 ? '' : 's'}`;
const capital = (text) => text[0].toUpperCase() + text.slice(1);

/** A button for something that cannot be undone: the first press asks, a second one does it. */
function sure(props, text, question, action) {
  let asked = 0;
  // Holding Enter down is one press, however often the browser repeats it.
  const button = h('button', { ...props, onkeydown: (event) => event.repeat && event.preventDefault(), onclick: () => {
    if (asked && Date.now() - asked > 350) return action();
    if (!asked) {
      asked = Date.now();
      button.textContent = question;
      button.classList.add('ask');
      setTimeout(() => { asked = 0; button.textContent = text; button.classList.remove('ask'); }, 4000);
    }
    return undefined;
  } }, text);
  return button;
}

/** What a weapon does, in one line. */
const weaponText = (weapon) => [
  `${capital(weapon.kind ?? 'storm')}, range ${weapon.minRange ? `${weapon.minRange} to ` : ''}${weapon.range}, ${count(weapon.shots, 'shot')} a turn, ${weapon.energy} power each`,
  `${weapon.shield || Math.round(weapon.armor * content.rules.shieldWear)} to shields, ${weapon.armor} to hull before armour${weapon.penetrating ? `, ${weapon.penetrating} more past shields` : ''}${weapon.ammo ? `, ${weapon.ammo} rounds` : ''}`,
].join(' · ');
const SKILL_HELP = { gunnery: 'Better aim.', handling: 'Cheaper walking, and harder to hit.', nerve: 'Better aim when reacting, and steadier when badly hurt.' };

/** options: { playBattle(setup, { saved, keep, tip, mealPay }) -> Promise<battle> }, where keep(battle) saves it, saved is one kept earlier, or null, tip is advice for a beginner, or null, and mealPay is what eating an enemy wreck brings for each point it cost. */
export function startCampaign(root, { playBattle = autoplayGently } = {}) {
  let state = null;
  let difficulty = 'normal';
  let tab = 'contracts';
  let machineId = null;
  let offerId = null;

  const words = () => story.factions[state.faction];
  const byId = (id) => rules.named.find((each) => each.id === id);
  const typeName = (id) => content.chassis[id].name;
  const store = () => {
    try { localStorage.setItem(SLOT, save(state)); } catch { /* Private windows may refuse; the game goes on unsaved. */ }
  };
  const stored = () => {
    try { return load(ctx, localStorage.getItem(SLOT)); } catch { return null; }
  };

  // The battle in progress is saved after every order, so reloading cannot take anything back.
  const keep = (mission, battle) => {
    try { localStorage.setItem(`${SLOT}-battle`, JSON.stringify({ mission, month: state.month, lost: state.lost, battle })); } catch { /* As above. */ }
  };
  const forgetBattle = () => {
    try { localStorage.removeItem(`${SLOT}-battle`); } catch { /* As above. */ }
  };
  const keptBattle = (mission) => {
    try {
      const kept = JSON.parse(localStorage.getItem(`${SLOT}-battle`));
      return kept?.mission === mission && kept.month === state.month && kept.lost === state.lost ? kept.battle : null;
    } catch { return null; }
  };

  function show(...nodes) {
    window.storm?.free(); // the picture behind the title, see title()
    window.storm = null;
    root.dataset.faction = state?.faction ?? '';
    root.replaceChildren(...nodes);
  }
  function notice(text, bad = false) {
    root.querySelector('.notice')?.remove();
    const node = h('div', { class: `notice${bad ? ' wrong' : ''}`, role: 'status' }, text);
    root.append(node);
    setTimeout(() => node.remove(), 3200);
  }
  function act(command) {
    const going = squadOf(ctx, state).map((machine) => machine.id);
    const result = order(ctx, state, command);
    if (result.ok) store();
    const { scrollY } = window;
    base();
    window.scrollTo(0, scrollY);
    if (!result.ok) notice(REASONS[result.reason] ?? 'Not possible now', true);
    else if (command.type === 'fit') {
      const left = state.machines.find((machine) => going.includes(machine.id) && !state.chosen.includes(machine.id));
      if (left) notice(`Your squad now exceeds your point limit. ${typeName(left.chassis)} ${left.number} stays behind.`);
    }
    return result;
  }

  // ---- Choosing a side

  function title() {
    state = null;
    const old = stored(), sky = h('canvas', { class: 'storm', 'aria-hidden': 'true' }), name = nameplate(), levels = Object.entries(rules.difficulties);
    // The lamp follows the pointer, then the keyboard, and otherwise stays with the saved campaign.
    const light = () => storm?.focus((page.querySelector('.side:hover') ?? page.querySelector('.side:focus-within'))?.dataset.faction ?? old?.faction ?? null);
    const note = h('span', { class: 'dim small' }), choices = levels.map(([id, level]) => h('button', { title: level.text, onclick: () => { difficulty = id; mark(); } }, level.name));
    const mark = () => { note.textContent = rules.difficulties[difficulty].text; choices.forEach((button, i) => { const on = levels[i][0] === difficulty; button.className = on ? 'on' : ''; button.setAttribute('aria-pressed', on); }); };
    const sides = Object.entries(story.factions).map(([id, side]) => {
      const mine = old?.faction === id;
      return h('section', { class: `side${mine ? ' saved' : ''}`, 'data-faction': id, onpointerenter: light, onpointerleave: light, onfocusin: light, onfocusout: light },
        h('div', { class: 'sign' }, emblem(id), h('h2', {}, side.name)), h('p', { class: 'read' }, side.motto), h('p', { class: 'pitch' }, side.pitch),
        mine ? h('p', { class: 'small' }, `Saved campaign · month ${old.month}, ${side.ranks[old.rank]}${old.difficulty ? `, ${rules.difficulties[old.difficulty].name.toLowerCase()}` : ''}${old.status === 'active' ? '' : `, ${old.status}`}`) : null,
        h('div', { class: 'row' },
          mine ? h('button', { class: 'main', onclick: () => { state = old; if (state.report) debrief(state.report); else if (state.pending) fight(pendingSetup(ctx, state)); else base(); } }, 'Continue') : null,
          old?.status === 'active' ? sure({}, mine ? 'Start over' : 'Start over as this side', `Erase month ${old.month} of ${mine ? 'this' : 'the saved'} campaign?`, () => begin(id)) : h('button', { class: old ? null : 'main', onclick: () => begin(id) }, 'Begin')));
    });
    const page = h('main', { class: 'title' }, sky,
      h('header', {}, h('h1', {}, h('span', { class: 'unseen' }, story.title), name), h('p', {}, 'The ore is alive, and the mines are waking it up.')),
      h('div', { class: 'sides' }, sides),
      h('div', { class: 'row levels' }, h('span', {}, 'Difficulty of a new campaign'), choices, note));
    mark();
    show(page);
    const place = () => {
      const from = sky.getBoundingClientRect(), box = (node) => { const r = node.getBoundingClientRect(); return { x: r.x - from.x, y: r.y - from.y, width: r.width, height: r.height }; };
      const [first, middle, third] = sides.map(box), across = third.x > first.x + 1, head = box(sky.nextSibling);
      return { name: box(name), middle: middle.x + middle.width / 2, feet: first.y - (across ? 6 : 26), apart: across ? middle.x - first.x : from.width / 3.1, room: first.y - head.y - head.height, dark: [first.y - 40, first.y + 150] };
    };
    try {
      storm = createStorm(sky, { base: new URL('../../../assets/title/', import.meta.url), place, lost: () => page.classList.remove('live') });
      light();
      storm.ready.then(() => page.classList.add('live'), (e) => console.warn(e));
    } catch (e) { console.warn(e); } // the page is complete without the picture
    window.storm = storm;
  }

  function begin(faction) {
    state = newCampaign(ctx, { faction, difficulty, seed: Math.floor(Math.random() * 2 ** 31) });
    tab = 'contracts';
    machineId = offerId = null;
    store();
    page(words().name, words().voice, words().intro, h('button', { class: 'main', onclick: base }, 'Begin'));
  }

  /** A page of speech with something to press below it. */
  function page(heading, voice, lines, ...below) {
    show(h('main', { class: 'page told' }, h('article', { class: 'plate scroll stack' },
      h('h2', {}, heading), voice && lines.length ? h('div', { class: 'small' }, h('b', { class: 'read' }, voice.name), h('span', { class: 'dim' }, `  ${voice.title}`)) : null,
      h('div', { class: 'speech serif' }, paragraphs(lines)), ...below)));
    window.scrollTo(0, 0);
  }

  // ---- The base

  function base() {
    if (state.status !== 'active') return ending();
    const rank = rankOf(ctx, state);
    const next = rules.ranks[state.rank + 1];
    const wages = state.pilots.reduce((all, pilot) => all + wageOf(ctx, state, pilot), 0);
    const dial = (label, value, title = null) => h('div', { title }, h('span', { class: 'dim small' }, label), h('span', { class: 'read' }, value));
    const tabs = { contracts: 'Contracts', machines: words().machines[0].toUpperCase() + words().machines.slice(1), pilots: words().pilots[0].toUpperCase() + words().pilots.slice(1), records: 'Records' };
    show(h('main', { class: 'page' },
      h('header', { class: 'plate top' },
        h('div', {}, h('h2', {}, words().base), h('div', { class: 'dim' }, `${words().ranks[state.rank]}${next ? `, ${next.merit - state.merit} more merit to reach ${words().ranks[state.rank + 1]}` : ''}`)),
        h('div', { class: 'dials' }, dial('Month', state.month), dial(capital(words().money), number(state.credits), `${words().idle.why} Each time you go on a mission or wait a month, you lose half of whatever you have above ${number(idleLimit(ctx, state))}. That limit grows with your rank.`), dial(`Next ${words().bills.replace(/s$/, '').toLowerCase()}`, number(monthlyBill(ctx, state)), `${rules.rent} for ${words().base}, ${number(wages)} for your ${words().pilots}, ${number(monthlyBill(ctx, state) - rules.rent - wages)} for the upkeep of your ${words().machines}`), dial('Squad points', `${number(squadOf(ctx, state).reduce((all, each) => all + pointsOf(ctx, each), 0))} / ${rank.points}`))),
      h('nav', {}, Object.entries(tabs).map(([id, label]) => h('button', { class: tab === id ? 'on' : null, onclick: () => { tab = id; base(); } }, label)), h('button', { onclick: title }, 'Leave')),
      { contracts, machines, pilots, records }[tab]()));
    return undefined;
  }

  const goalText = (offer) => {
    const { ore, lift } = oreGoal(ctx, state, offer);
    const numbers = { rounds: rules.goals.survive[offer.size], sites: rules.goals.recon[offer.size], hold: rules.goals.seam[offer.size], ore, lift };
    return story.goals[offer.type].replace(/{(\w+)}/g, (_, name) => numbers[name]);
  };
  function wordsFor(offer) {
    if (offer.story) {
      const mission = story.missions[offer.id];
      return { title: mission.title, place: mission.place, lines: mission[state.faction].briefing };
    }
    const kind = story.contracts[offer.type];
    const place = story.places[offer.words % story.places.length];
    const line = kind[state.faction][offer.words % kind[state.faction].length].replaceAll('{place}', place).replaceAll('{foe}', story.factions[offer.foe].name.replace(/^The /, 'the '));
    return { title: kind.titles[offer.words % kind.titles.length], place: place[0].toUpperCase() + place.slice(1), lines: [line[0].toUpperCase() + line.slice(1)] };
  }

  function contracts() {
    const offer = state.offers.find((each) => each.id === offerId) ?? state.offers[0];
    const about = wordsFor(offer);
    const squad = squadOf(ctx, state);
    const problem = squadProblem(ctx, state);
    const strength = Math.round(squad.reduce((all, each) => all + pointsOf(ctx, each) * each.structure, 0));
    const chapter = rules.story[state.chapter];
    const { eats } = rules.factions[state.faction];
    const { now, later, round } = wavesOf(ctx, state, offer);
    const idle = idleLoss(ctx, state);
    return h('div', { class: 'split' },
      h('div', { class: 'stack' },
        state.offers.map((each) => h('button', { class: `item${each === offer ? ' on' : ''}${each.story ? ' story' : ''}`, onclick: () => { offerId = each.id; base(); } },
          h('span', { class: 'row apart' }, h('b', {}, wordsFor(each).title), h('span', { class: 'read' }, number(each.pay))),
          h('span', { class: 'small dim' }, each.story ? `${story.acts[chapter.act].title}, ${each.months} mo.` : `${story.risks[each.risk]} risk, ${each.months} mo., expires in ${each.until - state.month} mo.`))),
        chapter && !state.offers.some((each) => each.story) ? h('p', { class: 'dim small' }, `The next story mission unlocks when you reach ${words().ranks[chapter.rank]}. Win contracts to earn merit.`) : null,
        h('button', { onclick: () => { const { months } = act({ type: 'wait' }); if (months?.reprieve && state.status === 'active') relief(); else if (months) monthNotice(months); } }, words().wait)),
      h('article', { class: 'plate stack' },
        h('div', {}, h('h2', {}, about.title), h('div', { class: 'dim' }, about.place)),
        h('div', { class: 'speech serif' }, paragraphs(about.lines)),
        h('table', {},
          [['Goal', goalText(offer)], ['Against', `${story.factions[offer.foe].name}, about ${later ? `${now} points, and reinforcements of about ${later} points in round ${round}. You can also win by destroying every enemy, but only once those have arrived.` : `${foePoints(ctx, state, offer)} points.`}`], ['You send', squad.length ? `${squad.length} ${squad.length === 1 ? words().machine : words().machines}, about ${strength} points after damage. You may send up to ${unitLimit(ctx, state)}.` : 'Nobody yet'], ['Pay', `${number(offer.pay)} ${words().money} and ${offer.merit} merit. Takes ${offer.months} ${offer.months === 1 ? 'month' : 'months'}. If you fail, you are still paid up to ${number(offer.pay * rules.contracts.lostShare)} for the enemies you destroy.`], ...(eats ? [['Wrecks', `About ${number((now + later) * eats.fresh)} ${words().money} if beasts eat them all during the battle. Those left over bring less than half as much, and only if you win.`]] : [])]
            .map(([name, value]) => h('tr', {}, h('th', {}, name), h('td', {}, value)))),
        h('div', { class: 'row' }, h('button', { class: 'main', disabled: Boolean(problem), onclick: () => depart(offer.id) }, 'Go'), problem ? h('span', { class: 'bad' }, REASONS[problem]) : null),
        idle ? h('p', { class: 'small bad' }, `${words().idle.why} If you go now or wait, you lose ${number(idle)} ${words().money}. Whatever you spend first is safe, and so are the last ${number(idleLimit(ctx, state))}.`) : null));
  }

  function monthNotice({ costs, unpaid, retired, idle }) {
    const parts = [`${words().bills}: ${number(costs)} ${words().money}.`];
    if (idle) parts.push(`${words().idle.label}: ${number(idle)}.`);
    if (unpaid) parts.push(`You couldn’t pay for everything, so your ${words().pilots} lost nerve.`);
    if (retired.length) parts.push(`${retired.join(', ')}: ${words().retired}`);
    notice(parts.join(' '));
  }

  function machines() {
    const machine = state.machines.find((each) => each.id === machineId) ?? state.machines[0];
    return h('div', { class: 'stack' },
      machine ? h('div', { class: 'split' },
        h('div', { class: 'stack' }, state.machines.map((each) => h('button', { class: `item${each === machine ? ' on' : ''}`, onclick: () => { machineId = each.id; base(); } },
          h('span', { class: 'row apart' }, h('b', {}, `${typeName(each.chassis)} ${each.number}`), h('span', { class: state.chosen.includes(each.id) ? 'read small' : 'dim small' }, state.chosen.includes(each.id) ? 'In squad' : 'At base')),
          bar(each.structure), h('span', { class: 'small dim' }, state.pilots.find((pilot) => pilot.id === each.pilot)?.name ?? `No ${words().pilot}`)))),
        fitting(machine)) : h('p', {}, `You have no ${words().machines}. Get one below.`),
      h('section', { class: 'plate stack' }, h('h3', {}, state.faction === 'hive' ? 'Grow another' : 'Get another'),
        h('p', { class: 'dim small' }, `If you ${words().growth ? 'eat' : 'sell'} an undamaged ${words().machine}, you get back ${rules.factions[state.faction].scrap === 1 ? 'what it cost' : `${Math.round(100 * rules.factions[state.faction].scrap)}% of what it cost`}.`),
        h('div', { class: 'cards' }, chassisFor(ctx, state.faction).map((type) => {
          const locked = unlockRank(ctx, type.id) > state.rank;
          const price = buyPrice(ctx, state, type.id);
          const stats = figures(statsOf(content, type.id, [], null));
          return h('div', { class: `card${locked ? ' locked' : ''}` }, h('b', {}, type.name), h('span', { class: 'small dim' }, `${type.cost} points, mounts ${type.mounts.join(' + ')}, ${count(type.slots, 'slot')}`), h('span', { class: 'small' }, story.roles[type.id]),
            h('span', { class: 'small dim' }, `${words().growth ? 'Body' : 'Hull'} ${number(stats.structure)}${stats.shield ? `, ${state.faction === 'imperion' ? 'Eye' : 'shield'} ${number(stats.shield)}` : ''}, ${words().growth ? 'hide' : 'armour'} ${stats.armour}, power ${number(stats.power)}, ${number(stats.move)} to walk a hex`),
            locked ? h('span', { class: 'small' }, `From ${words().ranks[unlockRank(ctx, type.id)]}`)
              : h('button', { disabled: price > state.credits, onclick: () => { const { machine: id } = act({ type: 'buy', chassis: type.id }); if (id) { machineId = id; base(); } } }, `${number(price)} ${words().money}`));
        }))));
  }

  function costText(machine, gear) {
    const { credits, growth } = changeCost(ctx, state, machine, gear);
    if (growth) return `${growth} growth`;
    if (words().growth && !credits && gear.devices.length < machine.devices.length) return 'its growth is lost';
    if (!credits) return 'free';
    return credits > 0 ? `${number(credits)}` : `returns ${number(-credits)}`;
  }

  /** Mends as much as there is money for, and says how much that is. */
  function repairButton(machine) {
    const price = repairPrice(ctx, state, machine), paid = Math.min(state.credits, price);
    const to = Math.floor(100 * (machine.structure + (1 - machine.structure) * paid / price));
    return h('button', { disabled: paid < 1, onclick: () => act({ type: 'repair', machine: machine.id }) }, `${words().growth ? 'Heal' : 'Repair'}${paid < price ? ` to ${to}%` : ''} (${number(paid)})`);
  }

  function fitting(machine) {
    const type = content.chassis[machine.chassis];
    const pilot = state.pilots.find((each) => each.id === machine.pilot);
    const stats = figures(statsOf(content, machine.chassis, machine.devices, pilot));
    const going = state.chosen.includes(machine.id);
    const locks = (id) => unlockRank(ctx, id) > state.rank;
    const mounts = type.mounts.map((size, mount) => {
      const now = machine.weapons[mount] ?? null;
      const with_ = (id) => type.mounts.map((_, i) => (i === mount ? id : machine.weapons[i] ?? null));
      const options = [h('option', { value: '', selected: !now }, `Empty${now ? ` (${costText(machine, { weapons: with_(null), devices: machine.devices })})` : ''}`),
        ...weaponsFor(ctx, state, machine.chassis, mount).map((weapon) => h('option', { value: weapon.id, selected: weapon.id === now, disabled: locks(weapon.id) && weapon.id !== now },
          `${weapon.name}${weapon.id === now ? '' : locks(weapon.id) ? ` (from ${words().ranks[unlockRank(ctx, weapon.id)]})` : ` (${costText(machine, { weapons: with_(weapon.id), devices: machine.devices })})`}`))];
      return h('label', { class: 'fit' }, h('span', { class: 'dim' }, `Size ${size} mount`), h('span', { class: 'stack tight' }, h('select', { onchange: (event) => act({ type: 'fit', machine: machine.id, weapons: with_(event.target.value || null) }) }, options),
        now ? h('span', { class: 'small dim' }, weaponText(content.weapons[now])) : null,
        now && locks(now) ? h('span', { class: 'small bad' }, `If you take this off, you can’t get another until you are ${words().ranks[unlockRank(ctx, now)]}.`) : null));
    });
    const devices = devicesFor(ctx, state, machine.chassis).map((device) => {
      const has = machine.devices.includes(device.id);
      const after = has ? machine.devices.filter((id) => id !== device.id) : [...machine.devices, device.id];
      const full = !has && machine.devices.length >= type.slots;
      return h('div', { class: `card${locks(device.id) && !has ? ' locked' : ''}` }, h('b', { class: has ? 'read' : null }, device.name), h('span', { class: 'small' }, device.text), h('span', { class: 'small dim' }, `${device.cost} squad points`), device.only ? h('span', { class: 'small dim' }, `Only for the ${type.name}`) : null,
        h('button', { disabled: full || (locks(device.id) && !has), onclick: () => act({ type: 'fit', machine: machine.id, devices: after }) },
          has ? `Take off (${costText(machine, { weapons: machine.weapons, devices: after })})` : locks(device.id) ? `From ${words().ranks[unlockRank(ctx, device.id)]}` : full ? 'No free slot' : `Add (${costText(machine, { weapons: machine.weapons, devices: after })})`));
    });
    return h('article', { class: 'plate stack' },
      h('div', { class: 'row apart' }, h('div', {}, h('h2', {}, `${type.name} ${machine.number}`), h('span', { class: 'dim small' }, `${pointsOf(ctx, machine)} points, ${count(machine.missions, 'mission')}, ${count(machine.kills, 'kill')}${words().growth ? `, ${machine.growth} ${words().growth}` : ''}`)),
        h('div', { class: 'row' },
          h('button', { class: going ? null : 'main', onclick: () => act({ type: 'choose', machine: machine.id, on: !going }) }, going ? 'Leave behind' : 'Send on the mission'),
          machine.structure < 1 ? repairButton(machine) : null,
          sure({}, `${words().growth ? 'Eat it' : 'Sell'} (${number(sellPrice(ctx, state, machine))})`, `${words().growth ? 'Eat' : 'Sell'} ${type.name} ${machine.number}?`, () => act({ type: 'sell', machine: machine.id })))),
      bar(machine.structure), h('span', { class: 'small dim' }, `${Math.round(machine.structure * 100)}% ${words().growth ? 'body' : 'hull'} remaining`),
      h('div', { class: 'cards' }, STATS.filter(([id]) => stats[id]).map(([id, ...labels]) => h('div', { class: 'card' }, h('span', { class: 'dim small' }, labels[0][state.faction] ?? labels.at(-1)), h('span', { class: 'read' }, typeof stats[id] === 'string' ? stats[id] : number(stats[id]))))),
      h('label', { class: 'fit' }, h('span', { class: 'dim' }, capital(words().pilot)), h('select', { onchange: (event) => act({ type: 'assign', machine: machine.id, pilot: event.target.value || null }) },
        h('option', { value: '', selected: !pilot }, 'Nobody'), state.pilots.map((each) => h('option', { value: each.id, selected: each === pilot }, `${each.name} (${SKILLS.map((skill) => Math.round(each[skill])).join(', ')})${state.machines.some((other) => other.pilot === each.id && other !== machine) ? ', already assigned' : ''}`)))),
      h('h3', {}, words().gear), mounts, h('div', { class: 'cards' }, devices));
  }

  function skills(pilot, trainable) {
    return h('table', { class: 'small' }, SKILLS.map((skill) => {
      const price = trainable ? trainPrice(ctx, pilot, skill) : null;
      return h('tr', { title: SKILL_HELP[skill] }, h('th', {}, capital(skill)), h('td', { class: 'read' }, `${Math.round(pilot[skill])}`), h('td', { class: 'dim' }, `max ${Math.round(pilot.cap[skill])}`),
        h('td', { class: 'num' }, price === null ? '' : h('button', { disabled: price > state.credits, onclick: () => act({ type: 'train', pilot: pilot.id, skill }) }, `Train to ${Math.round(trained(ctx, pilot, skill))} (${price})`)));
    }));
  }

  function pilotCard(pilot, ...below) {
    const named = pilot.named && story.named[pilot.named];
    const trait = named ? named.trait : story.traits[pilot.trait];
    const later = named?.later.filter((line) => line.chapter <= state.chapter).at(-1);
    const about = [h('b', { class: named ? 'read' : null }, pilot.name), h('span', { class: 'small dim' }, named ? named.title : pilot.job),
      named ? h('p', { class: 'small' }, named.history) : h('span', { class: 'small' }, pilot.saying, pilot.heirOf ? h('span', { class: 'dim' }, ` (Inherited from ${pilot.heirOf})`) : null),
      later ? h('p', { class: 'serif' }, state.faction === 'hive' && pilot.named !== 'the_miners' ? later.line : `“${later.line}”`) : null,
      trait ? h('span', { class: 'small' }, h('b', {}, `${trait.name}: `), trait.text) : null,
      named ? h('span', { class: 'small dim' }, `Fights best in a ${typeName(byId(pilot.named).chassis)}`) : null,
      h('span', { class: 'small dim' }, `Month ${pilot.age} of about ${pilot.span}. Costs ${wageOf(ctx, state, pilot)} ${words().money} a month. ${count(pilot.missions, 'mission')}, ${count(pilot.kills, 'kill')}.`), ...below];
    return named ? h('div', { class: 'card named' }, portrait(pilot.named, state.faction), h('div', {}, about)) : h('div', { class: 'card' }, trace(pilot.name, state.faction), about);
  }

  function pilots() {
    return h('div', { class: 'stack' }, h('p', { class: 'dim' }, words().pilotsIntro),
      h('p', { class: 'dim small' }, SKILLS.map((skill) => `${capital(skill)}: ${SKILL_HELP[skill][0].toLowerCase()}${SKILL_HELP[skill].slice(1)}`).join(' ')),
      h('div', { class: 'cards wide' }, [...state.pilots].sort((a, b) => Boolean(b.named) - Boolean(a.named)).map((pilot) => pilotCard(pilot, skills(pilot, true),
        h('div', { class: 'row apart small' }, h('span', { class: 'dim' }, state.machines.filter((each) => each.pilot === pilot.id).map((each) => `In ${typeName(each.chassis)} ${each.number}`)[0] ?? 'Unassigned'),
          pilot.named ? null : sure({}, 'Let go', `Let ${pilot.name} go?`, () => act({ type: 'dismiss', pilot: pilot.id })))))),
      h('h3', {}, 'Available'),
      h('div', { class: 'cards wide' }, state.recruits.map((pilot) => pilotCard(pilot, skills(pilot, false), h('button', { disabled: pilot.price > state.credits, onclick: () => act({ type: 'hire', pilot: pilot.id }) }, `${words().hire} (${pilot.price})`)))));
  }

  function records() {
    const causes = { battle: 'Lost in battle', age: words().retired, left: 'Let go' };
    return h('div', { class: 'plate stack' }, h('p', {}, `${count(state.won, 'mission')} won and ${state.lost} lost.`), h('h3', {}, `Former ${words().pilots}`),
      state.fallen.length ? h('table', {}, h('tr', {}, ['Month', 'Name', 'Missions', 'Kills', ''].map((label) => h('th', {}, label))),
        [...state.fallen].reverse().map((each) => h('tr', {}, h('td', {}, String(each.month)), h('td', { class: each.named ? 'read' : null }, each.name), h('td', {}, String(each.missions)), h('td', {}, String(each.kills)), h('td', { class: 'dim small' }, causes[each.cause])))) : h('p', { class: 'dim' }, 'Nobody yet.'));
  }

  // ---- Out and back

  function depart(id) {
    const result = embark(ctx, state, id);
    if (!result.ok) return notice(REASONS[result.reason], true);
    forgetBattle();
    store();
    return fight(result.setup);
  }

  async function fight(setup) {
    const here = state;
    page('In the field', null, ['Waiting for word.']);
    let battle;
    try {
      battle = await playBattle(setup, { saved: keptBattle(here.pending), keep: (now) => keep(here.pending, now), tip: words().tips[state.won + state.lost] ?? null, mealPay: rules.factions[state.faction].eats?.fresh ?? 0 });
    } catch (error) {
      console.error(error);
      page('Battle interrupted', null, ['The mission is still active. You can try the battle again.'], h('button', { class: 'main', onclick: () => fight(pendingSetup(ctx, here)) }, 'Try again'), h('button', { onclick: title }, 'Leave'));
      return;
    }
    if (state !== here) return;
    const report = settle(ctx, state, battle);
    offerId = null;
    // Kept until it has been read, so that reloading does not skip it.
    state.report = report;
    store();
    forgetBattle();
    debrief(report);
  }

  /** What a new rank opens up. */
  function news(rank) {
    const from = (list) => list.filter((each) => unlockRank(ctx, each.id) === rank);
    const mounted = chassisFor(ctx, state.faction).map((type) => type.id);
    const names = [...from(chassisFor(ctx, state.faction)), ...from(Object.values(content.weapons)).filter((weapon) => weapon.faction === state.faction && (!weapon.only || mounted.includes(weapon.only))), ...from(Object.values(content.devices)).filter((device) => device.faction === state.faction && (!device.only || mounted.includes(device.only)))].map((each) => each.name);
    return names.length ? `You can now get: ${names.join(', ')}.` : '';
  }

  function debrief(report) {
    const { offer, won } = report;
    const lines = offer.story ? story.missions[offer.id][state.faction][won ? 'won' : 'lost'] : [];
    const fates = { home: 'Home', rescued: 'Pulled out alive', dead: 'Dead' };
    const why = { gone: 'You had nobody left on the field.', seam: `The enemy held the seam long enough to score ${report.hold ?? content.rules.seamWin} points.`, time: 'Time ran out before the task was done.' };
    const dead = report.machines.filter((line) => line.fate === 'dead');
    const money = [['Pay', report.pay], ['For enemies destroyed', report.bounty], ['Wrecks eaten in battle', report.eaten], ['Scraps eaten afterwards', report.scraps], ['Scavenger bonus', report.bonus], [words().idle.label, -(report.idle ?? 0)], [words().bills, -(report.months?.costs ?? 0)], ['Fresh start', report.months?.granted]].filter(([, value]) => value);
    const total = money.reduce((all, [, value]) => all + value, 0);
    const next = rules.ranks[state.rank + 1];
    const joined = report.joined && story.named[report.joined];
    page(`${wordsFor(offer).title}: ${won ? 'done' : 'failed'}`, words().voice, lines,
      report.cause ? h('p', { class: 'bad' }, why[report.cause]) : null,
      h('table', {}, h('tr', {}, ['', capital(words().pilot), '', 'Kills', words().growth ? 'Body' : 'Hull'].map((label) => h('th', {}, label))), report.machines.map((line) => h('tr', {}, h('td', {}, `${typeName(line.chassis)} ${line.number}`), h('td', { class: line.named ? 'read' : null }, line.pilot),
        h('td', { class: line.fate === 'dead' ? 'bad' : null }, line.left ? 'Retreated' : fates[line.fate]), h('td', {}, String(line.kills)), h('td', {}, line.fate !== 'home' && !line.wreck ? 'Wreck left behind' : line.wreck ? 'Dragged home' : `${Math.round(line.after * 100)}%`)))),
      dead.filter((line) => !line.named).map((line) => h('div', { class: 'grave' }, h('b', {}, line.pilot), h('span', { class: 'dim small' }, line.job), h('p', { class: 'serif' }, line.saying))),
      dead.filter((line) => line.named).map((line) => h('div', { class: 'last' }, portrait(line.named, state.faction), h('p', { class: 'serif' }, `${line.pilot}: “${story.named[line.named].barks.death}”`))),
      h('table', {}, money.map(([label, value]) => h('tr', {}, h('th', {}, label), h('td', { class: `num ${value < 0 ? 'bad' : 'read'}` }, number(value)))),
        h('tr', { class: 'total' }, h('th', {}, `${capital(words().money)} now ${number(state.credits)}`), h('td', { class: `num ${total < 0 ? 'bad' : 'read'}` }, `${total < 0 ? '' : '+'}${number(total)}`))),
      won ? h('p', { class: 'dim' }, `You earned ${offer.merit} merit.${next && report.promoted === null ? ` ${next.merit - state.merit} more to reach ${words().ranks[state.rank + 1]}.` : ''}`) : null,
      report.months?.unpaid ? h('p', { class: 'bad' }, `You couldn’t pay for everything, so your ${words().pilots} lost nerve.`) : null,
      report.months?.retired.length ? h('p', {}, `${report.months.retired.join(', ')}. ${words().retired}`) : null,
      report.promoted !== null ? h('p', { class: 'good' }, `You are now ${words().ranks[report.promoted]}. ${news(report.promoted)}`) : null,
      joined ? h('div', { class: 'card named' }, portrait(report.joined, state.faction), h('div', {}, h('b', { class: 'read' }, `${joined.name} joins you`), h('span', { class: 'dim small' }, joined.title), h('p', {}, joined.history))) : null,
      h('button', { class: 'main', onclick: () => { delete state.report; store(); if (report.months?.reprieve && state.status === 'active') relief(); else base(); } }, state.status === 'active' ? 'Return' : 'Go on'));
  }

  /** The company had nothing left to send, and starts over with what it is given. */
  function relief() {
    page('A new squad', null, [`You had nothing left to send. You have been given ${count(state.machines.length, words().machine)} and ${number(rules.reprieveCredits)} ${words().money} to start again.`,
      state.reprieves ? 'This can happen once more. After that, a company with nothing left is finished.' : 'This was the last time. If you have nothing left to send again, the campaign is lost.'],
    h('button', { class: 'main', onclick: base }, 'Go on'));
  }

  function ending() {
    const won = state.status === 'won';
    page(won ? 'Campaign won' : 'Campaign lost', words().voice, words().ending[won ? 'won' : 'lost'],
      h('p', { class: 'dim' }, `${count(state.month, 'month')}, ${count(state.won, 'mission')} won, ${state.lost} lost, ${state.fallen.filter((each) => each.cause === 'battle').length} dead in battle.`),
      h('button', { class: 'main', onclick: title }, 'Begin again'));
  }

  title();
  // For browser checks.
  window.campaign = { get state() { return state; } };
}

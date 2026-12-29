// The campaign screens. They read the campaign state and change it only through orders. All story text comes from src/data/story.js.
import { autoplayGently } from './autoplay.js';
import { emblem, nameplate } from './marks.js';
import { createMechs } from './mechs.js';
import { bar, capital, count, h, livePortrait, number, paragraphs, portrait, shot, sure, tile } from './parts.js';
import { createPilots } from './pilots.js';
import { createSaves } from './saves.js';
import { helpButton } from '../help.js';
import { createStorm } from '../../art/title/storm.js';
import { chassisFor, pointsOf, rankOf, unlockRank } from '../../campaign/gear.js';
import { foePoints, oreGoal, wavesOf } from '../../campaign/missions.js';
import { wageOf } from '../../campaign/pilots.js';
import { embark, idleLimit, idleLoss, load, monthlyBill, newCampaign, order, pendingSetup, save, settle, squadOf, squadProblem, unitLimit } from '../../campaign/state.js';
import { content } from '../../data/index.js';
import { campaign as rules } from '../../data/campaign.js';
import { story } from '../../data/story.js';

const ctx = { content, rules, story };
const REASONS = {
  no_credits: 'You can’t afford that', no_growth: 'This beast needs more growth', no_room: 'There is no room', locked: 'Your rank does not allow that yet', no_pilot: 'Nobody is assigned to it yet',
  too_many: 'Too many machines for your rank. Leave one behind', too_heavy: 'Too many points for your rank. Leave one behind or send lighter ones', empty_squad: 'Pick at least one machine to send', unarmed: 'It needs at least one weapon',
  twice: 'It already has one of those', nothing_to_do: 'Nothing to improve', would_strand: 'You’d have no way to field a squad', no_fit: 'That does not fit',
};

/** options: { playBattle(setup, { saved, keep, tip, task, mealPay, menu }) -> Promise<battle> }, where keep(battle) saves it, saved is one kept earlier, or null, tip is advice for a beginner, or null, task says in full what the mission asks, and mealPay is what eating an enemy wreck brings for each point it cost, and menu() gives back a way to the title, or null while the battle as it stands is not saved. */
export function startCampaign(root, { playBattle = autoplayGently } = {}) {
  const saves = createSaves((text) => load(ctx, text));
  let state = null;
  let slot = null; // where this campaign is saved
  let difficulty = 'normal';
  let tab = 'contracts';
  let offerId = null;

  const words = () => story.factions[state.faction];
  const typeName = (id) => content.chassis[id].name;
  const store = () => { state.savedAt = Date.now(); return saves.put(slot, save(state)); };

  // The battle in progress is saved after every order, so reloading cannot take anything back.
  const keep = (id, mission, { month, lost }, battle, marks) => saves.putBattle(id, { mission, month, lost, battle, marks });
  const keptBattle = (mission) => {
    const kept = saves.battle(slot);
    return kept?.mission === mission && kept.month === state.month && kept.lost === state.lost ? kept : null;
  };

  function show(...nodes) {
    window.storm?.free(); // the picture behind the title, see title()
    window.storm = null;
    root.dataset.faction = state?.faction ?? '';
    root.replaceChildren(...nodes);
    // On a phone the pictures to pick from stand in one line that scrolls. Keep the chosen one in sight.
    for (const chosen of root.querySelectorAll('.strip > .on')) chosen.parentNode.scrollLeft = chosen.offsetLeft - chosen.parentNode.offsetLeft - (chosen.parentNode.clientWidth - chosen.offsetWidth) / 2;
  }
  function notice(text, bad = false) {
    root.querySelector('.notice')?.remove();
    const node = h('div', { class: `notice${bad ? ' wrong' : ''}`, role: 'status' }, text);
    root.append(node);
    setTimeout(() => node.remove(), bad ? 5000 : 3200);
  }
  /** Draws the base again and gives the keyboard back its place: `focus`, a selector, or else the same button as before. */
  function redraw(focus = null) {
    const nameOf = (node) => node.dataset.place ?? node.textContent, before = root.contains(document.activeElement) ? nameOf(document.activeElement) : null;
    base();
    const next = focus ? root.querySelector(focus) : [...root.querySelectorAll('button')].find((node) => nameOf(node) === before);
    next?.focus({ preventScroll: true });
  }
  /** Gives an order and draws the screen again. `then(result)` runs in between if it was carried out, and may say what to focus. */
  function act(command, then = null) {
    const going = squadOf(ctx, state).map((machine) => machine.id);
    const result = order(ctx, state, command);
    const focus = result.ok ? then?.(result) : null;
    if (result.ok) store();
    const { scrollY } = window;
    redraw(focus);
    window.scrollTo(0, scrollY);
    if (!result.ok) notice(REASONS[result.reason] ?? 'Not possible now', true);
    else if (command.type === 'fit') {
      const left = state.machines.find((machine) => going.includes(machine.id) && !state.chosen.includes(machine.id));
      if (left) notice(`Your squad now exceeds your point limit. ${typeName(left.chassis)} ${left.number} stays behind.`);
    }
    return result;
  }

  // ---- The title: go on, begin, or pick a saved campaign

  function title() {
    state = slot = null;
    menus();
    const sky = h('canvas', { class: 'storm', 'aria-hidden': 'true' }), name = nameplate(), deck = h('div', { class: 'deck', tabindex: '-1' });
    let storm = null, last = null;
    // The lamp follows the pointer, then the keyboard, and otherwise stays with the campaign that Continue opens.
    const light = () => storm?.focus((deck.querySelector('[data-faction]:hover') ?? deck.querySelector('[data-faction]:focus-within'))?.dataset.faction ?? last);
    for (const event of ['pointerover', 'pointerleave', 'focusin', 'focusout']) deck.addEventListener(event, () => light());
    const view = (kind, side, ...nodes) => {
      last = side;
      deck.dataset.view = kind;
      deck.replaceChildren(...nodes.filter(Boolean));
      if (!deck.isConnected) return;
      deck.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      light();
    };
    const back = () => h('button', { class: 'back', onclick: front }, 'Back');
    function front() {
      const all = saves.list(), latest = all.find((each) => each.state.status === 'active');
      if (!all.length) return choose();
      return view('front', latest?.state.faction ?? null,
        latest ? h('button', { class: 'main', onclick: () => resume(latest) }, 'Continue', h('span', { class: 'small' }, `${story.factions[latest.state.faction].name}, month ${latest.state.month}`)) : null,
        h('button', { class: latest ? null : 'main', onclick: choose }, 'New game'), h('button', { onclick: pick }, 'Load game'));
    }
    function choose() {
      const levels = Object.entries(rules.difficulties);
      const choices = levels.map(([id, level]) => h('button', { title: level.text, onclick: () => { difficulty = id; mark(); } }, level.name));
      const mark = () => { choices.forEach((button, i) => { const on = levels[i][0] === difficulty; button.className = on ? 'on' : ''; button.setAttribute('aria-pressed', on); }); };
      mark();
      view('new', null,
        h('div', { class: 'sides' }, Object.entries(story.factions).map(([id, side]) => h('section', { class: 'side', 'data-faction': id },
          h('div', { class: 'sign' }, emblem(id), h('h2', {}, side.name), helpButton(side.name, [[null, side.pitch]])), h('p', { class: 'read' }, side.motto),
          h('div', { class: 'row' }, h('button', { class: 'main', onclick: () => begin(id) }, 'Begin'))))),
        h('div', { class: 'row levels' }, saves.list().length ? back() : null, choices, helpButton('Difficulty', [[null, ...levels.map(([, level]) => [`${level.name}.`, level.text])]])));
    }
    function pick() {
      const all = saves.list();
      if (!all.length) return choose();
      return view('load', null, h('div', { class: 'saves' }, all.map((each) => {
        const { faction, month, rank, difficulty: level, status, pending, savedAt } = each.state, side = story.factions[faction];
        const about = [`Month ${month}`, side.ranks[rank], level && rules.difficulties[level].name, status !== 'active' ? capital(status) : pending ? 'In battle' : null];
        return h('div', { class: 'save', 'data-faction': faction },
          h('button', { onclick: () => resume(each) }, emblem(faction), h('span', {}, h('b', {}, side.name), h('span', { class: 'small' }, about.filter(Boolean).join(' · '))),
            savedAt ? h('span', { class: 'small dim' }, new Date(savedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) : null),
          sure({ class: 'drop' }, 'Delete', 'Delete it?', () => { saves.remove(each.id); pick(); }));
      })), h('div', { class: 'row levels' }, back()));
    }
    const page = h('main', { class: 'title' }, sky,
      h('header', {}, h('h1', {}, h('span', { class: 'unseen' }, story.title), name), h('p', {}, 'The ore is alive, and the mines are waking it up.')), deck);
    front();
    show(page);
    const place = () => {
      const from = sky.getBoundingClientRect(), box = (node) => { const r = node.getBoundingClientRect(); return { x: r.x - from.x, y: r.y - from.y, width: r.width, height: r.height }; };
      // The machines stand above their own sides where those are next to each other, and in the same places above anything else.
      const [first, second] = [...deck.querySelectorAll('.side')].map(box), head = box(sky.nextSibling), top = (first ?? box(deck)).y, tall = innerWidth <= 560 || (innerWidth <= 900 && innerHeight >= innerWidth);
      return { name: box(name), middle: from.width / 2, feet: top - (tall ? 26 : 6) + (from.height < 500 ? 34 : 0), apart: tall ? from.width / 3.1 : first ? second.x - first.x : Math.min(from.width * 0.31, from.height < 500 ? 380 : 620), room: top - head.y - head.height, dark: [top - 40, top + 150] };
    };
    try {
      storm = createStorm(sky, { base: new URL('../../../assets/title/', import.meta.url), place, lost: () => page.classList.remove('live') });
      light();
      storm.ready.then(() => page.classList.add('live'), (e) => console.warn(e));
    } catch (e) { console.warn(e); } // the page is complete without the picture
    window.storm = storm;
  }

  function resume({ id }) {
    // Read again, because another tab may have played on or deleted it since the menu was drawn.
    const found = saves.get(id);
    if (!found) return title();
    [slot, state] = [id, found];
    tab = 'contracts';
    offerId = null;
    store(); // so that it is now the one played last
    if (state.report) return debrief(state.report);
    return state.pending ? fight(pendingSetup(ctx, state)) : base();
  }

  function begin(faction) {
    slot = saves.fresh();
    state = newCampaign(ctx, { faction, difficulty, seed: Math.floor(Math.random() * 2 ** 31) });
    tab = 'contracts';
    offerId = null;
    store();
    page(words().name, words().voice, words().intro, h('button', { class: 'main', onclick: base }, 'Begin'));
    root.querySelector('.told').prepend(h('div', { class: 'behind', 'aria-hidden': 'true' }, shot(chassisFor(ctx, faction).at(-1), false)));
  }

  /** A page of speech with something to press below it. */
  function page(heading, voice, lines, ...below) {
    show(h('main', { class: 'page told' }, h('article', { class: 'plate scroll stack' },
      h('h2', {}, heading), voice && lines.length ? h('div', { class: 'small' }, h('b', { class: 'read' }, voice.name), h('span', { class: 'dim' }, `  ${voice.title}`)) : null,
      h('div', { class: 'speech serif' }, paragraphs(lines)), ...below)));
    window.scrollTo(0, 0);
  }

  // ---- The base

  const ui = { ctx, act, words, get state() { return state; }, reason: (id) => REASONS[id], draw: redraw, go: (to) => { tab = to; redraw(); window.scrollTo(0, 0); }, openPilot: (id) => pilots.open(id) };
  let mechs, pilots; // made afresh for each campaign, since what was chosen in one means nothing in another
  function menus() {
    mechs = createMechs(ui);
    pilots = createPilots(ui, mechs);
  }

  function base() {
    if (state.status !== 'active') return ending();
    const rank = rankOf(ctx, state);
    const next = rules.ranks[state.rank + 1];
    const wages = state.pilots.reduce((all, pilot) => all + wageOf(ctx, state, pilot), 0);
    const dial = (label, value) => h('div', {}, h('span', { class: 'dim small' }, label), h('span', { class: 'read' }, value));
    const bill = words().bills.replace(/s$/, '').toLowerCase();
    const tabs = [['contracts', 'Contracts'], ['machines', capital(words().machines), 'mechs'], ['pilots', capital(words().pilots), 'pilots'], ['records', 'Records']];
    show(h('main', { class: 'page' },
      h('header', { class: 'plate top' },
        h('div', {}, h('h2', {}, words().base), h('div', { class: 'dim' }, `${words().ranks[state.rank]}${next ? ` · ${state.merit} / ${next.merit} merit` : ''}`)),
        h('div', { class: 'dials' }, dial('Month', state.month), dial(capital(words().money), number(state.credits)), dial(`Next ${bill}`, number(monthlyBill(ctx, state))), dial('Squad points', `${number(squadOf(ctx, state).reduce((all, each) => all + pointsOf(ctx, each), 0))} / ${rank.points}`),
          helpButton(words().base, [
            next ? ['Rank', `Win contracts to earn merit. At ${next.merit} merit you become ${words().ranks[state.rank + 1]}. A higher rank lets you send more and get better ${words().machines}.`] : [null],
            [capital(words().money), `${words().idle.why} Each time you go on a mission or wait a month, you lose half of whatever you have above ${number(idleLimit(ctx, state))}. That limit grows with your rank.`],
            [`Next ${bill}`, `${rules.rent} for ${words().base}, ${number(wages)} for your ${words().pilots}, ${number(monthlyBill(ctx, state) - rules.rent - wages)} for the upkeep of your ${words().machines}.`],
            ['Squad points', `The ${words().machines} you send may cost up to ${rank.points} points together, and there may be up to ${unitLimit(ctx, state)} of them.`]]))),
      h('nav', {}, tabs.map(([id, label, what]) => h('button', { class: tab === id ? 'on' : null, onclick: () => ui.go(id) }, label, what ? h('span', { class: 'dim small' }, ` ${what}`) : null)), h('button', { onclick: title }, 'Leave')),
      { contracts, machines: mechs.draw, pilots: pilots.draw, records }[tab]()));
    return undefined;
  }

  const goalNumbers = (offer) => {
    const { ore, lift } = oreGoal(ctx, state, offer);
    return { rounds: rules.goals.survive[offer.size], sites: rules.goals.recon[offer.size], hold: rules.goals.seam[offer.size], ore, lift };
  };
  const goalText = (offer, texts = story.goals) => texts[offer.type].replace(/{(\w+)}/g, (_, name) => goalNumbers(offer)[name]);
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
    const months = (n) => count(n, 'month'), foe = later ? `${now} points, then ${later} in round ${round}` : `${foePoints(ctx, state, offer)} points`;
    const details = () => [
      ['Goal', goalText(offer), later ? 'You can also win by destroying every enemy, but only once the reinforcements have arrived.' : null],
      ['Points', `Points say how strong a side is. Damaged ${words().machines} count for less.`],
      ['Pay', `If you fail, you are still paid up to ${number(offer.pay * rules.contracts.lostShare)} for the enemies you destroy.`, offer.story ? null : `This offer stands for ${months(offer.until - state.month)}.`],
      eats ? ['Wrecks', `About ${number((now + later) * eats.fresh)} ${words().money} if beasts eat them all during the battle. Those left over bring less than half as much, and only if you win.`] : [null],
      idle ? [words().idle.label, `${words().idle.why} Whatever you spend first is safe, and so are the last ${number(idleLimit(ctx, state))}.`] : [null],
      chapter && !state.offers.some((each) => each.story) ? ['Story', `The next story mission unlocks when you reach ${words().ranks[chapter.rank]}.`] : [null]];
    const pick = (id) => {
      offerId = id;
      redraw();
      const article = root.querySelector('article');
      if (article.getBoundingClientRect().top > innerHeight * 0.6) article.scrollIntoView({ block: 'start' });
    };
    return h('div', { class: 'split' },
      h('div', { class: 'stack' },
        h('div', { class: 'stack strip offers' }, state.offers.map((each) => h('button', { class: `item${each === offer ? ' on' : ''}${each.story ? ' story' : ''}`, onclick: () => pick(each.id) },
          h('span', { class: 'row apart' }, h('b', {}, wordsFor(each).title), h('span', { class: 'read' }, number(each.pay))),
          h('span', { class: 'small dim' }, `${each.story ? story.acts[chapter.act].title : `${story.risks[each.risk]} risk`}, ${months(each.months)}`))))),
      h('article', { class: 'plate stack' },
        h('div', { class: 'row apart' }, h('div', {}, h('h2', {}, about.title), h('div', { class: 'dim' }, about.place)), helpButton(about.title, details)),
        h('div', { class: 'speech serif' }, paragraphs(about.lines)),
        h('table', {},
          [['Goal', goalText(offer, story.goalsBrief)], ['Against', `${story.factions[offer.foe].name}, ${foe}`], ['You send', squad.length ? `${count(squad.length, words().machine)}, ${strength} points` : 'Nobody yet'], ['Pay', `${number(offer.pay)} ${words().money}, ${offer.merit} merit`]]
            .map(([name, value]) => h('tr', {}, h('th', {}, name), h('td', {}, value)))),
        h('div', { class: 'tiles small-tiles strip' }, squad.map((each) => mechs.machineTile(each, { onclick: () => mechs.open(each.id) }, bar(each.structure), h('span', { class: 'small dim' }, mechs.pilotOf(each).name)))),
        h('div', { class: 'row leave' }, h('button', { class: 'main go', disabled: Boolean(problem), onclick: () => depart(offer.id) }, 'Go'), h('button', { onclick: () => { const { months: gone } = act({ type: 'wait' }); if (gone?.reprieve && state.status === 'active') relief(); else if (gone) monthNotice(gone); } }, words().wait), problem ? h('span', { class: 'bad' }, REASONS[problem]) : null,
          idle ? h('span', { class: 'small bad' }, `You lose ${number(idle)} unspent ${words().money} if you go now or wait.`) : null)));
  }

  function monthNotice({ costs, unpaid, retired, idle }) {
    const parts = [`${words().bills}: ${number(costs)} ${words().money}.`];
    if (idle) parts.push(`${words().idle.label}: ${number(idle)}.`);
    if (unpaid) parts.push(`You couldn’t pay for everything, so your ${words().pilots} lost nerve.`);
    if (retired.length) parts.push(`${retired.join(', ')}: ${words().retired}`);
    notice(parts.join(' '));
  }

  function records() {
    const causes = { battle: 'Lost in battle', age: words().retired, left: 'Let go' };
    return h('div', { class: 'plate stack' }, h('p', {}, `${count(state.won, 'mission')} won and ${state.lost} lost.`), h('h3', {}, `Former ${words().pilots}`),
      state.fallen.length ? h('div', { class: 'wall' }, [...state.fallen].reverse().map((each) => h('figure', { class: each.cause === 'battle' ? 'fell' : null }, each.named || each.look !== undefined ? portrait(each, state.faction, false) : emblem(state.faction),
        h('figcaption', {}, h('b', { class: each.named ? 'read' : null }, each.name), h('span', { class: 'small dim' }, `Month ${each.month}, ${count(each.missions, 'mission')}, ${count(each.kills, 'kill')}`), h('span', { class: 'small dim' }, causes[each.cause]))))) : h('p', { class: 'dim' }, 'Nobody yet.'));
  }

  // ---- Out and back

  function depart(id) {
    const result = embark(ctx, state, id);
    if (!result.ok) return notice(REASONS[result.reason], true);
    saves.removeBattle(slot);
    store();
    return fight(result.setup);
  }

  async function fight(setup) {
    const here = state, at = slot;
    page('In the field', null, ['Waiting for word.']);
    const kept = keptBattle(here.pending);
    let battle, safe = Boolean(saves.get(at)?.pending);
    try {
      battle = await playBattle(setup, { saved: kept?.battle ?? null, marks: kept?.marks ?? [], keep: (now, marks) => { safe = keep(at, here.pending, here, now, marks); }, menu: () => (safe ? () => location.reload() : null), tip: words().tips[state.won + state.lost] ?? null, task: goalText(here.offers.find((offer) => offer.id === here.pending)), mealPay: rules.factions[state.faction].eats?.fresh ?? 0 });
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
    const stored = store();
    saves.removeBattle(slot);
    if (!stored) store(); // there may be room for it now
    debrief(report);
  }

  /** What a new rank opens up. The machines are shown apart, with their pictures. */
  function news(rank) {
    const from = (list) => list.filter((each) => unlockRank(ctx, each.id) === rank);
    const mounted = chassisFor(ctx, state.faction).map((type) => type.id);
    const names = [...from(Object.values(content.weapons)).filter((weapon) => weapon.faction === state.faction && (!weapon.only || mounted.includes(weapon.only))), ...from(Object.values(content.devices)).filter((device) => device.faction === state.faction && (!device.only || mounted.includes(device.only)))].map((each) => each.name);
    return h('div', { class: 'card rise' }, h('span', { class: 'small dim' }, 'You are now'), h('h2', { class: 'read' }, words().ranks[rank]),
      h('div', { class: 'tiles small-tiles' }, from(chassisFor(ctx, state.faction)).map((type) => tile({ picture: shot(type, false), mark: 'New', name: type.name, onclick: () => {} }))),
      names.length ? h('p', { class: 'small' }, `You can now get: ${names.join(', ')}.`) : null);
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
      h('div', { class: 'crew' }, report.machines.map((line) => h('div', { class: line.fate }, h('span', { class: 'view' }, shot(content.chassis[line.chassis], false), h('span', { class: 'face' }, portrait(line, state.faction, false))),
        h('div', { class: 'stack tight' }, h('b', { class: line.named ? 'read' : null }, line.pilot), h('span', { class: 'small dim' }, `${typeName(line.chassis)} ${line.number}${line.kills ? `, ${count(line.kills, 'kill')}` : ''}`),
          line.fate === 'home' ? bar(line.after) : h('span', { class: 'small' }, line.wreck ? 'Wreck dragged home' : 'Wreck left behind')),
        h('span', { class: line.fate === 'dead' ? 'bad' : 'small' }, line.fate === 'home' && !line.left ? `${Math.round(line.after * 100)}%` : line.left ? 'Retreated' : fates[line.fate])))),
      dead.filter((line) => !line.named).map((line) => h('div', { class: 'last' }, line.look === undefined ? null : portrait({ look: line.look, name: line.pilot }, state.faction), h('div', { class: 'grave' }, h('b', {}, line.pilot), h('span', { class: 'dim small' }, line.job), h('p', { class: 'serif' }, line.saying)))),
      dead.filter((line) => line.named).map((line) => h('div', { class: 'last' }, portrait(line, state.faction), h('p', { class: 'serif' }, `${line.pilot}: “${story.named[line.named].barks.death}”`))),
      h('table', {}, money.map(([label, value]) => h('tr', {}, h('th', {}, label), h('td', { class: `num ${value < 0 ? 'bad' : 'read'}` }, number(value)))),
        h('tr', { class: 'total' }, h('th', {}, `${capital(words().money)} now ${number(state.credits)}`), h('td', { class: `num ${total < 0 ? 'bad' : 'read'}` }, `${total < 0 ? '' : '+'}${number(total)}`))),
      won ? h('p', { class: 'dim' }, `You earned ${offer.merit} merit.${next && report.promoted === null ? ` ${next.merit - state.merit} more to reach ${words().ranks[state.rank + 1]}.` : ''}`) : null,
      report.months?.unpaid ? h('p', { class: 'bad' }, `You couldn’t pay for everything, so your ${words().pilots} lost nerve.`) : null,
      report.months?.retired.length ? h('p', {}, `${report.months.retired.join(', ')}. ${words().retired}`) : null,
      report.promoted !== null ? news(report.promoted) : null,
      joined ? h('div', { class: 'card named' }, livePortrait({ named: report.joined }, state.faction), h('div', {}, h('b', { class: 'read' }, `${joined.name} joins you`), h('span', { class: 'dim small' }, joined.title), h('p', {}, joined.history))) : null,
      h('button', { class: 'main', onclick: () => { delete state.report; store(); if (report.months?.reprieve && state.status === 'active') relief(); else base(); window.scrollTo(0, 0); } }, state.status === 'active' ? 'Return' : 'Go on'));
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
      h('button', { class: 'main', onclick: title }, 'Main menu'));
  }

  title();
  // For browser checks.
  window.campaign = { get state() { return state; } };
}

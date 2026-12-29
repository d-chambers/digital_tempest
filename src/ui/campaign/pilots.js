// The menu of pilots: who they are, what they can do, which machine each one is in, and who can be hired.
import { bar, capital, corner, count, h, livePortrait, number, portrait, sure, tile, views } from './parts.js';
import { SKILLS, trainPrice, trained, wageOf } from '../../campaign/pilots.js';
import { story } from '../../data/story.js';

const SKILL_HELP = { gunnery: 'Better aim.', handling: 'Cheaper walking, and harder to hit.', nerve: 'Better aim when reacting, and steadier when badly hurt.' };

/** `ui` as for createMechs; `mechs` is that menu. */
export function createPilots(ui, mechs) {
  const { ctx } = ui, { content, rules } = ctx;
  let pilotId = null, view = 'own';

  const seatOf = (pilot) => ui.state.machines.find((machine) => machine.pilot === pilot.id) ?? null;
  const favourite = (pilot) => rules.named.find((each) => each.id === pilot.named)?.chassis ?? null;

  function open(id = null) {
    [pilotId, view] = [id ?? ui.state.pilots.find((pilot) => !seatOf(pilot))?.id ?? pilotId, 'own'];
    ui.go('pilots');
  }

  const skills = (pilot, mine) => h('div', { class: `skills${mine ? '' : ' short'}` }, SKILLS.map((skill) => {
    const price = mine ? trainPrice(ctx, pilot, skill) : null;
    return h('div', {}, h('b', {}, capital(skill)), h('span', { class: 'read' }, String(Math.round(pilot[skill]))), bar(pilot[skill] / 100, pilot.cap[skill] / 100),
      price === null ? null : h('button', { 'data-place': skill, disabled: price > ui.state.credits, onclick: () => ui.act({ type: 'train', pilot: pilot.id, skill }) }, `Train to ${Math.round(trained(ctx, pilot, skill))} (${price})`));
  }));

  /** The machines to put this pilot in. */
  function seats(pilot) {
    const seat = seatOf(pilot), words = ui.words(), best = favourite(pilot);
    return h('div', { class: 'stack' }, h('div', { class: 'row apart' }, h('h3', { class: 'label' }, `Pick the ${words.machine}`), seat ? h('button', { onclick: () => ui.act({ type: 'assign', machine: seat.id, pilot: null }) }, `Take out of ${mechs.nameOf(seat)}`) : null),
      h('div', { class: 'tiles small-tiles strip' }, ui.state.machines.map((machine) => mechs.machineTile(machine, { on: machine === seat, mark: machine.chassis === best ? 'Best fit' : null, onclick: () => machine !== seat && ui.act({ type: 'assign', machine: machine.id, pilot: pilot.id }) }, h('span', { class: 'small dim' }, mechs.pilotOf(machine)?.name ?? `No ${words.pilot}`)))));
  }

  function about(pilot) {
    const mine = view === 'own', words = ui.words(), poor = pilot.price > ui.state.credits, full = ui.state.pilots.length >= rules.roster.pilots, named = pilot.named && story.named[pilot.named], trait = named ? named.trait : story.traits[pilot.trait];
    const later = named?.later.filter((line) => line.chapter <= ui.state.chapter).at(-1);
    return h('article', { class: 'plate bay person' },
      h('figure', {}, livePortrait(pilot, ui.state.faction), h('figcaption', {}, h('h2', {}, pilot.name), h('span', { class: 'small' }, named ? named.title : pilot.job)), corner(pilot.name, () => [
        [null, named?.history, ...(later ? [ui.state.faction === 'hive' && pilot.named !== 'the_miners' ? later.line : `“${later.line}”`] : []), named ? `Fights best in a ${content.chassis[favourite(pilot)].name}.` : null, pilot.heirOf ? `Inherited from ${pilot.heirOf}.` : null, `${count(pilot.missions, 'mission')}, ${count(pilot.kills, 'kill')}.`],
        ['Skills', ...SKILLS.map((skill) => [`${capital(skill)}.`, SKILL_HELP[skill]]), 'The line across each bar is as far as this one can be trained.'],
        [capital(words.pilots), words.pilotsIntro, `Each one costs ${words.money} every month, and is gone at about the month shown.`, `If you pick a ${words.machine} that somebody else is in, the two swap places.`]])),
      h('div', { class: 'stack' },
        h('div', {}, named ? null : h('p', { class: 'serif' }, pilot.saying),
          trait ? h('p', {}, h('b', { class: 'read' }, `${trait.name}: `), trait.text) : null,
          h('p', { class: 'dim small' }, `Month ${pilot.age} of about ${pilot.span}, ${wageOf(ctx, ui.state, pilot)} ${words.money} a month`)),
        skills(pilot, mine),
        mine ? seats(pilot) : null,
        mine ? (pilot.named ? null : h('div', { class: 'row' }, sure({}, 'Let go', `Let ${pilot.name} go?`, () => ui.act({ type: 'dismiss', pilot: pilot.id }))))
          : h('div', { class: 'row' }, h('button', { class: 'main', disabled: full || poor, onclick: () => ui.act({ type: 'hire', pilot: pilot.id }, () => { [pilotId, view] = [pilot.id, 'own']; }) }, `${words.hire} (${number(pilot.price)} ${words.money})`),
            full || poor ? h('span', { class: 'small bad' }, full ? `You have no room for more ${words.pilots}.` : `You have ${number(ui.state.credits)} ${words.money}.`) : null)));
  }

  function draw() {
    const { state } = ui, words = ui.words(), mine = view === 'own';
    const list = mine ? [...state.pilots].sort((a, b) => Boolean(b.named) - Boolean(a.named)) : state.recruits, pilot = list.find((each) => each.id === pilotId) ?? list[0];
    return h('div', { class: 'stack' },
      views([['own', `Your ${words.pilots} (${state.pilots.length})`], ['new', `Available (${state.recruits.length})`]], view, (id) => { view = id; ui.draw(); }),
      h('div', { class: 'tiles faces strip' }, list.map((each) => { const seat = seatOf(each); return tile({ tall: true, picture: portrait(each, state.faction, false), name: each.name, on: each === pilot, onclick: () => { pilotId = each.id; ui.draw(); } },
        h('span', { class: 'small dim' }, mine ? (seat ? `In ${mechs.nameOf(seat)}` : 'Unassigned') : `${number(each.price)} ${words.money}`)); })),
      pilot ? about(pilot) : h('p', {}, mine ? `You have no ${words.pilots}.` : 'Nobody is available this month.'));
  }

  return { draw, open };
}

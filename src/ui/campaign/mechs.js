// The menu of machines: those you have, what each one carries, and those you could get.
import { bar, capital, corner, count, h, number, portrait, shot, sure, tile, views } from './parts.js';
import { buyPrice, changeCost, chassisFor, devicesFor, gearProblem, pointsOf, repairPrice, sellPrice, standard, unlockRank, weaponsFor } from '../../campaign/gear.js';
import { SKILLS, inBattle } from '../../campaign/pilots.js';
import { squadOf } from '../../campaign/state.js';
import { story } from '../../data/story.js';
import { statsOf } from '../../sim/battle.js';

const STAT_HELP = { hive: ['Biting and shooting use up power, and so does walking.', 'Half of every wound stays open until the battle is over.'], imperion: ['The Eye is one shield that covers every side. It recovers a little each turn.', 'Linked machines share their batteries.'], caldian: ['The shield is split over six sides and recovers a little each turn.', 'Walking uses the reactor’s power. The battery is for weapons only.'] };
const STATS = [['structure', { hive: 'Body' }, 'Hull'], ['shield', { imperion: 'Eye' }, 'Shield'], ['armour', { hive: 'Hide, front and rear' }, 'Armour, front and rear'], ['power', 'Power a turn'], ['battery', 'Battery'], ['regen', 'Shield recovery'], ['sensor', 'Sensor range'], ['move', 'Power to walk a hex']];
/** The numbers of a machine as a battle will show them, with what its pilot's own bonuses always add. */
function figures(stats, mods = []) {
  const always = (field) => mods.reduce((all, mod) => all + (mod.when ? 0 : mod[field] ?? 0), 0);
  return { ...stats, structure: stats.structure * (1 + always('structure')), regen: stats.regen && stats.regen + always('regen'), sensor: stats.sensor + always('sensor'), move: Math.round(10 * stats.move * (stats.moveCost + always('moveCost'))) / 10,
    power: stats.reactor - stats.upkeep, armour: `${Math.round(stats.armor.front)} / ${Math.round(stats.armor.rear)}` };
}

/** `ui` is what main.js hands to its menus: the campaign, its words, and ways to give orders and move between menus. */
export function createMechs(ui) {
  const { ctx } = ui, { content, rules } = ctx;
  let machineId = null, typeId = null, view = 'own';
  let slot = null; // the place being filled: { machine, kind: 'weapons' or 'devices', at }

  const pilotOf = (machine) => ui.state.pilots.find((pilot) => pilot.id === machine.pilot) ?? null;
  const nameOf = (machine) => `${content.chassis[machine.chassis].name} ${machine.number}`;
  const locked = (id) => unlockRank(ctx, id) > ui.state.rank;
  const rankFor = (id) => ui.words().ranks[unlockRank(ctx, id)];

  function open(id = machineId) {
    [machineId, view, slot] = [id, 'own', null];
    ui.go('machines');
  }
  /** A machine to pick, with whoever is in it. */
  function machineTile(machine, props, ...below) {
    const pilot = pilotOf(machine);
    return tile({ picture: shot(content.chassis[machine.chassis], false), face: pilot && portrait(pilot, ui.state.faction, false), name: nameOf(machine), ...props }, ...below);
  }

  const statsText = (id, value) => (id === 'armour' || id === 'move' ? String(value) : number(value));
  /** All numbers of a machine; with `then`, how they would change. */
  function readouts(now, then = now) {
    const shown = STATS.filter(([id]) => now[id] || then[id]);
    return h('div', { class: `readouts${shown.length < 6 ? ' few' : ''}` }, shown.map(([id, ...labels]) => {
      const [a, b] = [now, then].map((stats) => statsText(id, stats[id])), worse = (id === 'move') === (parseFloat(then[id]) > parseFloat(now[id]));
      return h('div', {}, h('span', { class: 'dim small' }, labels[0][ui.state.faction] ?? labels.at(-1)), h('span', { class: 'read' }, a, a === b ? null : h('span', { class: worse ? 'bad' : 'good' }, ` → ${b}`)));
    }));
  }

  const rangeOf = (weapon) => `range ${weapon.minRange ? `${weapon.minRange} to ` : ''}${weapon.range}`;
  const toShields = ({ shield, armor }) => shield || Math.round(armor * content.rules.shieldWear);
  const weaponBrief = (weapon) => `${capital(rangeOf(weapon))}, ${weapon.armor || weapon.shield ? `${toShields(weapon)} to shields, ${weapon.armor} to hull` : `${weapon.penetrating} to hull past shields`}`;
  /** What a weapon does, in full. */
  function weaponText(weapon) {
    const { armor, shield, penetrating, ammo } = weapon;
    const harm = armor || shield ? `${toShields(weapon)} to shields, ${armor} to hull before armour${penetrating ? `, ${penetrating} more past shields` : ''}` : `Goes past shields, ${penetrating} to hull before armour. Imperion’s Eye still halves it`;
    return `${capital(weapon.kind ?? 'storm')}, ${rangeOf(weapon)}, ${count(weapon.shots, 'shot')} a turn, ${weapon.energy} power each. ${harm}${ammo ? `, ${ammo} rounds` : ''}.`;
  }

  // ---- What a machine carries

  const row = (label, name, detail, onclick, { picture = null, place = null } = {}) => h('button', { class: 'part', 'data-place': place, onclick }, picture ?? h('span', { class: 'dim small' }, label), h('span', { class: 'stack tight' }, h('b', { class: name ? null : 'dim' }, name ?? 'Empty'), detail ? h('span', { class: 'small dim' }, detail) : null));

  function parts(machine) {
    const type = content.chassis[machine.chassis], pilot = pilotOf(machine), words = ui.words();
    const fill = (kind, at) => () => { slot = { machine: machine.id, kind, at }; ui.draw('.option.on, .option:enabled'); };
    return [
      h('h3', { class: 'label' }, capital(words.pilot)),
      row('', pilot?.name ?? 'Nobody yet', pilot ? SKILLS.map((skill) => `${capital(skill)} ${Math.round(pilot[skill])}`).join(', ') : `Choose one in the ${words.pilots} menu`, () => ui.openPilot(pilot?.id), { picture: pilot ? h('span', { class: 'face' }, portrait(pilot, ui.state.faction, false)) : null }),
      h('h3', { class: 'label' }, 'Weapons'),
      type.mounts.map((size, at) => { const weapon = content.weapons[machine.weapons[at]]; return row(`Size ${size}`, weapon?.name, weapon && weaponBrief(weapon), fill('weapons', at), { place: `weapons ${at}` }); }),
      h('h3', { class: 'label' }, words.growth ? 'Mutations' : 'Parts'),
      Array.from({ length: type.slots }, (_, at) => { const device = content.devices[machine.devices[at]]; return row(`Slot ${at + 1}`, device?.name, null, fill('devices', at), { place: `devices ${at}` }); }),
    ];
  }

  /** What could go in the chosen place, with what it does and costs. */
  function choices(machine, preview) {
    const { state } = ui, words = ui.words(), type = content.chassis[machine.chassis], { kind, at } = slot, guns = kind === 'weapons';
    const now = machine[kind][at] ?? null, from = `[data-place="${kind} ${at}"]`, back = () => { slot = null; ui.draw(from); };
    const gearWith = (id) => {
      if (guns) return { weapons: type.mounts.map((_, i) => (i === at ? id : machine.weapons[i] ?? null)), devices: machine.devices };
      return { weapons: machine.weapons, devices: now ? machine.devices.flatMap((each) => (each !== now ? each : id ?? [])) : [...machine.devices, id] };
    };
    const price = ({ credits, growth }, id) => {
      if (growth) return `${growth} growth`;
      if (words.growth) return id || guns ? 'Free' : 'Its growth is lost';
      return credits ? `${credits < 0 ? 'Returns ' : ''}${number(Math.abs(credits))} ${words.money}` : 'Free';
    };
    const option = (id, name, text, note = null) => {
      const gear = gearWith(id), cost = changeCost(ctx, state, machine, gear), problem = id === now ? null : gearProblem(ctx, state, machine, gear), poor = cost.credits > state.credits || cost.growth > machine.growth;
      const tag = id === now ? 'Fitted' : problem === 'locked' ? `From ${rankFor(id)}` : problem ? ui.reason(problem) : price(cost, id);
      const show = () => preview(gear), hide = () => preview(null);
      return h('button', { class: `option${id === now ? ' on' : ''}`, disabled: Boolean(problem) || (poor && id !== now), onpointerenter: show, onfocus: show, onpointerleave: hide, onblur: hide,
        onclick: () => (id === now ? back() : ui.act({ type: 'fit', machine: machine.id, ...gear }, () => { slot = null; return from; })) },
      h('span', { class: 'row apart' }, h('b', {}, name), h('span', { class: `small ${poor && !problem && id !== now ? 'bad' : 'read'}` }, tag)), text ? h('span', { class: 'small' }, text) : null, note ? h('span', { class: 'small dim' }, note) : null);
    };
    const list = guns ? weaponsFor(ctx, state, machine.chassis, at) : devicesFor(ctx, state, machine.chassis).filter((device) => device.id === now || !machine.devices.includes(device.id));
    const order = (each) => (each.id === now ? 0 : locked(each.id) ? 2 : 1);
    return [
      h('div', { class: 'row apart' }, h('h3', {}, guns ? `Weapon for a size ${type.mounts[at]} mount` : `Part for slot ${at + 1}`), h('button', { onclick: back }, 'Back')),
      now && locked(now) ? h('span', { class: 'small bad' }, `If you take off the ${(content.weapons[now] ?? content.devices[now]).name}, you can’t get another until you are ${rankFor(now)}.`) : null,
      h('div', { class: 'options' }, list.sort((a, b) => order(a) - order(b)).map((each) => option(each.id, each.name, guns ? weaponText(each) : each.text, [`${each.cost} squad points`, each.only ? `only for the ${type.name}` : null].filter(Boolean).join(', '))),
        now ? option(null, 'Leave it empty', null) : null),
    ];
  }

  /** Mends as much as there is money for, and says how much that is. */
  function repairButton(machine) {
    const price = repairPrice(ctx, ui.state, machine), paid = Math.min(ui.state.credits, price);
    const to = Math.floor(100 * (machine.structure + (1 - machine.structure) * paid / price));
    return h('button', { disabled: paid < 1, onclick: () => ui.act({ type: 'repair', machine: machine.id }) }, `${ui.words().growth ? 'Heal' : 'Repair'}${paid < price ? ` to ${to}%` : ''} (${number(paid)})`);
  }

  const sizes = (type) => `It has ${count(type.mounts.length, 'weapon mount')} (size ${type.mounts.join(', ')}) and ${count(type.slots, 'slot')}. A mount takes weapons up to its size.`;
  const lines = (ids) => ids.map((id) => [`${content.devices[id].name}.`, content.devices[id].text]);

  function owned(machine) {
    const words = ui.words(), type = content.chassis[machine.chassis], going = ui.state.chosen.includes(machine.id), eat = words.growth ? 'Eat' : 'Sell';
    const pilot = pilotOf(machine), numbers = (devices) => figures(statsOf(content, machine.chassis, devices, pilot), pilot ? inBattle(ctx, pilot).mods : []), now = numbers(machine.devices);
    let panel = readouts(now);
    const preview = (gear) => { const next = readouts(now, gear ? numbers(gear.devices) : now); panel.replaceWith(next); panel = next; };
    return h('article', { class: 'plate bay' },
      h('div', { class: 'stack parts' }, slot ? choices(machine, preview) : parts(machine)),
      h('div', { class: 'stack' },
        h('figure', {}, shot(type), h('figcaption', {}, h('h2', {}, nameOf(machine)), h('span', { class: 'small dim' }, `${pointsOf(ctx, machine)} points${words.growth ? `, ${machine.growth} ${words.growth}` : ''}`)),
          corner(nameOf(machine), () => [[null, story.roles[type.id], `${count(machine.missions, 'mission')}, ${count(machine.kills, 'kill')}.`], [words.growth ? 'Mutations' : 'Parts', ...lines(machine.devices), sizes(type)], ['Numbers', ...STAT_HELP[ui.state.faction], 'More points make a squad stronger, but your rank limits how many you can send.']]),
          h('div', { class: 'health' }, h('div', { class: 'stack tight' }, h('span', { class: 'small' }, `${words.growth ? 'Body' : 'Hull'} ${Math.round(machine.structure * 100)}%`), bar(machine.structure)),
            h('div', { class: 'row' },
              h('button', { 'data-place': 'going', class: going ? null : 'main', onclick: () => ui.act({ type: 'choose', machine: machine.id, on: !going }) }, going ? 'Leave behind' : 'Send on the mission'),
              machine.structure < 1 ? repairButton(machine) : null,
              sure({}, `${eat === 'Eat' ? 'Eat it' : eat} (${number(sellPrice(ctx, ui.state, machine))})`, `${eat} ${nameOf(machine)}?`, () => ui.act({ type: 'sell', machine: machine.id }))))),
        panel));
  }

  // ---- What you could get

  function forSale(type) {
    const heavy = squadOf(ctx, ui.state).reduce((all, each) => all + pointsOf(ctx, each), type.cost) > rules.ranks[ui.state.rank].points;
    const words = ui.words(), price = buyPrice(ctx, ui.state, type.id), shut = locked(type.id), full = ui.state.machines.length >= rules.roster.units, kit = standard(ctx, type.id);
    const gear = [...kit.weapons.filter(Boolean).map((id) => [content.weapons[id].name, weaponBrief(content.weapons[id])]), ...(kit.devices ?? []).map((id) => [content.devices[id].name, null])];
    const { scrap } = rules.factions[ui.state.faction];
    return h('article', { class: 'plate bay' },
      h('div', { class: 'stack parts' }, h('h3', { class: 'label' }, 'Comes with'), gear.map(([name, text]) => h('div', { class: 'part still' }, h('span', { class: 'stack tight' }, h('b', {}, name), text ? h('span', { class: 'small dim' }, text) : null)))),
      h('div', { class: 'stack' },
        h('figure', { class: shut ? 'shut' : null }, shot(type), h('figcaption', {}, h('h2', {}, type.name), h('span', { class: 'small' }, story.roles[type.id]), h('span', { class: `small ${ui.state.chosen.length && heavy ? 'bad' : 'dim'}` }, `${type.cost} points${heavy ? ', too many for your squad now' : ''}`)),
          corner(type.name, () => [[words.growth ? 'Mutations' : 'Parts', ...lines(kit.devices ?? []), sizes(type)], ['Money', `If you ${words.growth ? 'eat' : 'sell'} an undamaged ${words.machine}, you get back ${scrap === 1 ? 'what it cost' : `${Math.round(100 * scrap)}% of what it cost`}.`], ['Numbers', ...STAT_HELP[ui.state.faction]]]),
          h('div', { class: 'health' }, h('div', { class: 'row' }, shut ? h('span', { class: 'dim' }, `You can get this once you are ${rankFor(type.id)}.`)
          : h('button', { class: 'main', disabled: full || price > ui.state.credits, onclick: () => ui.act({ type: 'buy', chassis: type.id }, ({ machine }) => { [machineId, view, slot] = [machine, 'own', null]; }) }, `${words.growth ? 'Grow' : 'Buy'} (${number(price)} ${words.money})`),
        !shut && (full || price > ui.state.credits) ? h('span', { class: 'small bad' }, full ? `You have no room for more ${words.machines}.` : `You have ${number(ui.state.credits)} ${words.money}.`) : null))),
        readouts(figures(statsOf(content, type.id, kit.devices ?? [], null)))));
  }

  function draw() {
    const { state } = ui, words = ui.words(), types = chassisFor(ctx, state.faction);
    const machine = state.machines.find((each) => each.id === machineId) ?? state.machines[0], type = types.find((each) => each.id === typeId) ?? types.find((each) => !locked(each.id));
    if (!machine) view = 'new';
    if (slot?.machine !== machine?.id) slot = null;
    return h('div', { class: 'stack' },
      views([['own', `Your ${words.machines} (${state.machines.length})`], ['new', words.growth ? 'Grow another' : 'Get another']], view, (id) => { [view, slot] = [id, null]; ui.draw(); }),
      h('div', { class: 'tiles strip' }, view === 'own'
        ? state.machines.map((each) => machineTile(each, { on: each === machine, mark: state.chosen.includes(each.id) ? 'In squad' : null, onclick: () => { [machineId, slot] = [each.id, null]; ui.draw(); } }, bar(each.structure), h('span', { class: 'small dim' }, pilotOf(each)?.name ?? `No ${words.pilot}`)))
        : types.map((each) => tile({ picture: shot(each, false), name: each.name, on: each === type, locked: locked(each.id), onclick: () => { typeId = each.id; ui.draw(); } }, h('span', { class: 'small dim' }, locked(each.id) ? `From ${rankFor(each.id)}` : `${number(buyPrice(ctx, state, each.id))} ${words.money}`)))),
      view === 'own' ? owned(machine) : forSale(type));
  }

  return { draw, open, machineTile, pilotOf, nameOf };
}

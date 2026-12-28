// What machines are worth, what fits on them and what each rank may have. Costs are the points of src/data/index.js.
const total = (list) => list.reduce((sum, value) => sum + value, 0);

export const factionOf = (ctx, state) => ctx.rules.factions[state.faction];
export const rankOf = (ctx, state) => ctx.rules.ranks[state.rank];

/** The first loadout listed for a chassis is what it comes with. */
export const standard = (ctx, chassisId) => Object.values(ctx.content.loadouts).find((loadout) => loadout.chassis === chassisId);

const partCost = (ctx, id) => (ctx.content.weapons[id] ?? ctx.content.devices[id]).cost;
export const gearCost = (ctx, { weapons, devices = [] }) => total([...weapons, ...devices].filter(Boolean).map((id) => partCost(ctx, id)));

/** Points a machine counts for: its chassis, and how much better or worse than standard its gear is. */
export function pointsOf(ctx, machine) {
  return Math.max(1, ctx.content.chassis[machine.chassis].cost + gearCost(ctx, machine) - gearCost(ctx, standard(ctx, machine.chassis)));
}

export function valueOf(ctx, state, machine) {
  const faction = factionOf(ctx, state);
  return Math.round((faction.mutates ? ctx.content.chassis[machine.chassis].cost : pointsOf(ctx, machine)) * faction.price);
}

export const buyPrice = (ctx, state, chassisId) => valueOf(ctx, state, { ...standard(ctx, chassisId), chassis: chassisId });
/** By the machine, not by what hangs on it, so that stripping it first saves nothing. */
export const repairPrice = (ctx, state, machine) => Math.ceil(ctx.content.chassis[machine.chassis].cost * factionOf(ctx, state).price * (1 - machine.structure) * factionOf(ctx, state).repair);
export const sellPrice = (ctx, state, machine) => Math.max(0, Math.floor(valueOf(ctx, state, machine) * factionOf(ctx, state).scrap) - repairPrice(ctx, state, machine));

const makerOf = (ctx, id) => (ctx.content.weapons[id] ?? ctx.content.devices[id]).faction;

/** The first rank, from 0, at which a chassis, weapon or device can be had. */
export function unlockRank(ctx, id) {
  const { unlocks, gearTiers, ranks } = ctx.rules;
  if (id in unlocks) return unlocks[id];
  const { only } = ctx.content.weapons[id] ?? ctx.content.devices[id];
  if (only) return unlocks[only];
  const tier = 1 + gearTiers.filter((step) => partCost(ctx, id) > step).length;
  return ranks.findIndex((rank) => rank.tier >= tier);
}

const unlocked = (ctx, state, id) => unlockRank(ctx, id) <= state.rank;

export const chassisFor = (ctx, faction) => Object.values(ctx.content.chassis).filter((type) => type.faction === faction && !type.building);
export const buyable = (ctx, state) => chassisFor(ctx, state.faction).filter((type) => unlocked(ctx, state, type.id));

/** Weapons that this mount can take, whether unlocked yet or not. */
export function weaponsFor(ctx, state, chassisId, mount) {
  const size = ctx.content.chassis[chassisId].mounts[mount];
  return Object.values(ctx.content.weapons).filter((weapon) => weapon.size <= size && makerOf(ctx, weapon.id) === state.faction && (!weapon.only || weapon.only === chassisId));
}

/** Devices this chassis can carry, whether unlocked yet or not. */
export function devicesFor(ctx, state, chassisId) {
  return Object.values(ctx.content.devices).filter((device) => (!device.faction || device.faction === state.faction) && (!device.only || device.only === chassisId));
}

/** What a change of gear costs: credits or, for beasts that mutate, growth. Negative credits are paid back. */
export function changeCost(ctx, state, machine, gear) {
  const more = gearCost(ctx, gear) - gearCost(ctx, machine);
  const faction = factionOf(ctx, state);
  if (faction.mutates) return { credits: 0, growth: Math.ceil(Math.max(0, more) * ctx.rules.growth.perCost) };
  return { credits: Math.round(more * faction.price * (more < 0 ? faction.scrap : 1)), growth: 0 };
}

/** The least a machine can carry: one weapon, the cheapest it has or could have. */
export function strippedGear(ctx, state, machine) {
  const { mounts } = ctx.content.chassis[machine.chassis];
  const [least] = mounts.flatMap((_, mount) => [machine.weapons[mount], ...weaponsFor(ctx, state, machine.chassis, mount).map((weapon) => weapon.id).filter((id) => unlocked(ctx, state, id))]
    .filter(Boolean).map((id) => ({ id, mount }))).sort((a, b) => partCost(ctx, a.id) - partCost(ctx, b.id));
  return { weapons: mounts.map((_, mount) => (mount === least.mount ? least.id : null)), devices: [] };
}

/** What stripping a machine brings in. */
export const stripValue = (ctx, state, machine) => Math.max(0, -changeCost(ctx, state, machine, strippedGear(ctx, state, machine)).credits);

/** Why this gear cannot go on this machine, or null. */
export function gearProblem(ctx, state, machine, gear) {
  const type = ctx.content.chassis[machine.chassis];
  if (gear.weapons.length > type.mounts.length || gear.devices.length > type.slots) return 'no_room';
  if (!gear.weapons.some(Boolean)) return 'unarmed';
  if (new Set(gear.devices).size !== gear.devices.length) return 'twice';
  for (const [mount, id] of gear.weapons.entries()) {
    if (!id || id === machine.weapons[mount]) continue;
    if (!weaponsFor(ctx, state, machine.chassis, mount).some((weapon) => weapon.id === id)) return 'no_fit';
    if (!unlocked(ctx, state, id)) return 'locked';
  }
  for (const id of gear.devices) {
    if (machine.devices.includes(id)) continue;
    if (!devicesFor(ctx, state, machine.chassis).some((device) => device.id === id)) return 'no_fit';
    if (!unlocked(ctx, state, id)) return 'locked';
  }
  return null;
}

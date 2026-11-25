import { CARD_LIST, CARDS, STARTER_DECK, baseCardId, deckCardDef, isUpgradedId, upgradedId } from '../data/cards';
import { GEAR, GEAR_LIST } from '../data/gear';
import { ascensionMods, type AscensionMods } from '../data/ascension';
import { CHAMPION_IDS, CHAMPIONS, CRISIS, DEFAULT_PARTY, PARTY_SIZE } from '../data/champions';
import { ACT_ENCOUNTERS, BASE_GOLD, BOSS_ENCOUNTERS, ENEMIES, type EncounterKind } from '../data/enemies';
import { alliesAfter, startCombat } from './combat';
import { CONFIG } from './config';
import { emptyGear, equip, finalStatsFor, freeSlot, syncMaxHp, type ChampionGear } from './gear';
import { combatMods, type NodeType } from './mist';
import { rollRewards, type Rewards } from './rewards';
import { RELIC_LIST } from '../data/relics';
import { combatEndNotes } from './relics';
import { OPEN_SETUP, type RunSetup } from '../data/unlocks';
import { createRun, enterNode as runEnterNode, stokeFire, type RunChampion, type RunState } from './run';
import { Rng } from './rng';
import { addPotion, POTIONS, resolveFullBelt } from './potions';
import type { ChestState } from './chest';
import type { ShopState } from './shop';
import type { ChampionId, CombatState, EnemyDef, Pos, PotionId } from './types';

export interface MapNode {
  id: string;
  floor: number;
  /** Posición horizontal 0–1 dentro del piso (para dibujar). */
  x: number;
  type: NodeType;
  next: string[];
}

export interface ExpeditionMap {
  nodes: MapNode[];
}

export type ExpeditionStatus = 'active' | 'victory' | 'defeat' | 'retreat';

export interface Expedition {
  /** Vida máxima extra de la expedición para todos (santuarios). */
  bonusHp: number;
  /** Cartas y reliquias que el progreso permanente aún no ha desbloqueado: no se ofrecen. */
  locked: RunSetup['locked'];
  /** Ya se sumó al progreso permanente (las Esquirlas se ganan una sola vez). */
  recorded: boolean;
  /** Enemigos vistos y derrotados en esta expedición (alimenta el bestiario). */
  encounters: Record<string, { seen: number; defeated: number }>;
  /** Semilla con la que se creó (para recrear la preparación al cambiar de Ascensión). */
  seed: number;
  /** Nivel de Ascensión (0 = sin Ascensión). Sus modificadores salen de `modsOf`. */
  ascension: number;
  /** Los 4 campeones con los que empezó la expedición (vivos o muertos). */
  party: ChampionId[];
  /** Campeones muertos para siempre (Ascensión 10). Ya no están en `run.champions`. */
  dead: ChampionId[];
  run: RunState;
  /** Ids de CardDef del mazo combinado del equipo. */
  deck: string[];
  map: ExpeditionMap;
  /** Nodo en el que está el equipo; null antes de entrar en el primer piso. */
  currentId: string | null;
  visited: string[];
  status: ExpeditionStatus;
  /** Pasivas de gear «una vez por expedición» ya usadas (`campeón:objeto:p`). */
  spentGear: string[];
  /** Acto actual (0, 1 o 2). Cada acto tiene su mapa; `visited` acumula los nodos de todos. */
  act: number;
  /** Se ha vencido al jefe de un acto que no es el último: al salir del botín empieza el siguiente. */
  actCleared: boolean;
  /** Gear equipado por campeón y objetos sin equipar (sin límite). */
  gear: Record<ChampionId, ChampionGear>;
  inventory: string[];
  /** Hay un combate en curso: no se puede cambiar el equipo. */
  inCombat: boolean;
  /** Heridas graves por campeón (Normal, §12). */
  wounds: Record<ChampionId, number>;
  restUsed: boolean;
  stoked: boolean;
  /** Stock del comerciante del nodo actual (null fuera de una tienda). */
  shop: ShopState | null;
  /** Ofertas del tesoro del nodo actual (null fuera de un tesoro). */
  chest: ChestState | null;
  /** Cartas eliminadas en tiendas: cada una encarece la siguiente. */
  removals: number;
  /** Lo que costó retirarse (para mostrarlo en el resultado). */
  retreat?: { before: number; kept: number };
  /** Ids de eventos ya vistos esta expedición. */
  seenEvents: string[];
  stats: { combats: number; elites: number };
  /** Reto diario o de semilla propia (equipo y modificador fijos). Ausente en las expediciones normales. */
  daily?: { key: string; modifier: string };
}

export interface ExpeditionRewards extends Rewards {
  /** Ids de las cartas ofrecidas (`cardOptions` distintas). */
  cards: string[];
  /** Ids de gear ofrecido (elige 1 o ninguno), si el combate suelta. */
  gear?: string[];
  /** Reliquias nuevas (no repetidas) que ha soltado el combate; `claimRewards` las añade a la run. */
  relicIds?: string[];
  /** Reliquias de jefe para elegir una (jefes de los actos 1 y 2). */
  bossRelics?: string[];
  /** Lo que han hecho las reliquias de expedición al terminar el combate. */
  relicNotes?: string[];
  /** Poción que suelta el combate, si hay (ver `CONFIG.potions.drop`). */
  potion?: PotionId;
}

export type RestAction = 'heal' | 'calm' | 'treat' | 'upgrade' | 'stoke';

const F = CONFIG.expedition;

/**
 * Mapa de 15 pisos de 2–4 nodos (como un acto de Slay the Spire): el primero de combates, el del medio entero de tesoros, el
 * penúltimo de descanso y el último, el jefe. Élites desde el piso 4; descansos, comerciantes (uno por piso como mucho), eventos y
 * santuarios repartidos por el resto. Siempre hay un comerciante en 2–6, otro en 8–12 y un evento en 1–6.
 */
export function generateMap(rng: Rng, restWeight = 1, eliteWeight = 1, act = 0): ExpeditionMap {
  const prefix = act ? `a${act}` : '';
  const nodes: MapNode[] = [];
  const byFloor: MapNode[][] = [];
  let shrines = 0;
  for (let f = 0; f < F.floors; f++) {
    const count = f === F.floors - 1 ? 1 : 2 + rng.int(3);
    const row: MapNode[] = [];
    for (let i = 0; i < count; i++) {
      const type = pickType(rng, f, row.some((n) => n.type === 'shop'), restWeight, eliteWeight, shrines < F.maxShrines);
      if (type === 'shrine') shrines++;
      row.push({ id: `${prefix}n${f}-${i}`, floor: f, x: (i + 0.5) / count, type, next: [] });
    }
    byFloor.push(row);
    nodes.push(...row);
  }
  for (let f = 0; f < F.floors - 1; f++) {
    const here = byFloor[f];
    const up = byFloor[f + 1];
    const near = (x: number) => [...up].sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
    for (const n of here) {
      const [a, b] = near(n.x);
      n.next.push(a.id);
      if (b && Math.abs(b.x - n.x) < 0.4 && rng.next() < 0.5) n.next.push(b.id);
    }
    for (const t of up) {
      if (here.some((n) => n.next.includes(t.id))) continue;
      const src = [...here].sort((a, b) => Math.abs(a.x - t.x) - Math.abs(b.x - t.x))[0];
      src.next.push(t.id);
    }
  }
  ensureType(nodes, rng, 'shop', 2, 6);
  ensureType(nodes, rng, 'shop', 8, 12);
  ensureType(nodes, rng, 'event', 1, 6);
  return { nodes };
}

/** Si el mapa no tiene ningún nodo de ese tipo en los pisos dados, convierte un combate al azar (sin dejar dos tiendas en un piso). */
function ensureType(nodes: MapNode[], rng: Rng, type: NodeType, from: number, to: number): void {
  const inRange = nodes.filter((n) => n.floor >= from && n.floor <= to);
  if (inRange.some((n) => n.type === type)) return;
  const candidates = inRange.filter((n) => n.type === 'combat');
  if (candidates.length) rng.pick(candidates).type = type;
}

function pickType(rng: Rng, floor: number, shopInFloor: boolean, restWeight: number, eliteWeight: number, shrineLeft: boolean): NodeType {
  if (floor === F.floors - 1) return 'boss';
  if (floor === F.floors - 2) return 'rest';
  if (floor === F.chestFloor) return 'chest';
  if (floor === 0) return 'combat';
  const late = floor <= F.floors - 3; // nada especial justo antes del descanso final
  const r = rng.next();
  const elite = 0.13 * eliteWeight;
  if (floor >= 4 && r < elite) return 'elite';
  if (floor >= 4 && late && r < elite + 0.13 * restWeight) return 'rest';
  if (floor >= 2 && late && !shopInFloor && r < 0.34) return 'shop';
  if (late && r < 0.56) return 'event';
  if (floor >= 2 && late && shrineLeft && r < 0.6) return 'shrine';
  return 'combat';
}

/** El mapa de cada acto sale de una semilla derivada para que no consuma tiradas de la run. */
const mapRng = (seed: number, act: number) => new Rng((seed ^ 0x9e3779b9 ^ Math.imul(act, 0x85ebca6b)) >>> 0 || 1);

/** Modificadores de la Ascensión de la expedición. */
export const modsOf = (e: Pick<Expedition, 'ascension'>): AscensionMods => ascensionMods(e.ascension);

export function createExpedition(seed: number, ascension = 0, setup: RunSetup = OPEN_SETUP): Expedition {
  const mods = ascensionMods(ascension);
  const party = setup.party ?? DEFAULT_PARTY;
  if (party.length !== PARTY_SIZE || new Set(party).size !== PARTY_SIZE || !party.every((id) => CHAMPION_IDS.includes(id)))
    throw new Error(`El equipo debe tener ${PARTY_SIZE} campeones distintos`);
  // Posiciones 1–4 por orden de posición de partida de cada campeón (con el equipo de siempre, Leona 1 … Soraka 4).
  const ordered = [...party].sort((a, b) => CHAMPIONS[a].startPos - CHAMPIONS[b].startPos || CHAMPION_IDS.indexOf(a) - CHAMPION_IDS.indexOf(b));
  const champions: RunChampion[] = ordered.map((id, i) => ({
    id, name: CHAMPIONS[id].name, pos: (i + 1) as Pos, hp: CHAMPIONS[id].maxHp, maxHp: CHAMPIONS[id].maxHp, stress: mods.startStress, downed: false,
  }));
  const run = createRun(seed, champions);
  const deck = STARTER_DECK.filter((id) => party.includes(CARDS[id].owner));
  // El mapa sale de una semilla derivada para que no consuma tiradas de la run.
  const map = generateMap(mapRng(seed, 0), mods.restWeight, mods.eliteWeight, 0);
  const e: Expedition = {
    bonusHp: 0, locked: { cards: [...setup.locked.cards], relics: [...setup.locked.relics] }, recorded: false, encounters: {}, seed, ascension, party: [...party], dead: [], run, deck, map, currentId: null, visited: [], status: 'active',
    act: 0, actCleared: false, gear: emptyGear(), spentGear: [], inventory: [], inCombat: false,
    wounds: Object.fromEntries(CHAMPION_IDS.map((id) => [id, 0])) as Record<ChampionId, number>, restUsed: false, stoked: false, shop: null, chest: null, removals: 0, seenEvents: [], stats: { combats: 0, elites: 0 },
  };
  // Reglas de campaña: heridas y estrés que arrastra cada campeón de expediciones anteriores.
  for (const c of champions) {
    const carried = setup.campaign?.[c.id];
    if (!carried) continue;
    e.wounds[c.id] = Math.min(F.wound.cap, carried.wounds);
    c.stress = Math.max(c.stress, Math.min(99, carried.stress));
    syncMaxHp(e, c);
    c.hp = c.maxHp;
  }
  // Objetos iniciales elegidos en el menú: se equipan en el primer hueco (y suben la vida si dan vida).
  for (const [id, gearId] of Object.entries(setup.starters) as [ChampionId, string][]) {
    if (!GEAR[gearId]?.starter) throw new Error(`No es un objeto inicial: ${gearId}`);
    e.inventory.push(gearId);
    equip(e, id, gearId);
  }
  return e;
}

export const nodeById = (e: Expedition, id: string): MapNode => {
  const n = e.map.nodes.find((x) => x.id === id);
  if (!n) throw new Error(`Nodo desconocido: ${id}`);
  return n;
};

/** Nodos en los que se puede entrar ahora: el primer piso al empezar; después, los conectados al actual. */
export function availableNodes(e: Expedition): MapNode[] {
  if (e.status !== 'active') return [];
  if (!e.currentId) return e.map.nodes.filter((n) => n.floor === 0);
  return nodeById(e, e.currentId).next.map((id) => nodeById(e, id));
}

export function enterNode(e: Expedition, id: string): MapNode {
  const n = availableNodes(e).find((x) => x.id === id);
  if (!n) throw new Error('Nodo no accesible');
  runEnterNode(e.run, n.type);
  e.currentId = n.id;
  e.visited.push(n.id);
  e.restUsed = false;
  e.stoked = false;
  e.shop = null;
  e.chest = null;
  return n;
}

/** Copia de los enemigos con el ataque y el bloqueo de sus intenciones multiplicados (no toca los datos originales). */
function scaleEnemies(defs: Record<string, EnemyDef>, factor: number): Record<string, EnemyDef> {
  if (factor === 1) return defs;
  return Object.fromEntries(
    Object.entries(defs).map(([id, d]) => [
      id,
      { ...d, script: d.script.map((i) => (i.kind === 'attack' || i.kind === 'block' ? { ...i, amount: Math.round(i.amount * factor) } : i)) },
    ]),
  );
}

export const encounterKind = (type: NodeType): EncounterKind | null =>
  type === 'combat' || type === 'elite' || type === 'boss' ? type : null;

/** Crea el combate con el equipo, el mazo, la niebla, el Presagio y el cinturón de la run. */
export function combatFromExpedition(e: Expedition, kind: EncounterKind): CombatState {
  const { run } = e;
  e.inCombat = true;
  const act = Math.min(e.act, ACT_ENCOUNTERS.length - 1);
  const encounter = kind === 'boss' ? BOSS_ENCOUNTERS[Math.min(e.act, BOSS_ENCOUNTERS.length - 1)] : run.rng.pick(ACT_ENCOUNTERS[act][kind]);
  const actHp = F.actScaling.hp[e.act] ?? 1;
  const actAttack = F.actScaling.attack[e.act] ?? 1;
  const diff = modsOf(e);
  const mods = combatMods(run.mist, kind === 'boss');
  for (const en of encounter) (e.encounters[en.defId] ??= { seen: 0, defeated: 0 }).seen++;
  return startCombat({
    seed: 1 + run.rng.int(2 ** 31 - 1),
    allies: run.champions.map((c) => ({
      id: c.id, name: c.name, pos: c.pos, hp: c.hp, maxHp: c.maxHp, stress: c.stress, crisis: CRISIS[c.id], stats: finalStatsFor(e, c.id),
    })),
    enemies: encounter.map((en, i) => ({ uid: `e${i + 1}`, defId: en.defId, pos: en.pos, boss: kind === 'boss' && i === 0 })),
    deck: e.deck,
    cards: CARDS,
    enemyDefs: scaleEnemies(ENEMIES, diff.enemyAttack[kind] * actAttack),
    omen: run.omen,
    mods: { ...mods, hpMultiplier: mods.hpMultiplier * diff.enemyHp[kind] * actHp },
    belt: run.belt,
    relics: run.relics,
    gear: run.champions.flatMap((c) => e.gear[c.id].filter((g): g is string => !!g).map((gearId) => ({ wearer: c.id, gearId }))),
    spentGear: e.spentGear,
  });
}

/** Herida grave: −10 % de vida máxima (con tope). `recover`: el derribado vuelve en pie con una parte de su vida. */
function applyWound(e: Expedition, c: RunChampion, recover: boolean): void {
  e.wounds[c.id] = Math.min(F.wound.cap, e.wounds[c.id] + 1);
  syncMaxHp(e, c);
  if (recover) {
    c.hp = Math.ceil(c.maxHp * F.wound.recoverHpFraction);
    c.downed = false;
  }
}

/** Muerte permanente (Ascensión 10): sale del equipo, su gear vuelve al inventario y sus cartas salen del mazo. */
function killChampion(e: Expedition, c: RunChampion): void {
  e.run.champions = e.run.champions.filter((x) => x !== c);
  e.dead.push(c.id);
  e.inventory.push(...e.gear[c.id].filter((g): g is string => !!g));
  e.gear[c.id] = e.gear[c.id].map(() => null);
  e.deck = e.deck.filter((id) => deckCardDef(id).owner !== c.id);
}

/**
 * Cierra el combate: vuelca el estado de los aliados en la run. Derrota → fin de la expedición (devuelve null).
 * Victoria → botín; los derribados sobreviven con una herida grave; vencer al jefe gana la expedición.
 */
export function finishCombat(e: Expedition, s: CombatState, kind: EncounterKind): ExpeditionRewards | null {
  if (s.outcome === 'ongoing') throw new Error('El combate no ha terminado');
  e.inCombat = false;
  e.spentGear = [...s.spentGear];
  for (const a of alliesAfter(s)) {
    const c = e.run.champions.find((x) => x.id === a.id)!;
    c.hp = a.hp;
    c.stress = a.stress;
    c.downed = a.downed;
  }
  if (s.outcome === 'lost') {
    e.status = 'defeat';
    return null;
  }
  const diff = modsOf(e);
  const relicNotes = combatEndNotes(e); // antes de las heridas: los derribados no se curan
  for (const c of [...e.run.champions]) {
    if (c.downed) diff.permadeath ? killChampion(e, c) : applyWound(e, c, true);
    else if (diff.permadeath && s.fallen.includes(c.id)) applyWound(e, c, false); // reanimado: sobrevive, pero herido
  }
  if (!e.run.champions.length) {
    e.status = 'defeat';
    return null;
  }
  for (const defId of Object.values(s.enemyOf)) (e.encounters[defId] ??= { seen: 0, defeated: 0 }).defeated++;
  e.stats.combats++;
  if (kind === 'elite') e.stats.elites++;
  const lastAct = e.act >= F.acts - 1;
  if (kind === 'boss') {
    if (lastAct) e.status = 'victory';
    else e.actCleared = true;
  }
  const base = rollRewards(e.run, kind, BASE_GOLD[kind]);
  base.gold = Math.round(base.gold * diff.gold * (F.actScaling.gold[e.act] ?? 1));
  const pool = e.run.rng.weightedShuffle(cardPool(e), (c) => CONFIG.cardRarityWeights[c.rarity]).map((c) => c.id);
  const potion = e.run.rng.next() < CONFIG.potions.drop[kind] * diff.potionDrop ? e.run.rng.pick(Object.keys(POTIONS) as PotionId[]) : undefined;
  const gear = e.run.rng.next() < CONFIG.gear.dropChance[kind] ? pickGear(e.run.rng, CONFIG.gear.rarityWeights[kind], CONFIG.gear.options) : undefined;
  const fresh = e.run.rng.shuffle(relicPool(e).map((r) => r.id));
  const relicIds = fresh.slice(0, base.relics);
  const bossRelics =
    kind === 'boss' && !lastAct ? e.run.rng.shuffle(RELIC_LIST.filter((r) => r.rarity === 'boss' && !e.run.relics.includes(r.id)).map((r) => r.id)).slice(0, 3) : undefined;
  return { ...base, cards: pool.slice(0, base.cardOptions), potion, gear, relicIds, relicNotes, bossRelics };
}

/** `count` objetos distintos con probabilidad ponderada por rareza (sin reposición). */
export function pickGear(rng: Rng, weights: Record<'common' | 'rare' | 'legendary', number>, count: number): string[] {
  const pool = GEAR_LIST.filter((g) => weights[g.rarity] > 0);
  const out: string[] = [];
  while (out.length < count && pool.length) {
    const total = pool.reduce((a, g) => a + weights[g.rarity], 0);
    let r = rng.next() * total;
    const i = pool.findIndex((g) => (r -= weights[g.rarity]) < 0);
    out.push(pool.splice(i < 0 ? pool.length - 1 : i, 1)[0].id);
  }
  return out;
}

/**
 * Recoge un objeto del botín (`null` = omitir): va al inventario y, con `equipOn`, se equipa enseguida.
 * Atómico: si no se puede equipar (campeón muerto, en combate…) no se recoge nada.
 */
export function claimGear(e: Expedition, gearId: string | null, equipOn?: ChampionId): void {
  if (gearId === null) return;
  if (!GEAR[gearId]) throw new Error(`Objeto desconocido: ${gearId}`);
  if (equipOn && !e.run.champions.some((c) => c.id === equipOn)) throw new Error('Ese campeón ha muerto');
  if (equipOn && e.inCombat) throw new Error('No se puede cambiar el equipo en combate');
  if (equipOn && freeSlot(e, equipOn) === null) throw new Error('Sin huecos libres: equípalo desde Equipo');
  e.inventory.push(gearId);
  if (equipOn) equip(e, equipOn, gearId);
}

/** Recoge la poción del botín. Con el cinturón lleno hay que decir qué hueco sustituir (o `'new'` para descartarla). */
export function claimPotion(e: Expedition, id: PotionId, slot?: number | 'new'): 'added' | 'replaced' | 'discarded' | 'full' {
  if (addPotion(e.run.belt, id)) return 'added';
  if (slot === undefined) return 'full';
  resolveFullBelt(e.run.belt, id, slot);
  return slot === 'new' ? 'discarded' : 'replaced';
}

/** Cartas que pueden salir como botín, en tienda o en eventos: solo las de campeones que siguen vivos y ya desbloqueadas. */
export const cardPool = (e: Expedition) =>
  CARD_LIST.filter((c) => e.run.champions.some((ch) => ch.id === c.owner) && !e.locked.cards.includes(c.id));

/** Reliquias que pueden salir (botín, tienda, tesoro, eventos): ni las de jefe, ni las que ya se tienen, ni las aún bloqueadas. */
export const relicPool = (e: Expedition) =>
  RELIC_LIST.filter((r) => r.rarity !== 'boss' && !e.run.relics.includes(r.id) && !e.locked.relics.includes(r.id));

export function claimRewards(e: Expedition, r: Rewards & { relicIds?: string[] }): void {
  e.run.gold += r.gold;
  for (const id of r.relicIds ?? []) if (!e.run.relics.includes(id)) e.run.relics.push(id);
}

/** Elige una carta del botín (`null` = omitir). */
export function claimCard(e: Expedition, defId: string | null): void {
  if (defId === null) return;
  if (!CARDS[defId]) throw new Error(`Carta desconocida: ${defId}`);
  if (!e.run.champions.some((c) => c.id === CARDS[defId].owner)) throw new Error('Su campeón ha muerto');
  e.deck.push(defId);
}

/** Cura una herida del campeón más herido y le devuelve esa parte de vida máxima. Lanza un error si nadie tiene heridas. */
export function healWound(e: Expedition): void {
  const worst = [...e.run.champions].sort((a, b) => e.wounds[b.id] - e.wounds[a.id])[0];
  if (!worst || !e.wounds[worst.id]) throw new Error('Nadie tiene heridas');
  e.wounds[worst.id]--;
  syncMaxHp(e, worst);
}

/** Heridas de los campeones que siguen vivos (las de un muerto ya no se pueden tratar). */
export const livingWounds = (e: Expedition): number => e.run.champions.reduce((a, c) => a + e.wounds[c.id], 0);

/** Mejora la carta en la posición `deckIndex` del mazo (la marca con «+»). */
export function upgradeCard(e: Expedition, deckIndex: number): void {
  const id = e.deck[deckIndex];
  if (!id || !CARDS[baseCardId(id)]) throw new Error('Esa carta no está en el mazo');
  if (isUpgradedId(id)) throw new Error('Esa carta ya está mejorada');
  if (!CARDS[id].upgrade) throw new Error('Esa carta no tiene mejora');
  e.deck[deckIndex] = upgradedId(id);
}

/** Una acción de descanso por parada (curar, calmar, tratar una herida o forjar una carta) y, aparte, avivar la hoguera. */
export function rest(e: Expedition, action: RestAction, deckIndex?: number): void {
  if (action === 'stoke') {
    if (e.stoked) throw new Error('La hoguera ya está avivada');
    stokeFire(e.run);
    e.stoked = true;
    return;
  }
  if (e.restUsed) throw new Error('Ya descansaste en esta parada');
  if (action === 'heal') {
    for (const c of e.run.champions)
      if (!c.downed) c.hp = Math.min(c.maxHp, c.hp + Math.floor(c.maxHp * modsOf(e).restHeal));
  } else if (action === 'upgrade') {
    if (deckIndex === undefined) throw new Error('Elige una carta');
    upgradeCard(e, deckIndex);
  } else if (action === 'calm') {
    for (const c of e.run.champions) c.stress = Math.max(0, c.stress - F.rest.stressRelief);
  } else {
    healWound(e);
  }
  e.restUsed = true;
}

/** Elige la reliquia de jefe (`null` = ninguna). Solo vale una de las ofrecidas. */
export function claimBossRelic(e: Expedition, offered: string[], id: string | null): void {
  if (id === null) return;
  if (!offered.includes(id)) throw new Error('Esa reliquia no está en el botín');
  if (e.run.relics.includes(id)) throw new Error('Ya tienes esa reliquia');
  e.run.relics.push(id);
}

/**
 * Empieza el siguiente acto tras vencer a su jefe: mapa nuevo, toda la vida perdida curada (los derribados se levantan con una herida
 * ya puesta al acabar el combate), algo menos de estrés y la Niebla al nivel de partida del acto.
 */
export function advanceAct(e: Expedition): void {
  if (!e.actCleared) throw new Error('Aún no has vencido al jefe de este acto');
  e.act++;
  e.actCleared = false;
  const mods = modsOf(e);
  e.map = generateMap(mapRng(e.seed, e.act), mods.restWeight, mods.eliteWeight, e.act);
  e.currentId = null;
  e.run.mist = F.actStartMist[e.act] ?? 0;
  for (const c of e.run.champions) {
    c.downed = false;
    c.hp = c.maxHp;
    c.stress = Math.max(0, c.stress - F.actCalm);
  }
}

/** Piso alcanzado contando los actos anteriores (1 = primer piso del primer acto). */
export function floorReached(e: Expedition): number {
  const here = e.visited.map((id) => e.map.nodes.find((n) => n.id === id)?.floor ?? -1);
  return e.act * F.floors + Math.max(-1, ...here) + 1;
}

/** Retirada: acaba la expedición y conserva solo parte del oro. */
export function retreat(e: Expedition): void {
  const before = e.run.gold;
  e.run.gold = Math.floor(before * modsOf(e).retreatGold);
  e.retreat = { before, kept: e.run.gold };
  e.status = 'retreat';
}

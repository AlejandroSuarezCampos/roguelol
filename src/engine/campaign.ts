import { CHAMPION_IDS } from '../data/champions';
import { CONFIG } from './config';
import type { Expedition } from './expedition';
import type { ChampionId } from './types';

/**
 * Reglas de campaña (spec §14, elegidas por el usuario el 2026-11-25): lo que le queda a cada campeón entre expediciones.
 * Las heridas graves se arrastran y la mitad del estrés también; quien no va a una expedición descansa durante ella; quien muere
 * para siempre en Ascensión 10 no se puede llevar en las 2 expediciones siguientes. Los desafíos diarios no tocan la campaña.
 */
export interface ChampionRecord {
  wounds: number;
  stress: number;
  /** Expediciones que aún tiene que pasar sin salir (tras morir en Ascensión 10). */
  lockedRuns: number;
}

export type Campaign = Partial<Record<ChampionId, ChampionRecord>>;

const C = CONFIG.campaign;
const blank = (): ChampionRecord => ({ wounds: 0, stress: 0, lockedRuns: 0 });
const clean = (r: ChampionRecord) => !r.wounds && !r.stress && !r.lockedRuns;

/** Estado de campaña de un campeón (sano si no hay registro). */
export const recordOf = (c: Campaign, id: ChampionId): ChampionRecord => ({ ...blank(), ...c[id] });

function put(c: Campaign, id: ChampionId, r: ChampionRecord): void {
  if (clean(r)) delete c[id];
  else c[id] = r;
}

/** Vuelca en la campaña cómo acabó una expedición (no se llama con los desafíos diarios). */
export function applyRunToCampaign(c: Campaign, e: Expedition): void {
  for (const id of CHAMPION_IDS) {
    const r = recordOf(c, id);
    if (r.lockedRuns > 0) r.lockedRuns--;
    if (!e.party.includes(id)) {
      // Descansa mientras los demás están fuera.
      r.wounds = Math.max(0, r.wounds - C.restWounds);
      r.stress = Math.max(0, r.stress - C.restStress);
    } else if (e.dead.includes(id)) {
      r.wounds = 0;
      r.stress = 0;
      r.lockedRuns = C.deathLockRuns;
    } else {
      const champ = e.run.champions.find((x) => x.id === id);
      r.wounds = Math.min(CONFIG.expedition.wound.cap, e.wounds[id] ?? 0);
      r.stress = Math.floor((champ?.stress ?? 0) * C.stressCarry);
    }
    put(c, id, r);
  }
}

/** ¿Se puede llevar a este campeón a una expedición (por la campaña)? */
export const campaignReady = (c: Campaign, id: ChampionId): boolean => recordOf(c, id).lockedRuns === 0;

/** Precio en Esquirlas de curar una herida o de quitar `CONFIG.campaign.treatStress` de estrés en el sanatorio. */
export const SANATORIUM = { wound: C.woundPrice, stress: C.stressPrice };

/** Sanatorio del menú: cura una herida o quita estrés a un campeón pagando Esquirlas. Devuelve el nuevo saldo. */
export function treatInSanatorium(c: Campaign, shards: number, id: ChampionId, what: 'wound' | 'stress'): number {
  const r = recordOf(c, id);
  const price = SANATORIUM[what];
  if (what === 'wound' && !r.wounds) throw new Error('No tiene heridas');
  if (what === 'stress' && !r.stress) throw new Error('No tiene estrés');
  if (shards < price) throw new Error(`Esquirlas insuficientes (faltan ${price - shards})`);
  if (what === 'wound') r.wounds--;
  else r.stress = Math.max(0, r.stress - C.treatStress);
  put(c, id, r);
  return shards - price;
}

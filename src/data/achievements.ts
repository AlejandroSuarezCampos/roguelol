import type { Expedition } from '../engine/expedition';
import type { MetaState } from '../engine/meta';

export interface AchievementDef {
  id: string;
  name: string;
  text: string;
  /** Esquirlas que da la primera vez que se consigue. */
  shards: number;
  /** Se comprueba al terminar cada expedición, con el progreso ya actualizado. */
  check: (meta: MetaState, e: Expedition) => boolean;
}

const won = (e: Expedition) => e.status === 'victory';

/** Logros (provisionales). Cada uno da Esquirlas una sola vez. */
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_steps', name: 'Primeros pasos', text: 'Termina una expedición.', shards: 10, check: () => true },
  { id: 'act2', name: 'Más allá del Barón', text: 'Llega al acto 2.', shards: 15, check: (_m, e) => e.act >= 1 },
  { id: 'act3', name: 'Ante el Rey Arruinado', text: 'Llega al acto 3.', shards: 20, check: (_m, e) => e.act >= 2 },
  { id: 'victory', name: 'Runaterra resiste', text: 'Gana una expedición.', shards: 40, check: (_m, e) => won(e) },
  { id: 'asc5', name: 'Ascendido', text: 'Gana una expedición en Ascensión 5 o más.', shards: 60, check: (_m, e) => won(e) && e.ascension >= 5 },
  { id: 'asc10', name: 'Más allá de la Niebla', text: 'Gana una expedición en Ascensión 10.', shards: 100, check: (_m, e) => won(e) && e.ascension >= 10 },
  { id: 'flawless', name: 'Nadie se queda atrás', text: 'Gana sin ninguna herida grave en el equipo.', shards: 50,
    check: (_m, e) => won(e) && !e.dead.length && e.run.champions.every((c) => !e.wounds[c.id]) },
  { id: 'elites5', name: 'Cazador de élites', text: 'Vence a 5 élites en una expedición.', shards: 30, check: (_m, e) => e.stats.elites >= 5 },
  { id: 'relics10', name: 'Coleccionista', text: 'Termina una expedición con 10 reliquias o más.', shards: 30, check: (_m, e) => e.run.relics.length >= 10 },
  { id: 'rich', name: 'Bolsa llena', text: 'Termina una expedición con 300 de oro o más.', shards: 20, check: (_m, e) => e.run.gold >= 300 },
  { id: 'sharp', name: 'Mazo afilado', text: 'Termina una expedición con 10 cartas mejoradas o más.', shards: 20,
    check: (_m, e) => e.deck.filter((id) => id.endsWith('+')).length >= 10 },
  { id: 'bestiary', name: 'Bestiario', text: 'Descubre 20 enemigos distintos.', shards: 30, check: (m) => Object.keys(m.bestiary).length >= 20 },
  { id: 'veteran', name: 'Veterano', text: 'Gana 100 combates en total.', shards: 40, check: (m) => m.history.combatsWon >= 100 },
  { id: 'patron', name: 'Mecenas', text: 'Desbloquea 10 cosas.', shards: 25, check: (m) => m.unlocked.length >= 10 },
  { id: 'daily', name: 'Reto del día', text: 'Termina un desafío diario.', shards: 15, check: (_m, e) => !!e.daily },
  { id: 'fairy', name: 'Hada madrina', text: 'Gana una expedición con Lulu en el equipo.', shards: 20, check: (_m, e) => won(e) && e.party.includes('lulu') },
];

export const ACHIEVEMENT_BY_ID: Record<string, AchievementDef> = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

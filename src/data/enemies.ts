import type { EnemyDef, Pos } from '../engine/types';

export type EncounterKind = 'combat' | 'elite' | 'boss';
export interface EncounterEnemy {
  defId: string;
  pos: Pos;
}

/** Enemigos provisionales. Las intenciones apuntan a la posición del aliado (1 = frente). */
export const ENEMIES: Record<string, EnemyDef> = {
  wolf: { id: 'wolf', name: 'Gran lobo sombrío', maxHp: 68, idealPositions: [1], positionBonus: 3, stats: { armor: 10 },
    script: [{ kind: 'attack', amount: 35, target: 1 }, { kind: 'attack', amount: 31, target: 2 }, { kind: 'stress', amount: 10, target: 3 }] },
  sentinel: { id: 'sentinel', name: 'Centinela azul', maxHp: 81, stats: { armor: 20, mr: 20 },
    script: [{ kind: 'block', amount: 31 }, { kind: 'attack', amount: 41, target: 2 }, { kind: 'stress', amount: 8, target: 4 }] },
  gromp: { id: 'gromp', name: 'Gromp', maxHp: 58, stats: { armor: 10 },
    script: [{ kind: 'attack', amount: 25, target: 3, crit: true }, { kind: 'reposition', to: 1 }, { kind: 'attack', amount: 33, target: 1 }] },
  scuttler: { id: 'scuttler', name: 'Picoaguzado', maxHp: 38, idealPositions: [3, 4], positionBonus: 3,
    script: [{ kind: 'attack', amount: 20, target: 4 }, { kind: 'attack', amount: 20, target: 3 }] },
  herald: { id: 'herald', name: 'Heraldo de la Grieta', maxHp: 164, idealPositions: [1], positionBonus: 4, stats: { armor: 25, mr: 20 },
    script: [{ kind: 'attack', amount: 51, target: 1 }, { kind: 'block', amount: 45 }, { kind: 'attack', amount: 41, target: 3, crit: true }, { kind: 'stress', amount: 14, target: 2 }] },
  // Dragones elementales (élites): cada uno con su estilo — el infernal pega fuerte, el oceánico se protege, el de montaña
  // aguanta y el de nube golpea muchas veces.
  drake_fire: { id: 'drake_fire', name: 'Dragón infernal', maxHp: 185, idealPositions: [1], positionBonus: 4, stats: { armor: 20, mr: 15 },
    script: [{ kind: 'attack', amount: 54, target: 1, damageType: 'magic' }, { kind: 'attack', amount: 44, target: 2, crit: true }, { kind: 'stress', amount: 10, target: 3 }] },
  drake_water: { id: 'drake_water', name: 'Dragón oceánico', maxHp: 200, stats: { armor: 20, mr: 20 },
    script: [{ kind: 'block', amount: 40 }, { kind: 'attack', amount: 44, target: 1 }, { kind: 'attack', amount: 38, target: 3, damageType: 'magic' }] },
  drake_earth: { id: 'drake_earth', name: 'Dragón de montaña', maxHp: 215, stats: { armor: 40, mr: 10 },
    script: [{ kind: 'block', amount: 50 }, { kind: 'attack', amount: 52, target: 1 }, { kind: 'stress', amount: 12, target: 2 }] },
  drake_air: { id: 'drake_air', name: 'Dragón de nube', maxHp: 165, idealPositions: [3, 4], positionBonus: 3, stats: { armor: 15, mr: 15 },
    script: [{ kind: 'attack', amount: 30, target: 1 }, { kind: 'attack', amount: 30, target: 4 }, { kind: 'attack', amount: 28, target: 2, crit: true }, { kind: 'stress', amount: 8, target: 3 }] },
  // Campamentos y súbditos de la Grieta (actos 1–3) y élites propias de cada acto.
  krug: { id: 'krug', name: 'Krug antiguo', maxHp: 90, idealPositions: [1], positionBonus: 3, stats: { armor: 25 },
    script: [{ kind: 'attack', amount: 30, target: 1 }, { kind: 'block', amount: 25 }, { kind: 'attack', amount: 34, target: 1 }] },
  krugmini: { id: 'krugmini', name: 'Krug', maxHp: 40, stats: { armor: 15 },
    script: [{ kind: 'attack', amount: 18, target: 2 }, { kind: 'attack', amount: 18, target: 1 }] },
  brambleback: { id: 'brambleback', name: 'Brambleback rojo', maxHp: 85, idealPositions: [1], positionBonus: 3, stats: { armor: 15, mr: 10 },
    script: [{ kind: 'attack', amount: 36, target: 1 }, { kind: 'attack', amount: 28, target: 2, damageType: 'magic' }, { kind: 'block', amount: 20 }] },
  murkwolfmini: { id: 'murkwolfmini', name: 'Lobo sombrío', maxHp: 32,
    script: [{ kind: 'attack', amount: 18, target: 3 }, { kind: 'attack', amount: 18, target: 2 }] },
  razorbeakmini: { id: 'razorbeakmini', name: 'Picoaguzado menor', maxHp: 24, idealPositions: [3, 4], positionBonus: 2,
    script: [{ kind: 'attack', amount: 14, target: 4 }, { kind: 'attack', amount: 14, target: 3 }] },
  minion_melee: { id: 'minion_melee', name: 'Súbdito cuerpo a cuerpo', maxHp: 45, stats: { armor: 10 },
    script: [{ kind: 'attack', amount: 22, target: 1 }, { kind: 'attack', amount: 20, target: 2 }] },
  minion_ranged: { id: 'minion_ranged', name: 'Súbdito a distancia', maxHp: 30, idealPositions: [3, 4], positionBonus: 2,
    script: [{ kind: 'attack', amount: 20, target: 2, damageType: 'magic' }, { kind: 'attack', amount: 20, target: 3, damageType: 'magic' }] },
  minion_siege: { id: 'minion_siege', name: 'Súbdito de asedio', maxHp: 60, stats: { armor: 20 },
    script: [{ kind: 'block', amount: 20 }, { kind: 'attack', amount: 40, target: 1 }] },
  minion_super: { id: 'minion_super', name: 'Súbdito súper', maxHp: 90, idealPositions: [1], positionBonus: 3, stats: { armor: 25, mr: 15 },
    script: [{ kind: 'attack', amount: 38, target: 1 }, { kind: 'attack', amount: 34, target: 2 }, { kind: 'stress', amount: 8, target: 1 }] },
  voidgrub: { id: 'voidgrub', name: 'Larva del Vacío', maxHp: 55, idealPositions: [1, 2], positionBonus: 2, stats: { armor: 10, mr: 10 },
    script: [{ kind: 'attack', amount: 22, target: 1 }, { kind: 'stress', amount: 6, target: 2 }, { kind: 'attack', amount: 20, target: 3, damageType: 'magic' }] },
  drake_hextech: { id: 'drake_hextech', name: 'Dragón hextech', maxHp: 190, idealPositions: [2, 3], positionBonus: 3, stats: { armor: 20, mr: 20 },
    script: [{ kind: 'attack', amount: 34, target: 1 }, { kind: 'attack', amount: 32, target: 3, crit: true }, { kind: 'block', amount: 30 }, { kind: 'attack', amount: 30, target: 2, damageType: 'magic' }] },
  drake_chemtech: { id: 'drake_chemtech', name: 'Dragón químtech', maxHp: 200, stats: { armor: 25, mr: 15 },
    script: [{ kind: 'attack', amount: 46, target: 1, damageType: 'magic' }, { kind: 'stress', amount: 14, target: 3 }, { kind: 'block', amount: 40 }] },
  drake_ruined: { id: 'drake_ruined', name: 'Dragón arruinado', maxHp: 210, idealPositions: [1], positionBonus: 4, stats: { armor: 20, mr: 25 },
    script: [{ kind: 'attack', amount: 48, target: 1, damageType: 'magic' }, { kind: 'stress', amount: 16, target: 2 }, { kind: 'attack', amount: 40, target: 3 }] },
  atakhan: { id: 'atakhan', name: 'Atakhan', maxHp: 240, idealPositions: [1], positionBonus: 5, stats: { armor: 30, mr: 25 },
    script: [{ kind: 'attack', amount: 50, target: 1 }, { kind: 'stress', amount: 15, target: 2 }, { kind: 'attack', amount: 44, target: 3, crit: true }, { kind: 'block', amount: 50 }] },
  // Jefes de los actos 1, 2 y 3: el Barón Nashor, el Dragón anciano y Viego.
  elder: { id: 'elder', name: 'Dragón anciano', maxHp: 350, stats: { armor: 25, mr: 30 },
    script: [{ kind: 'attack', amount: 52, target: 1, damageType: 'magic' }, { kind: 'stress', amount: 18, target: 2 }, { kind: 'block', amount: 50 }, { kind: 'attack', amount: 46, target: 2, crit: true }] },
  baron: { id: 'baron', name: 'Barón Nashor', maxHp: 360, idealPositions: [1], positionBonus: 5, stats: { armor: 30, mr: 30 },
    script: [{ kind: 'attack', amount: 58, target: 1 }, { kind: 'block', amount: 60 }, { kind: 'attack', amount: 40, target: 4, damageType: 'magic' }, { kind: 'stress', amount: 14, target: 3 }] },
  viego: { id: 'viego', name: 'Viego, el Rey Arruinado', maxHp: 302, stats: { armor: 25, mr: 25 },
    script: [{ kind: 'attack', amount: 56, target: 1 }, { kind: 'stress', amount: 16, target: 2 }, { kind: 'block', amount: 56 }, { kind: 'attack', amount: 45, target: 3, crit: true }] },
};

const E = (defId: string, pos: Pos): EncounterEnemy => ({ defId, pos });

/**
 * Encuentros de cada acto (índice = acto). El acto 1 es la jungla de la Grieta, el 2 el río de los dragones y las oleadas de súbditos, y el 3
 * la base enemiga con súbditos súper, Atakhan y los dragones más peligrosos. Cada acto tiene sus 3–4 élites propias.
 */
export const ACT_ENCOUNTERS: Record<'combat' | 'elite', EncounterEnemy[][]>[] = [
  {
    combat: [
      [E('wolf', 1), E('scuttler', 3)],
      [E('sentinel', 1), E('scuttler', 2)],
      [E('gromp', 1), E('gromp', 2)],
      [E('wolf', 1), E('gromp', 2)],
      [E('krug', 1), E('krugmini', 2)],
      [E('brambleback', 1), E('murkwolfmini', 2), E('murkwolfmini', 3)],
      [E('razorbeakmini', 2), E('razorbeakmini', 3), E('scuttler', 4)],
    ],
    elite: [
      [E('herald', 1), E('scuttler', 3)],
      [E('voidgrub', 1), E('voidgrub', 2), E('voidgrub', 3)],
      [E('drake_air', 2), E('scuttler', 4)],
    ],
  },
  {
    combat: [
      [E('minion_melee', 1), E('minion_melee', 2), E('minion_ranged', 3)],
      [E('minion_siege', 1), E('minion_ranged', 3)],
      [E('krug', 1), E('krugmini', 2), E('krugmini', 3)],
      [E('brambleback', 1), E('wolf', 2)],
      [E('sentinel', 1), E('razorbeakmini', 3), E('razorbeakmini', 4)],
    ],
    elite: [
      [E('drake_fire', 1)],
      [E('drake_water', 1), E('scuttler', 3)],
      [E('drake_hextech', 2), E('minion_ranged', 4)],
    ],
  },
  {
    combat: [
      [E('minion_super', 1), E('minion_ranged', 3)],
      [E('minion_siege', 1), E('minion_melee', 2), E('minion_ranged', 3)],
      [E('wolf', 1), E('brambleback', 2)],
      [E('krug', 1), E('minion_ranged', 3), E('minion_ranged', 4)],
      [E('minion_super', 1), E('minion_siege', 2)],
    ],
    elite: [
      [E('atakhan', 1)],
      [E('drake_ruined', 1), E('scuttler', 3)],
      [E('drake_chemtech', 1), E('minion_ranged', 3)],
      [E('drake_earth', 1), E('minion_melee', 2)],
    ],
  },
];

/** Un jefe por acto, en orden: Barón Nashor, Dragón anciano y Viego. */
export const BOSS_ENCOUNTERS: EncounterEnemy[][] = [
  [E('baron', 1), E('scuttler', 4)],
  [E('elder', 1), E('scuttler', 3)],
  [E('viego', 1), E('scuttler', 4)],
];

/** Todos los encuentros (de todos los actos), por tipo. */
export const ENCOUNTERS: Record<EncounterKind, EncounterEnemy[][]> = {
  combat: ACT_ENCOUNTERS.flatMap((a) => a.combat),
  elite: ACT_ENCOUNTERS.flatMap((a) => a.elite),
  boss: BOSS_ENCOUNTERS,
};

/** Oro base del botín por tipo de combate. */
export const BASE_GOLD: Record<EncounterKind, number> = { combat: 30, elite: 60, boss: 120 };

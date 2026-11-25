import { describe, expect, it } from 'vitest';
import { ENEMY_ART } from '../../src/data/art';
import { ACT_ENCOUNTERS, ENEMIES } from '../../src/data/enemies';
import { combatFromExpedition, createExpedition } from '../../src/engine/expedition';

describe('enemigos por acto', () => {
  it('hay al menos 25 enemigos, todos con arte, y cada acto tiene sus combates y al menos 3 élites', () => {
    expect(Object.keys(ENEMIES).length).toBeGreaterThanOrEqual(25);
    for (const id of Object.keys(ENEMIES)) expect(ENEMY_ART[id], id).toBeTruthy();
    expect(ACT_ENCOUNTERS).toHaveLength(3);
    for (const a of ACT_ENCOUNTERS) {
      expect(a.combat.length).toBeGreaterThanOrEqual(5);
      expect(a.elite.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('cada acto tiene élites propias que no salen en los otros actos', () => {
    const key = (enc: { defId: string }[]) => enc.map((x) => x.defId).join('+');
    ACT_ENCOUNTERS.forEach((a, i) => {
      const others = ACT_ENCOUNTERS.filter((_, j) => j !== i).flatMap((o) => o.elite.map(key));
      expect(a.elite.map(key).filter((k) => !others.includes(k)).length).toBeGreaterThanOrEqual(3);
    });
  });

  it('el combate sale del grupo del acto en curso', () => {
    for (let act = 0; act < 3; act++) {
      const ids = new Set(ACT_ENCOUNTERS[act].elite.flatMap((enc) => enc.map((x) => x.defId)));
      for (let seed = 1; seed <= 20; seed++) {
        const e = createExpedition(seed);
        e.act = act;
        const s = combatFromExpedition(e, 'elite');
        for (const defId of Object.values(s.enemyOf)) expect(ids.has(defId), `${act} ${defId}`).toBe(true);
      }
    }
  });
});

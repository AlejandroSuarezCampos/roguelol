import { describe, expect, it } from 'vitest';
import { CARDS } from '../../src/data/cards';
import { ASCENSION_LEVELS, MAX_ASCENSION, ascensionMods } from '../../src/data/ascension';
import { ENEMIES } from '../../src/data/enemies';
import { CONFIG } from '../../src/engine/config';
import { combatFromExpedition, createExpedition, finishCombat, generateMap, livingWounds, rest, type Expedition } from '../../src/engine/expedition';
import { equip } from '../../src/engine/gear';
import { Rng } from '../../src/engine/rng';
import { openShop, removalPrice } from '../../src/engine/shop';
import { applyDamage } from '../../src/engine/units';

const TOP = MAX_ASCENSION;
const N = ascensionMods(TOP);

const won = (e: Expedition, kind: 'combat' | 'elite' | 'boss' = 'combat') => {
  const s = combatFromExpedition(e, kind);
  for (const u of s.units) if (u.side === 'enemy') { u.hp = 0; u.downed = true; }
  s.outcome = 'won';
  return s;
};

describe('niveles', () => {
  it('son 10, numerados y acumulativos: cada nivel es igual o más duro que el anterior', () => {
    expect(ASCENSION_LEVELS.map((l) => l.level)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (let l = 1; l <= TOP; l++) {
      const a = ascensionMods(l - 1);
      const b = ascensionMods(l);
      for (const k of ['combat', 'elite', 'boss'] as const) {
        expect(b.enemyHp[k]).toBeGreaterThanOrEqual(a.enemyHp[k]);
        expect(b.enemyAttack[k]).toBeGreaterThanOrEqual(a.enemyAttack[k]);
      }
      expect(b.eliteWeight).toBeGreaterThanOrEqual(a.eliteWeight);
      expect(b.restWeight).toBeLessThanOrEqual(a.restWeight);
      expect(b.restHeal).toBeLessThanOrEqual(a.restHeal);
      expect(b.gold).toBeLessThanOrEqual(a.gold);
      expect(b.shopPrice).toBeGreaterThanOrEqual(a.shopPrice);
      expect(JSON.stringify(b), `nivel ${l} no cambia nada`).not.toBe(JSON.stringify(a));
    }
  });

  it('sin Ascensión no hay modificadores y solo el nivel 10 trae la muerte permanente', () => {
    const z = ascensionMods(0);
    expect(z.enemyHp).toEqual({ combat: 1, elite: 1, boss: 1 });
    expect(z.restHeal).toBe(CONFIG.expedition.rest.healFraction);
    expect(ascensionMods(9).permadeath).toBe(false);
    expect(N.permadeath).toBe(true);
  });

  it('una expedición no tiene Ascensión salvo que se pida, y empieza con el estrés del nivel', () => {
    expect(createExpedition(1).ascension).toBe(0);
    const e = createExpedition(1, 6);
    expect(e.ascension).toBe(6);
    expect(e.run.champions.every((c) => c.stress === ascensionMods(6).startStress)).toBe(true);
    expect(createExpedition(1).run.champions.every((c) => c.stress === 0)).toBe(true);
  });
});

describe('modificadores', () => {
  it('la Ascensión escala vida, ataque y bloqueo de los enemigos según el encuentro; sin ella no toca nada', () => {
    const normal = combatFromExpedition(createExpedition(4), 'combat');
    const hard = combatFromExpedition(createExpedition(4, TOP), 'combat');
    const foe = (s: typeof normal) => s.units.filter((u) => u.side === 'enemy')[0];
    expect(foe(hard).maxHp).toBe(Math.round(foe(normal).maxHp * N.enemyHp.combat));
    const def = (s: typeof normal) => s.enemyDefs[s.enemyOf[foe(s).id]];
    const base = ENEMIES[normal.enemyOf[foe(normal).id]];
    expect(def(normal).script).toEqual(base.script);
    base.script.forEach((i, k) => {
      const h = def(hard).script[k];
      if (i.kind === 'attack' || i.kind === 'block') expect((h as typeof i).amount).toBe(Math.round(i.amount * N.enemyAttack.combat));
      else expect(h).toEqual(i);
    });
  });

  it('el escalado no modifica los datos globales de enemigos', () => {
    const before = JSON.stringify(ENEMIES);
    combatFromExpedition(createExpedition(4, TOP), 'elite');
    expect(JSON.stringify(ENEMIES)).toBe(before);
  });

  it('en Ascensión alta hay menos descansos a mitad de camino, pero conserva el previo al jefe', () => {
    const rests = (w: number) => {
      let n = 0;
      for (let seed = 1; seed <= 200; seed++) {
        const m = generateMap(new Rng(seed), w);
        expect(m.nodes.filter((x) => x.floor === CONFIG.expedition.floors - 2).every((x) => x.type === 'rest')).toBe(true);
        n += m.nodes.filter((x) => x.type === 'rest' && x.floor < CONFIG.expedition.floors - 2).length;
      }
      return n;
    };
    expect(rests(N.restWeight)).toBeLessThan(rests(1) * 0.8);
  });

  it('en Ascensión alta hay más élites', () => {
    const elites = (w: number) => {
      let n = 0;
      for (let seed = 1; seed <= 200; seed++) n += generateMap(new Rng(seed), 1, w).nodes.filter((x) => x.type === 'elite').length;
      return n;
    };
    expect(elites(N.eliteWeight)).toBeGreaterThan(elites(1) * 1.3);
  });

  it('el descanso cura menos', () => {
    const e = createExpedition(3, TOP);
    e.run.champions[0].hp = 10;
    rest(e, 'heal');
    expect(e.run.champions[0].hp).toBe(10 + Math.floor(e.run.champions[0].maxHp * N.restHeal));
  });

  it('el oro del botín baja y el comerciante sube sus precios', () => {
    const normal = finishCombat(createExpedition(5), won(createExpedition(5)), 'combat')!;
    const e = createExpedition(5, TOP);
    const hard = finishCombat(e, won(e), 'combat')!;
    expect(hard.gold).toBeLessThan(normal.gold);
    const shopN = openShop(createExpedition(5));
    const eh = createExpedition(5, TOP);
    const shopH = openShop(eh);
    expect(shopH.cards[0].price).toBe(Math.round(shopN.cards[0].price * N.shopPrice));
    expect(removalPrice(eh)).toBe(Math.round(CONFIG.shop.removeCard * N.shopPrice));
  });

  it('suelta menos pociones con el tiempo', () => {
    let normal = 0, hard = 0;
    for (let i = 0; i < 300; i++) {
      const a = createExpedition(i);
      if (finishCombat(a, won(a), 'combat')!.potion) normal++;
      const b = createExpedition(i, TOP);
      if (finishCombat(b, won(b), 'combat')!.potion) hard++;
    }
    expect(hard).toBeLessThan(normal * 0.8);
  });
});

describe('muerte permanente', () => {
  const downLux = (s: ReturnType<typeof won>) => {
    const lux = s.units.find((u) => u.id === 'lux')!;
    applyDamage(s, lux, 9999);
  };

  it('sin muerte permanente, el derribado sobrevive con una herida grave', () => {
    const e = createExpedition(2);
    const s = won(e);
    downLux(s);
    finishCombat(e, s, 'combat');
    expect(e.run.champions.map((c) => c.id)).toContain('lux');
    expect(e.wounds.lux).toBe(1);
    expect(e.dead).toEqual([]);
  });

  it('en Ascensión 10, el que sigue derribado muere: sale del equipo, deja su gear y se llevan sus cartas', () => {
    const e = createExpedition(2, TOP);
    e.inventory.push('rabadon');
    equip(e, 'lux', 'rabadon');
    const deckBefore = e.deck.length;
    const luxCards = e.deck.filter((id) => CARDS[id].owner === 'lux').length;
    const s = won(e);
    downLux(s);
    finishCombat(e, s, 'combat');
    expect(e.run.champions.map((c) => c.id)).not.toContain('lux');
    expect(e.dead).toEqual(['lux']);
    expect(e.inventory).toContain('rabadon');
    expect(e.deck).toHaveLength(deckBefore - luxCards);
    expect(e.deck.every((id) => CARDS[id].owner !== 'lux')).toBe(true);
    expect(e.status).toBe('active');
  });

  it('el reanimado en combate sobrevive pero con una herida grave', () => {
    const e = createExpedition(2, TOP);
    const s = won(e);
    downLux(s);
    const lux = s.units.find((u) => u.id === 'lux')!;
    lux.downed = false;
    lux.hp = 20; // reanimado
    finishCombat(e, s, 'combat');
    expect(e.run.champions.map((c) => c.id)).toContain('lux');
    expect(e.wounds.lux).toBe(1);
    expect(e.run.champions.find((c) => c.id === 'lux')!.hp).toBeGreaterThan(0);
  });

  it('el combate recuerda quién cayó, aunque luego se reanime', () => {
    const e = createExpedition(2);
    const s = combatFromExpedition(e, 'combat');
    expect(s.fallen).toEqual([]);
    applyDamage(s, s.units.find((u) => u.id === 'soraka')!, 9999);
    applyDamage(s, s.units.find((u) => u.id === 'soraka')!, 9999);
    expect(s.fallen).toEqual(['soraka']);
  });

  it('si mueren los cuatro, derrota', () => {
    const e = createExpedition(2, TOP);
    const s = won(e);
    for (const u of s.units) if (u.side === 'ally') applyDamage(s, u, 9999);
    s.outcome = 'won'; // victoria por daño simultáneo: todos caídos igualmente
    finishCombat(e, s, 'combat');
    expect(e.run.champions).toHaveLength(0);
    expect(e.status).toBe('defeat');
  });

  it('el siguiente combate se juega con quien queda, sin el muerto', () => {
    const e = createExpedition(2, TOP);
    const s = won(e);
    downLux(s);
    finishCombat(e, s, 'combat');
    const next = combatFromExpedition(e, 'combat');
    expect(next.units.filter((u) => u.side === 'ally').map((u) => u.id)).not.toContain('lux');
    expect(next.hand.every((c) => CARDS[c.defId].owner !== 'lux')).toBe(true);
  });

  it('no se puede equipar a un campeón muerto', () => {
    const e = createExpedition(2, TOP);
    const s = won(e);
    downLux(s);
    finishCombat(e, s, 'combat');
    e.inventory.push('rabadon');
    expect(() => equip(e, 'lux', 'rabadon')).toThrow(/muerto/i);
  });
});

describe('cartas de campeones muertos', () => {
  it('ni el botín, ni la tienda, ni los eventos ofrecen cartas de un campeón muerto', async () => {
    const { openShop } = await import('../../src/engine/shop');
    const { EVENTS } = await import('../../src/data/events');
    const { resolveChoice } = await import('../../src/engine/events');
    for (let seed = 1; seed <= 40; seed++) {
      const e = createExpedition(seed, TOP);
      const s = won(e);
      applyDamage(s, s.units.find((u) => u.id === 'lux')!, 9999);
      applyDamage(s, s.units.find((u) => u.id === 'soraka')!, 9999);
      const r = finishCombat(e, s, 'combat')!;
      expect(e.dead.sort()).toEqual(['lux', 'soraka']);
      for (const id of r.cards) expect(['lux', 'soraka']).not.toContain(CARDS[id].owner);
      for (const c of openShop(e).cards) expect(['lux', 'soraka']).not.toContain(CARDS[c.defId].owner);
      e.run.gold = 500;
      for (const ev of EVENTS) for (let i = 0; i < ev.choices.length; i++) resolveChoice(e, ev, i);
      expect(e.deck.every((id) => !['lux', 'soraka'].includes(CARDS[id.replace('+', '')].owner))).toBe(true);
    }
  });

  it('claimCard rechaza una carta de un campeón muerto', async () => {
    const { claimCard } = await import('../../src/engine/expedition');
    const e = createExpedition(2, TOP);
    const s = won(e);
    applyDamage(s, s.units.find((u) => u.id === 'lux')!, 9999);
    finishCombat(e, s, 'combat');
    expect(() => claimCard(e, 'x1')).toThrow(/muerto/);
  });
});

describe('heridas de campeones muertos', () => {
  it('no cuentan para tratar heridas: ni en el descanso ni en el comerciante', () => {
    const e = createExpedition(2, TOP);
    e.wounds.lux = 2;
    e.dead.push('lux');
    e.run.champions = e.run.champions.filter((c) => c.id !== 'lux');
    expect(livingWounds(e)).toBe(0);
    expect(() => rest(e, 'treat')).toThrow(/Nadie tiene heridas/);
    e.wounds.leona = 1;
    expect(livingWounds(e)).toBe(1);
  });
});

describe('mazo pequeño tras muertes', () => {
  it('el mínimo del comerciante es 3 cartas por campeón vivo', async () => {
    const { removeCard, openShop, minDeckFor } = await import('../../src/engine/shop');
    const e = createExpedition(2, TOP);
    for (const dead of ['lux', 'soraka'] as const) {
      e.dead.push(dead);
      e.run.champions = e.run.champions.filter((c) => c.id !== dead);
      e.deck = e.deck.filter((id) => CARDS[id.replace('+', '')].owner !== dead);
    }
    expect(e.deck).toHaveLength(10);
    expect(minDeckFor(e)).toBe(6);
    e.run.gold = 9999;
    openShop(e);
    for (let i = 0; i < 4; i++) removeCard(e, 0);
    expect(e.deck).toHaveLength(6);
    expect(() => removeCard(e, 0)).toThrow(/menos de 6/);
  });
});

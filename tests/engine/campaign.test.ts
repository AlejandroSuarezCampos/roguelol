import { describe, expect, it } from 'vitest';
import { CHAMPIONS } from '../../src/data/champions';
import { applyRunToCampaign, campaignReady, recordOf, treatInSanatorium, type Campaign } from '../../src/engine/campaign';
import { CONFIG } from '../../src/engine/config';
import { createExpedition } from '../../src/engine/expedition';
import { newMeta, recordRun, setParty, setupFor } from '../../src/engine/meta';

const C = CONFIG.campaign;

describe('reglas de campaña', () => {
  it('las heridas se arrastran y la mitad del estrés también', () => {
    const c: Campaign = {};
    const e = createExpedition(3);
    e.status = 'defeat';
    e.wounds.yasuo = 2;
    e.run.champions.find((x) => x.id === 'yasuo')!.stress = 61;
    applyRunToCampaign(c, e);
    expect(recordOf(c, 'yasuo')).toEqual({ wounds: 2, stress: 30, lockedRuns: 0 });
    expect(c.leona).toBeUndefined(); // sano: no se guarda nada
  });

  it('quien no va a una expedición descansa durante ella', () => {
    const c: Campaign = { lulu: { wounds: 2, stress: 40, lockedRuns: 0 } };
    applyRunToCampaign(c, Object.assign(createExpedition(3), { status: 'defeat' as const }));
    expect(recordOf(c, 'lulu')).toEqual({ wounds: 2 - C.restWounds, stress: 40 - C.restStress, lockedRuns: 0 });
  });

  it('quien muere para siempre queda bloqueado 2 expediciones', () => {
    const c: Campaign = {};
    const e = createExpedition(3, 10);
    e.dead.push('lux');
    e.run.champions = e.run.champions.filter((x) => x.id !== 'lux');
    e.status = 'defeat';
    applyRunToCampaign(c, e);
    expect(campaignReady(c, 'lux')).toBe(false);
    applyRunToCampaign(c, Object.assign(createExpedition(4), { status: 'defeat' as const }));
    expect(campaignReady(c, 'lux')).toBe(false);
    applyRunToCampaign(c, Object.assign(createExpedition(5), { status: 'defeat' as const, party: ['leona', 'yasuo', 'soraka', 'lulu'] as const }));
    expect(campaignReady(c, 'lux')).toBe(true);
  });

  it('el sanatorio cura heridas y estrés por Esquirlas', () => {
    const c: Campaign = { leona: { wounds: 1, stress: 30, lockedRuns: 0 } };
    expect(() => treatInSanatorium(c, 0, 'leona', 'wound')).toThrow(/Esquirlas/);
    expect(treatInSanatorium(c, 100, 'leona', 'wound')).toBe(100 - C.woundPrice);
    expect(() => treatInSanatorium(c, 100, 'leona', 'wound')).toThrow(/heridas/);
    treatInSanatorium(c, 100, 'leona', 'stress');
    expect(recordOf(c, 'leona').stress).toBe(30 - C.treatStress);
  });
});

describe('campaña en la metaprogresión', () => {
  it('la siguiente expedición empieza con las heridas y el estrés arrastrados', () => {
    const m = newMeta();
    m.campaign.yasuo = { wounds: 1, stress: 30, lockedRuns: 0 };
    const e = createExpedition(7, 0, setupFor(m));
    const y = e.run.champions.find((x) => x.id === 'yasuo')!;
    expect(e.wounds.yasuo).toBe(1);
    expect(y.stress).toBe(30);
    expect(y.maxHp).toBe(Math.round(CHAMPIONS.yasuo.maxHp * 0.9));
    expect(y.hp).toBe(y.maxHp);
  });

  it('no se puede elegir a un campeón que se recupera, y el equipo por defecto lo sustituye', () => {
    const m = newMeta();
    m.unlocked.push('champion:lulu');
    m.campaign.soraka = { wounds: 0, stress: 0, lockedRuns: 2 };
    expect(() => setParty(m, ['leona', 'yasuo', 'lux', 'soraka'])).toThrow(/recupera/);
    expect(setupFor(m).party).not.toContain('soraka');
    expect(setupFor(m).party).toHaveLength(4);
  });

  it('si no hay 4 campeones disponibles, la campaña cede para poder jugar', () => {
    const m = newMeta();
    m.campaign.soraka = { wounds: 0, stress: 0, lockedRuns: 2 };
    expect(setupFor(m).party).toEqual(['leona', 'yasuo', 'lux', 'soraka']);
  });

  it('los desafíos diarios no tocan la campaña, y recordRun guarda las cartas y reliquias vistas', () => {
    const m = newMeta();
    const e = createExpedition(7);
    e.stats.combats = 1;
    e.wounds.leona = 2;
    e.run.relics.push('heart');
    e.status = 'defeat';
    e.daily = { key: '2026-11-25', modifier: 'none' };
    recordRun(m, e);
    expect(m.campaign).toEqual({});
    expect(m.seen.relics).toEqual(['heart']);
    expect(m.seen.cards.length).toBeGreaterThan(0);
  });
});

describe('logros', () => {
  it('dan Esquirlas una sola vez y no se consiguen retirándose sin jugar', () => {
    const m = newMeta();
    const quit = createExpedition(1);
    quit.status = 'retreat';
    expect(recordRun(m, quit).achievements).toEqual([]);
    const e = createExpedition(2);
    e.stats.combats = 1;
    e.status = 'defeat';
    const r = recordRun(m, e);
    expect(r.achievements).toContain('first_steps');
    const f = createExpedition(3);
    f.stats.combats = 1;
    f.status = 'defeat';
    expect(recordRun(m, f).achievements).not.toContain('first_steps');
    expect(m.achievements.filter((x) => x === 'first_steps')).toHaveLength(1);
  });
});

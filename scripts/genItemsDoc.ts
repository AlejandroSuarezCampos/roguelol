// Genera docs/OBJETOS.md a partir de los datos del juego: `npm run gen:items`.
import { writeFileSync } from 'node:fs';
import { RELIC_LIST } from '../src/data/relics';
import { GEAR_LIST, GEAR_RARITY_LABEL } from '../src/data/gear';
import { UNLOCKS } from '../src/data/unlocks';
import { POTIONS } from '../src/engine/potions';
import { CONFIG } from '../src/engine/config';
import { statLines } from '../src/ui/format';

const P = CONFIG.potions;
const POTION_TEXT: Record<keyof typeof POTIONS, string> = {
  health: `Un aliado recupera ${P.health} de vida. Se gasta.`,
  refillable: `Un aliado recupera ${P.refillable} de vida. Se rellena al empezar cada combate.`,
  iron: `Un aliado gana ${P.iron} de bloqueo. Solo en combate.`,
  sorcery: `La siguiente carta de daño mágico aplica ${P.sorceryMarks} Marcas. Solo en combate.`,
};
const RELIC_LABEL = { common: 'Común', rare: 'Rara', legendary: 'Legendaria', boss: 'De jefe' } as const;
const cell = (s: string) => s.replace(/\|/g, '\\|');
const unlock = (kind: string, ref: string) => UNLOCKS.find((u) => u.kind === kind && u.ref === ref)?.cost;

const out: string[] = [
  '# Objetos, reliquias y pociones',
  '',
  'Generado con `npm run gen:items` desde `src/data/` y `src/engine/config.ts`; no lo edites a mano.',
  '',
  `## Pociones (${Object.keys(POTIONS).length})`,
  '',
  `Cinturón de ${P.beltSize} huecos. No gastan energía. Fuera de combate solo se usan las curativas; ninguna afecta a derribados.`,
  '',
  '| Poción | Efecto | Precio |',
  '|---|---|---|',
  ...Object.entries(POTIONS).map(([id, p]) => `| ${p.name} | ${POTION_TEXT[id as keyof typeof POTIONS]} | ${CONFIG.shop.potionPrice[id as keyof typeof POTIONS]} oro |`),
  '',
  `## Reliquias (${RELIC_LIST.length})`,
  '',
  'Las de jefe solo se eligen (1 de 3) tras vencer al jefe de los actos 1 y 2. Precio en la tienda según rareza.',
  '',
];
for (const r of ['common', 'rare', 'legendary', 'boss'] as const) {
  const list = RELIC_LIST.filter((x) => x.rarity === r);
  out.push(`### ${RELIC_LABEL[r]} (${list.length}) — ${r === 'boss' ? 'no se venden' : `${CONFIG.shop.relicPrice[r]} oro`}`, '', '| Reliquia | Efecto | Desbloqueo |', '|---|---|---|');
  for (const x of list) {
    const c = unlock('relic', x.id);
    out.push(`| ${x.name} | ${cell(x.text)} | ${c ? `${c} Esquirlas` : '—'} |`);
  }
  out.push('');
}
out.push(`## Objetos de equipo (${GEAR_LIST.length})`, '', 'Cualquier objeto va en cualquiera de los 6 huecos. Los iniciales se eligen en el menú para empezar la expedición con ellos. Las desventajas se muestran en rojo en el juego.', '');
const groups: [string, typeof GEAR_LIST][] = [
  ['Iniciales', GEAR_LIST.filter((g) => g.starter)],
  ...(['common', 'rare', 'legendary'] as const).map((r) => [GEAR_RARITY_LABEL[r], GEAR_LIST.filter((g) => !g.starter && g.rarity === r)] as [string, typeof GEAR_LIST]),
];
for (const [title, list] of groups) {
  out.push(`### ${title} (${list.length})`, '', '| Objeto | Estadísticas | Pasiva | Desventaja |', '|---|---|---|---|');
  for (const g of list) {
    const stats = statLines(g.stats, g.hp ?? 0).map((l) => `${l.value} ${l.label}`).join(', ') || '—';
    const c = g.starter ? unlock('starter', g.id) : undefined;
    const name = c ? `${g.name} (desbloqueo: ${c} Esquirlas)` : g.name;
    out.push(`| ${name} | ${stats} | ${cell(g.passive?.text ?? '—')} | ${cell(g.drawback?.text ?? '—')} |`);
  }
  out.push('');
}
writeFileSync('docs/OBJETOS.md', out.join('\n'));
console.log('docs/OBJETOS.md:', Object.keys(POTIONS).length, 'pociones,', RELIC_LIST.length, 'reliquias,', GEAR_LIST.length, 'objetos');

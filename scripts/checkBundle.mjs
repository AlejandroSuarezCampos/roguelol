// Presupuesto del paquete web (tras `npm run build`): falla si algún trozo de JS se pasa. Uso: `npm run check:bundle`.
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Límites en kB sin comprimir. Las cartas (≈3400) son lo más pesado y van en su propio trozo. */
const BUDGET = { entry: 150, cards: 900, other: 300 };

const dir = 'dist/assets';
const fails = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith('.js'))) {
  const kb = statSync(join(dir, f)).size / 1024;
  const kind = f.startsWith('index-') ? 'entry' : f.startsWith('cards-') ? 'cards' : 'other';
  const max = BUDGET[kind];
  console.log(`${kb > max ? '✗' : '✓'} ${f.padEnd(40)} ${kb.toFixed(1).padStart(7)} kB (máx. ${max})`);
  if (kb > max) fails.push(f);
}
if (fails.length) {
  console.error(`Fuera de presupuesto: ${fails.join(', ')}`);
  process.exit(1);
}

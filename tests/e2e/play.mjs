// Juega la app en Chromium real y captura pantallas. Uso: node tests/e2e/play.mjs <carpeta> [paso...]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';

export async function open(out, w = 1600, h = 900) {
  mkdirSync(out, { recursive: true });
  // Vite se arranca con el mismo Node (sin `npx`), así funciona igual en Windows, Linux y la integración continua.
  const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 2500));
  // Navegador: CHROMIUM_PATH (p. ej. el Chrome instalado), el de la sesión en la nube o, si no, el que instala `npx playwright-core install chromium`.
  const cloud = '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
  const executablePath = process.env.CHROMIUM_PATH ?? (existsSync(cloud) ? cloud : undefined);
  const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  // El tutorial se da por visto (si no, su aviso tapa botones); con E2E_TUTORIAL=1 se deja activo.
  if (!process.env.E2E_TUTORIAL) await page.addInitScript(() => { if (!localStorage.getItem('shattered-runeterra:settings')) localStorage.setItem('shattered-runeterra:settings', JSON.stringify({ tutorial: 999 })); });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  if (process.env.STUB !== '0') {
    // Sin red no cargan los retratos de Riot: se sirven imágenes simuladas para revisar proporciones.
    await page.route(/ddragon|communitydragon/, (route) => {
      const url = route.request().url();
      const tall = /loading|splash/.test(url);
      const [w, h] = tall ? [308, 560] : [128, 128];
      const hue = [...url].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 0);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},60%,55%)"/><stop offset="1" stop-color="hsl(${hue + 60},50%,20%)"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="${w / 2}" cy="${h * 0.3}" r="${w * 0.18}" fill="#fff6"/><rect x="${w * 0.25}" y="${h * 0.5}" width="${w * 0.5}" height="${h * 0.5}" fill="#0006"/></svg>`;
      route.fulfill({ status: 200, contentType: 'image/svg+xml', body: svg });
    });
  }
  // Tras cada carga, espera a que la app haya descargado todas sus pantallas (main.tsx marca `data-ready`).
  const goto = page.goto.bind(page);
  page.goto = async (...args) => {
    const r = await goto(...args);
    await page.waitForSelector('html[data-ready]', { timeout: 15000 });
    return r;
  };
  await page.goto('http://localhost:4173/');
  return { page, errors: () => errors.filter((e) => !/net::|Failed to load resource|ERR_/.test(e)), close: async () => { await browser.close(); server.kill(); } };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = process.argv[2] ?? 'shots';
  const s = await open(out);
  const { page } = s;
  await page.getByRole('button', { name: /Expedición/ }).click();
  await page.getByRole('button', { name: /Comenzar/ }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/03-map.png` });
  await page.locator('.nd.available').first().click();
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/04-battle.png` });
  console.log('errores:', s.errors());
  await s.close();
}

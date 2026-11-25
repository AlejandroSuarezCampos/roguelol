import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach } from 'vitest';

// En los tests de pantalla el tutorial se da por visto (tiene su propio test en tests/app/coach.test.tsx).
beforeEach(() => {
  globalThis.localStorage?.setItem('shattered-runeterra:settings', JSON.stringify({ tutorial: 999 }));
});

// Las pantallas se cargan en trozos aparte (App.tsx): en los tests de interfaz se espera a que estén todas antes de pintar.
beforeAll(async () => {
  if (typeof document === 'undefined') return;
  const { screensReady } = await import('../src/app/App');
  await screensReady();
});

afterEach(() => {
  cleanup();
  globalThis.localStorage?.clear();
});

import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll } from 'vitest';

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

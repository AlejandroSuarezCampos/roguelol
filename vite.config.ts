import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // Trozos estables para la caché: React, los datos de cartas (los más pesados) y el resto de datos van aparte; las pantallas se cargan
  // bajo demanda (App.tsx). El presupuesto lo vigila `npm run check:bundle`.
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/react')) return 'react';
          if (/src[\/]data[\/](cards|cardGen|cardHelpers)/.test(id)) return 'cards';
          if (/src[\/]data[\/]/.test(id)) return 'data';
        },
      },
    },
  },
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    // Las pantallas con la lista entera de campeones tardan ~3,5 s solas; con toda la suite en paralelo pasaban de 5 s.
    testTimeout: 15000,
  },
});

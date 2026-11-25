import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App, screensReady } from './app/App';
import { ErrorBoundary } from './app/ErrorBoundary';
import { CHAMPION_IDS } from './data/champions';
import { game } from './state/gameStore';
import { applySettings, loadSettings } from './state/settings';
import { IMG } from './ui/images';
import { installTips } from './ui/tips';
import { configureAudio } from './audio/audio';
import './styles/index.css';

document.documentElement.style.setProperty('--menu-bg', `url(${IMG.menuBg})`);
document.documentElement.style.setProperty('--map-paper', `url(${IMG.mapPaper})`);
document.documentElement.style.setProperty('--camp-bg', `url(${IMG.camp})`);
document.documentElement.style.setProperty('--shop-bg', `url(${IMG.shop})`);

applySettings(loadSettings());
configureAudio(loadSettings());
// Marca la página cuando todas las pantallas están descargadas (las pruebas e2e lo esperan antes de empezar).
void screensReady().then(() => (document.documentElement.dataset.ready = '1'));
installTips();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

// Atajo para pruebas e2e y depuración: `?debug` expone el store en `window.__game`.
if (new URLSearchParams(location.search).has('debug')) {
  (window as unknown as { __game: typeof game }).__game = game;
  (window as unknown as { __ids: string[] }).__ids = CHAMPION_IDS;
}

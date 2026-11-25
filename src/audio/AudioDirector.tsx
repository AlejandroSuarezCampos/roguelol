import { useEffect, useRef } from 'react';
import type { FxEvent } from '../state/gameStore';
import { useGame } from '../state/gameStore';
import { playSfx, setMusic, unlockAudio, type Sfx, type Theme } from './audio';

const FX_SOUND: Partial<Record<FxEvent['kind'], Sfx>> = { damage: 'hit', blocked: 'block', block: 'block', heal: 'heal', stress: 'stress', lunge: 'swing' };
const IN_EXPEDITION = new Set(['map', 'battle', 'reward', 'shop', 'event', 'chest', 'team']);

/** Pone música y efectos según lo que pasa en el juego (no pinta nada). El motor no sabe nada del sonido. */
export function AudioDirector() {
  const { screen, expedition, fx } = useGame();
  const act = expedition?.act ?? 0;
  const theme: Theme = screen === 'rest' ? 'rest' : IN_EXPEDITION.has(screen) ? (['act1', 'act2', 'act3'] as const)[Math.min(act, 2)] : 'menu';

  useEffect(() => setMusic(theme), [theme]);

  // Un sonido por tipo de efecto nuevo (varios golpes a la vez suenan como uno).
  const seen = useRef(0);
  useEffect(() => {
    const fresh = fx.filter((f) => f.key > seen.current);
    if (!fresh.length) return;
    seen.current = Math.max(...fresh.map((f) => f.key));
    for (const s of new Set(fresh.map((f) => FX_SOUND[f.kind]).filter(Boolean) as Sfx[])) playSfx(s);
  }, [fx]);

  useEffect(() => {
    if (screen === 'result') playSfx(expedition?.status === 'victory' ? 'victory' : 'defeat');
    if (screen === 'reward') playSfx('coin');
  }, [screen]); // solo al cambiar de pantalla

  // El navegador solo deja sonar tras un gesto del usuario.
  useEffect(() => {
    const on = () => unlockAudio();
    window.addEventListener('pointerdown', on);
    window.addEventListener('keydown', on);
    return () => {
      window.removeEventListener('pointerdown', on);
      window.removeEventListener('keydown', on);
    };
  }, []);
  return null;
}

import { describe, expect, it } from 'vitest';
import { configureAudio, playSfx, setMusic, unlockAudio } from '../src/audio/audio';

describe('sonido', () => {
  it('sin Web Audio (tests, navegadores viejos) nada falla', () => {
    expect(() => {
      configureAudio({ muted: false, music: 0.5, sfx: 0.5 });
      unlockAudio();
      setMusic('act1');
      playSfx('hit');
      setMusic(null);
    }).not.toThrow();
  });
});

import { browserStorage, type StorageLike } from '../save/saveManager';

export const SETTINGS_KEY = 'shattered-runeterra:settings';

/** Preferencias de accesibilidad y de interfaz (por navegador; no forman parte de la partida). */
export interface Settings {
  /** Sin animaciones ni transiciones (además de respetar `prefers-reduced-motion`). */
  calm: boolean;
  /** Más contraste en textos y bordes. */
  contrast: boolean;
  /** Sonido apagado. */
  muted: boolean;
  /** Volumen de la música y de los efectos (0–1). */
  music: number;
  sfx: number;
  /** Siguiente paso del tutorial de la primera expedición (`TUTORIAL_DONE` = terminado o saltado). */
  tutorial: number;
}

export const TUTORIAL_DONE = 999;
export const DEFAULT_SETTINGS: Settings = { calm: false, contrast: false, muted: false, music: 0.5, sfx: 0.7, tutorial: 0 };

const vol = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : d);

export function loadSettings(storage: StorageLike | null = browserStorage()): Settings {
  try {
    const raw = storage?.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const d = JSON.parse(raw);
    const D = DEFAULT_SETTINGS;
    return {
      calm: d?.calm === true,
      contrast: d?.contrast === true,
      muted: d?.muted === true,
      music: vol(d?.music, D.music),
      sfx: vol(d?.sfx, D.sfx),
      tutorial: Number.isInteger(d?.tutorial) && d.tutorial >= 0 ? d.tutorial : D.tutorial,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(s: Settings, storage: StorageLike | null = browserStorage()): void {
  try {
    storage?.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* sin almacenamiento: la preferencia dura lo que la sesión */
  }
}

/** Pone o quita las clases del `body` que activan cada preferencia. */
export function applySettings(s: Settings, body: HTMLElement = document.body): void {
  body.classList.toggle('calm', s.calm);
  body.classList.toggle('hc', s.contrast);
}

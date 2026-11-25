/**
 * Sonido generado en el navegador con Web Audio: ni archivos ni licencias. Una música ambiental por zona (menú, cada acto, descanso)
 * hecha con un acorde sostenido y notas sueltas de su escala, y efectos cortos (golpe, bloqueo, curación, oro…). Sin `AudioContext`
 * (tests, navegadores viejos) todo es una operación vacía. El navegador solo deja sonar tras un gesto del usuario: `unlockAudio`.
 */
export type Sfx = 'card' | 'hit' | 'block' | 'heal' | 'stress' | 'swing' | 'coin' | 'click' | 'victory' | 'defeat';
export type Theme = 'menu' | 'act1' | 'act2' | 'act3' | 'rest';

interface ThemeDef {
  /** Frecuencia de la nota base (Hz) y escala en semitonos. */
  root: number;
  scale: number[];
  /** Cada cuántos milisegundos suena una nota suelta. */
  every: number;
  wave: OscillatorType;
}

const THEMES: Record<Theme, ThemeDef> = {
  menu: { root: 110, scale: [0, 3, 7, 10, 12, 15], every: 1700, wave: 'triangle' }, // la menor: misterio
  act1: { root: 98, scale: [0, 2, 3, 7, 9, 12], every: 1400, wave: 'triangle' }, // sol dórico: jungla
  act2: { root: 87.3, scale: [0, 2, 5, 7, 9, 12], every: 1200, wave: 'sine' }, // fa pentatónica: río
  act3: { root: 73.4, scale: [0, 1, 5, 6, 10, 12], every: 1000, wave: 'sawtooth' }, // re con segunda menor: la Ruina
  rest: { root: 130.8, scale: [0, 4, 7, 11, 12, 16], every: 2200, wave: 'sine' }, // do mayor 7: hoguera
};

let ctx: AudioContext | null = null;
let musicBus: GainNode | null = null;
let sfxBus: GainNode | null = null;
let volumes = { muted: false, music: 0.5, sfx: 0.7 };
let playing: { theme: Theme; stop: () => void } | null = null;
let wanted: Theme | null = null;

function context(): AudioContext | null {
  if (ctx) return ctx;
  const AC = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext;
  if (!AC) return null;
  ctx = new AC();
  musicBus = ctx.createGain();
  sfxBus = ctx.createGain();
  musicBus.connect(ctx.destination);
  sfxBus.connect(ctx.destination);
  applyVolumes();
  return ctx;
}

function applyVolumes(): void {
  if (!ctx || !musicBus || !sfxBus) return;
  const m = volumes.muted ? 0 : volumes.music * 0.25;
  const s = volumes.muted ? 0 : volumes.sfx * 0.5;
  musicBus.gain.setTargetAtTime(m, ctx.currentTime, 0.1);
  sfxBus.gain.setTargetAtTime(s, ctx.currentTime, 0.05);
}

/** Volumen y silencio (de los ajustes). */
export function configureAudio(v: { muted: boolean; music: number; sfx: number }): void {
  volumes = { ...v };
  applyVolumes();
}

/** Llamar en el primer gesto del usuario: el navegador no deja sonar antes. Arranca la música que se hubiera pedido. */
export function unlockAudio(): void {
  const c = context();
  if (!c) return;
  if (c.state === 'suspended') void c.resume();
  if (wanted && playing?.theme !== wanted) setMusic(wanted);
}

const note = (root: number, semis: number) => root * 2 ** (semis / 12);

/** Una nota con envolvente (ataque corto y caída). */
function tone(freq: number, dur: number, opts: { wave?: OscillatorType; gain?: number; bus?: GainNode | null; when?: number; slide?: number } = {}): void {
  const c = ctx;
  const bus = opts.bus ?? sfxBus;
  if (!c || !bus) return;
  const t = c.currentTime + (opts.when ?? 0);
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = opts.wave ?? 'triangle';
  o.frequency.setValueAtTime(freq, t);
  if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * opts.slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(opts.gain ?? 0.5, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(bus);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** Ruido corto filtrado (golpes, bloqueos). */
function noise(dur: number, freq: number, gain = 0.5): void {
  const c = ctx;
  if (!c || !sfxBus) return;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource();
  const f = c.createBiquadFilter();
  const g = c.createGain();
  src.buffer = buf;
  f.type = 'bandpass';
  f.frequency.value = freq;
  g.gain.value = gain;
  src.connect(f).connect(g).connect(sfxBus);
  src.start();
}

/** Efecto de sonido. */
export function playSfx(kind: Sfx): void {
  if (!context() || volumes.muted) return;
  switch (kind) {
    case 'card': tone(660, 0.12, { wave: 'triangle', gain: 0.25, slide: 1.5 }); break;
    case 'click': tone(880, 0.05, { wave: 'square', gain: 0.08 }); break;
    case 'swing': noise(0.12, 1800, 0.25); break;
    case 'hit': noise(0.18, 400, 0.7); tone(110, 0.2, { wave: 'sine', gain: 0.6, slide: 0.5 }); break;
    case 'block': tone(1200, 0.15, { wave: 'square', gain: 0.12, slide: 0.7 }); noise(0.08, 3000, 0.2); break;
    case 'heal': [0, 4, 7].forEach((s, i) => tone(note(523, s), 0.35, { wave: 'sine', gain: 0.25, when: i * 0.06 })); break;
    case 'stress': tone(70, 0.4, { wave: 'sawtooth', gain: 0.25, slide: 0.8 }); break;
    case 'coin': tone(1320, 0.08, { wave: 'square', gain: 0.12 }); tone(1760, 0.18, { wave: 'square', gain: 0.12, when: 0.07 }); break;
    case 'victory': [0, 4, 7, 12].forEach((s, i) => tone(note(392, s), 0.6, { wave: 'triangle', gain: 0.3, when: i * 0.14 })); break;
    case 'defeat': [0, -3, -7].forEach((s, i) => tone(note(220, s), 0.8, { wave: 'sawtooth', gain: 0.2, when: i * 0.25 })); break;
  }
}

/** Cambia la música ambiental (`null` = silencio). Si el audio aún no está desbloqueado, se recuerda para cuando lo esté. */
export function setMusic(theme: Theme | null): void {
  wanted = theme;
  if (playing?.theme === theme) return;
  playing?.stop();
  playing = null;
  const c = context();
  if (!c || !musicBus || !theme || c.state !== 'running') return;
  const def = THEMES[theme];
  const pad = c.createGain();
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 600;
  const lfo = c.createOscillator();
  const lfoGain = c.createGain();
  lfo.frequency.value = 0.07;
  lfoGain.gain.value = 300;
  lfo.connect(lfoGain).connect(filter.frequency);
  pad.gain.setValueAtTime(0, c.currentTime);
  pad.gain.linearRampToValueAtTime(0.35, c.currentTime + 2);
  filter.connect(pad).connect(musicBus);
  // Acorde sostenido: raíz, quinta y octava, ligeramente desafinadas para que respire.
  const voices = [0, 7, 12].map((s, i) => {
    const o = c.createOscillator();
    o.type = def.wave;
    o.frequency.value = note(def.root, s);
    o.detune.value = (i - 1) * 6;
    o.connect(filter);
    o.start();
    return o;
  });
  lfo.start();
  // Notas sueltas de la escala, una octava por encima.
  const timer = setInterval(() => {
    const s = def.scale[Math.floor(Math.random() * def.scale.length)];
    tone(note(def.root * 2, s), 2.4, { wave: 'sine', gain: 0.18, bus: musicBus });
  }, def.every);
  playing = {
    theme,
    stop: () => {
      clearInterval(timer);
      const t = c.currentTime;
      pad.gain.setTargetAtTime(0, t, 0.4);
      for (const v of voices) v.stop(t + 2);
      lfo.stop(t + 2);
    },
  };
}

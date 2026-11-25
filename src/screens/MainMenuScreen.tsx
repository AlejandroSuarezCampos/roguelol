import { useRef, useState } from 'react';
import { ConfirmModal } from '../components/ConfirmModal';
import { Icon } from '../components/Icon';
import { exportBackup, importBackup } from '../save/backup';
import { appStorage, game, useGame } from '../state/gameStore';
import { applySettings, loadSettings, saveSettings, type Settings } from '../state/settings';
import { configureAudio } from '../audio/audio';
import { Glossary } from '../components/Coach';

const SECTIONS = [
  { screen: 'roster', icon: 'team', name: 'Equipo', text: 'Campeones, cartas y objeto inicial' },
  { screen: 'daily', icon: 'flag', name: 'Desafío diario', text: 'Un reto nuevo cada día' },
  { screen: 'upgrades', icon: 'up', name: 'Desbloqueos', text: 'Contenido nuevo' },
  { screen: 'archive', icon: 'book', name: 'Archivo', text: 'Bestiario e historial' },
] as const;

/** Exportar / importar la partida como archivo: para cambiar de navegador o por si se borran los datos del sitio. */
function BackupPanel() {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportBackup(appStorage)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `shattered-runeterra-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg('Copia descargada.');
  };
  const read = async (f: File | undefined) => {
    if (!f) return;
    setPending(await f.text());
    if (input.current) input.current.value = '';
  };
  const restore = () => {
    const r = importBackup(appStorage, pending ?? '');
    setPending(null);
    if (r.ok) location.reload();
    else setMsg(r.reason);
  };
  return (
    <div className="backup">
      <button className="btn sm" onClick={download}>Exportar copia</button>
      <button className="btn sm" onClick={() => input.current?.click()}>Importar copia</button>
      <input ref={input} type="file" accept="application/json,.json" hidden aria-label="Archivo de copia" onChange={(ev) => void read(ev.target.files?.[0])} />
      {msg && <small className="sub" role="status">{msg}</small>}
      {pending !== null && (
        <ConfirmModal title="¿Restaurar la copia?" confirmLabel="Restaurar" danger onCancel={() => setPending(null)} onConfirm={restore}>
          <p>La expedición y el progreso de la copia <b>sustituyen</b> a los actuales de este navegador.</p>
        </ConfirmModal>
      )}
    </div>
  );
}

/** Preferencias de accesibilidad: se aplican al instante y se recuerdan en este navegador. */
function SettingsPanel() {
  const [s, setS] = useState<Settings>(() => loadSettings());
  const set = (patch: Partial<Settings>) => {
    const next = { ...s, ...patch };
    setS(next);
    saveSettings(next);
    applySettings(next);
    configureAudio(next);
  };
  const [glossary, setGlossary] = useState(false);
  return (
    <fieldset className="settings">
      <legend className="sr">Accesibilidad, sonido y ayuda</legend>
      <label>
        <input type="checkbox" checked={s.calm} onChange={(ev) => set({ calm: ev.target.checked })} /> Reducir movimiento
      </label>
      <label>
        <input type="checkbox" checked={s.contrast} onChange={(ev) => set({ contrast: ev.target.checked })} /> Alto contraste
      </label>
      <label>
        <input type="checkbox" checked={s.muted} onChange={(ev) => set({ muted: ev.target.checked })} /> Silenciar
      </label>
      <label>
        Música <input type="range" min={0} max={1} step={0.1} value={s.music} disabled={s.muted} onChange={(ev) => set({ music: Number(ev.target.value) })} aria-label="Volumen de la música" />
      </label>
      <label>
        Efectos <input type="range" min={0} max={1} step={0.1} value={s.sfx} disabled={s.muted} onChange={(ev) => set({ sfx: Number(ev.target.value) })} aria-label="Volumen de los efectos" />
      </label>
      <button className="btn sm" onClick={() => set({ tutorial: 0 })} disabled={s.tutorial === 0}>
        {s.tutorial === 0 ? 'Tutorial activado' : 'Repetir tutorial'}
      </button>
      <button className="btn sm" onClick={() => setGlossary(true)}>
        Glosario
      </button>
      {glossary && <Glossary onClose={() => setGlossary(false)} />}
    </fieldset>
  );
}

export function MainMenuScreen() {
  const { saved, notice, meta } = useGame();
  const [confirming, setConfirming] = useState(false);
  const newRun = () => (saved ? setConfirming(true) : game.newExpedition());
  return (
    <div className="screen menu">
      <div className="menubg" />
      <h1 className="logo">
        <small>League of Legends</small>
        Shattered
        <br />
        Runeterra
      </h1>
      <p className="sub">Roguelike táctico de cartas · Islas de la Sombra</p>
      {notice && (
        <p className="warnbox red notice" role="alert">
          <Icon name="warn" /> <span>{notice}</span>
          <button className="btn sm" onClick={() => game.dismissNotice()}>Entendido</button>
        </p>
      )}
      <div className="mainbtns">
        {saved && (
          <button className="mbtn main" onClick={() => game.continueExpedition()}>
            <Icon name="flag" />
            <b>Continuar</b>
            <span>
              Acto {saved.act} · {saved.floor ? `Piso ${saved.floor}` : 'Entrada'} · {saved.gold} de oro
            </span>
          </button>
        )}
        <button className={`mbtn ${saved ? '' : 'main'}`} onClick={newRun}>
          <Icon name="map" />
          <b>Expedición</b>
          <span>{saved ? 'Empezar una nueva' : 'Cruza las Islas de la Sombra'}</span>
        </button>
        {SECTIONS.map((s) => (
          <button key={s.name} className="mbtn" onClick={() => game.openMenuScreen(s.screen)}>
            <Icon name={s.icon} />
            <b>{s.name}</b>
            <span>{s.screen === 'upgrades' ? `${meta.shards} Esquirlas` : s.text}</span>
          </button>
        ))}
      </div>
      <BackupPanel />
      <SettingsPanel />
      {confirming && (
        <ConfirmModal title="¿Empezar otra expedición?" confirmLabel="Empezar otra" danger onCancel={() => setConfirming(false)} onConfirm={() => game.newExpedition()}>
          <p>Ya tienes una expedición guardada. Si empiezas otra, <b>se perderá</b>.</p>
        </ConfirmModal>
      )}
      <p className="credit">
        Proyecto fan no comercial. Arte de campeones y monstruos © Riot Games, enlazado desde Data Dragon y CommunityDragon.
      </p>
    </div>
  );
}

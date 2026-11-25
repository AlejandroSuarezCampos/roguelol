import { useState } from 'react';
import { MIST_INFO, NODE_INFO, OMEN_INFO, CRISIS_INFO, STATUS_INFO } from '../data/glossary';
import { TUTORIAL } from '../data/tutorial';
import { TUTORIAL_DONE, loadSettings, saveSettings } from '../state/settings';
import { useGame } from '../state/gameStore';
import { Icon } from './Icon';

/** Glosario del juego: estados, Presagios, crisis, tramos de Niebla y tipos de nodo. */
export function Glossary({ onClose }: { onClose: () => void }) {
  const groups: [string, { name: string; text: string }[]][] = [
    ['Estados', Object.values(STATUS_INFO)],
    ['Presagios de los caídos', Object.values(OMEN_INFO)],
    ['Crisis (estrés 100)', Object.values(CRISIS_INFO)],
    ['Niebla Negra', Object.values(MIST_INFO)],
    ['Nodos del mapa', Object.values(NODE_INFO)],
  ];
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Glosario">
      <div className="panel glossary">
        <h2 className="fd">
          <Icon name="book" /> Glosario
        </h2>
        {groups.map(([title, items]) => (
          <section key={title}>
            <h3>{title}</h3>
            <dl>
              {items.map((x) => (
                <div key={x.name} className="gl">
                  <dt>{x.name}</dt>
                  <dd>{x.text}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <button className="btn pri" onClick={onClose} autoFocus>
          Cerrar
        </button>
      </div>
    </div>
  );
}

/**
 * Tutorial de la primera expedición: enseña el siguiente paso cuando se llega a su pantalla. «Entendido» pasa al siguiente y «Saltar
 * tutorial» lo termina. El progreso se guarda en los ajustes del navegador (y se puede repetir desde el menú).
 */
export function Coach() {
  const { screen } = useGame();
  const [step, setStep] = useState(() => loadSettings().tutorial);
  const [glossary, setGlossary] = useState(false);
  const save = (n: number) => {
    setStep(n);
    saveSettings({ ...loadSettings(), tutorial: n });
  };
  const cur = TUTORIAL[step];
  if (glossary) return <Glossary onClose={() => setGlossary(false)} />;
  if (!cur || cur.screen !== screen) return null;
  return (
    <aside className="coach panel" role="note" aria-label={`Tutorial: ${cur.title}`}>
      <h2 className="fd">
        <Icon name="help" /> {cur.title}
        <small className="sub">
          {step + 1}/{TUTORIAL.length}
        </small>
      </h2>
      <p>{cur.text}</p>
      <div className="row">
        <button className="btn pri sm" onClick={() => save(step + 1)}>
          Entendido
        </button>
        <button className="btn sm" onClick={() => setGlossary(true)}>
          Glosario
        </button>
        <button className="btn sm" onClick={() => save(TUTORIAL_DONE)}>
          Saltar tutorial
        </button>
      </div>
    </aside>
  );
}

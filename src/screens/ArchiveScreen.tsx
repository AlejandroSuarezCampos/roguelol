import { useState } from 'react';
import { ChampionPortrait } from '../components/ChampionPortrait';
import { Hud } from '../components/Hud';
import { Icon } from '../components/Icon';
import { Portrait } from '../components/Portrait';
import { ENEMY_ART, ENEMY_COLOR } from '../data/art';
import { CHAMPIONS, CHAMPION_IDS, CRISIS } from '../data/champions';
import { ENEMIES } from '../data/enemies';
import { ACHIEVEMENTS } from '../data/achievements';
import { CARD_LIST } from '../data/cards';
import { RELIC_LIST, RELIC_RARITY_LABEL } from '../data/relics';
import { CRISIS_INFO } from '../data/glossary';
import type { Intent } from '../engine/types';
import { game, useGame } from '../state/gameStore';

type Tab = 'champions' | 'bestiary' | 'achievements' | 'cards' | 'relics' | 'history';
const TABS: { id: Tab; label: string }[] = [
  { id: 'champions', label: 'Campeones' },
  { id: 'bestiary', label: 'Bestiario' },
  { id: 'achievements', label: 'Logros' },
  { id: 'cards', label: 'Cartas' },
  { id: 'relics', label: 'Reliquias' },
  { id: 'history', label: 'Historial' },
];

const intentText = (i: Intent): string =>
  i.kind === 'attack' ? `Ataque ${i.amount}${i.crit ? ' (crítico)' : ''} a la posición ${i.target}` : i.kind === 'block' ? `Bloqueo ${i.amount}` : i.kind === 'stress' ? `Estrés ${i.amount} a la posición ${i.target}` : `Se adelanta a la posición ${i.to}`;

/** Archivo: campeones, bestiario (lo no visto sale como «???») e historial de expediciones. */
export function ArchiveScreen() {
  const { meta } = useGame();
  const [tab, setTab] = useState<Tab>('champions');
  const h = meta.history;
  return (
    <div className="screen archive scene-bg">
      <Hud icon="book" title="Archivo" subtitle="Lo que recuerdan las Islas">
        <button className="btn" onClick={() => game.toMenu()}>
          Volver al menú
        </button>
      </Hud>
      <div className="archive-body">
        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        {tab === 'champions' && (
          <div className="grid4">
            {CHAMPION_IDS.map((id) => {
              const c = CHAMPIONS[id];
              const crisis = CRISIS_INFO[CRISIS[id]];
              return (
                <article key={id} className="panel entry">
                  <ChampionPortrait id={id} className="big" />
                  <h2 className="sh">{c.name}</h2>
                  <p className="sub">{c.role}</p>
                  <p className="sub">Rasgos: {c.traits.join(' · ')}</p>
                  <span className="tag warn" tabIndex={0} title={crisis.text}>
                    <Icon name="warn" /> Crisis: {crisis.name}
                  </span>
                </article>
              );
            })}
          </div>
        )}
        {tab === 'bestiary' && (
          <div className="grid4">
            {Object.values(ENEMIES).map((d) => {
              const b = meta.bestiary[d.id];
              if (!b || !b.seen)
                return (
                  <article key={d.id} className="panel entry locked" aria-label="Enemigo sin descubrir">
                    <div className="port big mystery" aria-hidden><Icon name="lock" /></div>
                    <h2 className="sh">???</h2>
                    <p className="sub">Aún no te has enfrentado a este enemigo.</p>
                  </article>
                );
              return (
                <article key={d.id} className="panel entry">
                  <Portrait src={ENEMY_ART[d.id]} mono={d.name[0]} color={ENEMY_COLOR[d.id] ?? '#fff'} fit="monster" className="big" />
                  <h2 className="sh">{d.name}</h2>
                  <p className="sub">
                    Visto {b.seen} {b.seen === 1 ? 'vez' : 'veces'} · derrotado {b.defeated}
                  </p>
                  <p className="sub">Vida {d.maxHp}</p>
                  {b.defeated > 0 ? (
                    <ul className="sub">
                      {d.script.map((i, k) => (
                        <li key={k}>{intentText(i)}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="sub">Derrótalo para conocer sus intenciones.</p>
                  )}
                </article>
              );
            })}
          </div>
        )}
        {tab === 'achievements' && (
          <section className="panel">
            <p className="sub">
              {meta.achievements.length} de {ACHIEVEMENTS.length} logros. Cada uno da Esquirlas la primera vez.
            </p>
            <ul className="achlist">
              {ACHIEVEMENTS.map((a) => {
                const got = meta.achievements.includes(a.id);
                return (
                  <li key={a.id} className={got ? 'got' : ''} aria-label={`${a.name}: ${got ? 'conseguido' : 'pendiente'}. ${a.text}`}>
                    <Icon name={got ? 'check' : 'relic'} /> <b>{a.name}</b> <span className="sub">{a.text}</span> <span className={`tag ${got ? 'ok' : 'gold'}`}>{got ? 'Conseguido' : `+${a.shards} Esquirlas`}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        {tab === 'cards' && (
          <section className="panel">
            <p className="sub">
              Has tenido {meta.seen.cards.length} de {CARD_LIST.length} cartas en algún mazo. Las que no, salen como «???».
            </p>
            <ul className="pilelist cols">
              {CARD_LIST.filter((c) => meta.seen.cards.includes(c.id)).map((c) => (
                <li key={c.id}>
                  <b>{c.name}</b> <small>{CHAMPIONS[c.owner].name} · coste {c.cost} · {c.text}</small>
                </li>
              ))}
              {CARD_LIST.length > meta.seen.cards.length && <li className="sub">??? ×{CARD_LIST.length - meta.seen.cards.length}</li>}
            </ul>
          </section>
        )}
        {tab === 'relics' && (
          <section className="panel">
            <p className="sub">
              Has tenido {meta.seen.relics.length} de {RELIC_LIST.length} reliquias.
            </p>
            <ul className="pilelist">
              {RELIC_LIST.map((r) => (
                <li key={r.id}>{meta.seen.relics.includes(r.id) ? (<><b>{r.name}</b> <small>{RELIC_RARITY_LABEL[r.rarity]} · {r.text}</small></>) : <span className="sub">???</span>}</li>
              ))}
            </ul>
          </section>
        )}
        {tab === 'history' && (
          <section className="panel">
            <dl className="stats">
              <dt>Expediciones</dt><dd>{h.runs}</dd>
              <dt>Victorias</dt><dd>{h.victories}</dd>
              <dt>Derrotas</dt><dd>{h.defeats}</dd>
              <dt>Retiradas</dt><dd>{h.retreats}</dd>
              <dt>Mejor piso alcanzado</dt><dd>{h.bestFloor}</dd>
              <dt>Combates ganados</dt><dd>{h.combatsWon}</dd>
              <dt>Campeones perdidos para siempre</dt><dd>{h.deaths}</dd>
            </dl>
          </section>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Card } from '../components/Card';
import { ChampionPortrait } from '../components/ChampionPortrait';
import { ChampionFilter, NO_FILTER, matchChampion, type ChampFilter } from '../components/ChampionFilter';
import { Hud } from '../components/Hud';
import { Icon } from '../components/Icon';
import { CARD_LIST, applyUpgrade } from '../data/cards';
import { CHAMPIONS, CHAMPION_IDS, CRISIS } from '../data/champions';
import { CRISIS_INFO } from '../data/glossary';
import { GEAR_LIST } from '../data/gear';
import { championAvailable } from '../engine/meta';
import { campaignReady, recordOf, SANATORIUM } from '../engine/campaign';
import { CONFIG } from '../engine/config';
import { GearItem } from '../components/GearItem';
import { DEFAULT_STATS } from '../engine/stats';
import type { ChampionId, StatBlock } from '../engine/types';
import { game, useGame } from '../state/gameStore';
import { statLines } from '../ui/format';

/** Equipo (menú): fichas de los campeones, su objeto inicial y su colección de cartas. El resto del gear se gestiona dentro de una expedición. */
export function RosterScreen() {
  const { meta, hint } = useGame();
  const [sel, setSel] = useState<ChampionId>('leona');
  const [upgraded, setUpgraded] = useState(false);
  const [filter, setFilter] = useState<ChampFilter>(NO_FILTER);
  const c = CHAMPIONS[sel];
  const crisis = CRISIS_INFO[CRISIS[sel]];
  const base: StatBlock = { ...DEFAULT_STATS, ...c.stats };
  const starters = GEAR_LIST.filter((g) => g.starter && meta.unlocked.includes(`starter:${g.id}`));
  const chosen = meta.loadout[sel] ?? null;
  const cards = CARD_LIST.filter((x) => x.owner === sel);
  const camp = recordOf(meta.campaign, sel);
  return (
    <div className="screen roster scene-bg">
      <Hud icon="team" title="Equipo" subtitle="Campeones y cartas">
        <button className="btn" onClick={() => game.toMenu()}>
          Volver al menú
        </button>
      </Hud>
      <div className="roster-body">
        <nav className="panel champlist" aria-label="Campeones">
          <ChampionFilter value={filter} onChange={setFilter} shown={CHAMPION_IDS.filter((id) => id === sel || matchChampion(id, filter)).length} total={CHAMPION_IDS.length} />
          {CHAMPION_IDS.filter((id) => id === sel || matchChampion(id, filter)).map((id) => (
            <button key={id} className={`tcard ${id === sel ? 'on' : ''}`} aria-pressed={id === sel} onClick={() => setSel(id)}>
              <ChampionPortrait id={id} className="mini" />
              <span className="tinfo">
                <b>{CHAMPIONS[id].name}</b>
                <small className="sub">
                  {!championAvailable(meta, id)
                    ? 'Bloqueado: se desbloquea en Desbloqueos'
                    : !campaignReady(meta.campaign, id)
                      ? 'Se recupera de su muerte'
                      : recordOf(meta.campaign, id).wounds
                        ? `Herido ×${recordOf(meta.campaign, id).wounds}`
                        : CHAMPIONS[id].role}
                </small>
              </span>
            </button>
          ))}
        </nav>
        <section className="panel sheet">
          <h2 className="sh">
            <Icon name="team" /> {c.name} · {c.role}
          </h2>
          <div className="sheetrow">
            <ChampionPortrait id={sel} className="big" />
            <div className="col grow">
              <p className="sub">Rasgos: {c.traits.join(' · ')}</p>
              <span className="tag">Vida máxima {c.maxHp}</span>
              <span className="tag">Bonus de posición en {c.sweetSpot.join('–')}</span>
              <span className="tag warn" tabIndex={0} title={crisis.text}>
                <Icon name="warn" /> Crisis: {crisis.name}
              </span>
              <p className="sub small">{crisis.text}</p>
            </div>
          </div>
          <h3 className="fd">Estado y sanatorio</h3>
          <div className="col" aria-label={`Estado de ${c.name} entre expediciones`}>
            {camp.lockedRuns > 0 && (
              <span className="tag bad">
                <Icon name="down" /> Murió para siempre: no puede salir en {camp.lockedRuns} {camp.lockedRuns === 1 ? 'expedición' : 'expediciones'} más
              </span>
            )}
            <div className="row">
              <span className={`tag ${camp.wounds ? 'bad' : 'ok'}`}>
                <Icon name="wound" /> {camp.wounds ? `Heridas graves ×${camp.wounds} (−${camp.wounds * CONFIG.expedition.wound.maxHpLoss * 100}% de vida máxima)` : 'Sin heridas'}
              </span>
              <button className="btn sm" disabled={!camp.wounds || meta.shards < SANATORIUM.wound} onClick={() => game.treatChampion(sel, 'wound')}>
                Curar una herida · {SANATORIUM.wound} Esquirlas
              </button>
            </div>
            <div className="row">
              <span className={`tag ${camp.stress ? 'warn' : 'ok'}`}>
                <Icon name="stress" /> Estrés {camp.stress}
              </span>
              <button className="btn sm" disabled={!camp.stress || meta.shards < SANATORIUM.stress} onClick={() => game.treatChampion(sel, 'stress')}>
                −{CONFIG.campaign.treatStress} de estrés · {SANATORIUM.stress} Esquirlas
              </button>
            </div>
            <small className="sub">
              Las heridas graves y la mitad del estrés se arrastran a la siguiente expedición. Quien no sale, descansa: −{CONFIG.campaign.restWounds} herida y −
              {CONFIG.campaign.restStress} de estrés por expedición. Tienes {meta.shards} Esquirlas.
            </small>
            {hint && <p className="hint-msg" role="status">{hint}</p>}
          </div>
          <h3 className="fd">Objeto inicial</h3>
          {starters.length ? (
            <div className="col" role="radiogroup" aria-label={`Objeto inicial de ${c.name}`}>
              <label className="row">
                <input type="radio" name="starter" checked={chosen === null} onChange={() => game.setStarter(sel, null)} /> Ninguno
              </label>
              {starters.map((g) => (
                <label key={g.id} className="row">
                  <input type="radio" name="starter" checked={chosen === g.id} onChange={() => game.setStarter(sel, g.id)} aria-label={g.name} />
                  <GearItem id={g.id} compact />
                </label>
              ))}
              <small className="sub">Empieza la expedición equipado en el primer hueco.</small>
            </div>
          ) : (
            <p className="sub">Desbloquea objetos iniciales en Desbloqueos para elegir con cuál empieza cada campeón.</p>
          )}
          <h3 className="fd">Estadísticas base</h3>
          <dl className="statlist">
            {statLines(base, 0, true).map((l) => (
              <div key={l.key} className="statrow">
                <dt>{l.label}</dt>
                <dd>{l.value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="panel cardsview">
          <h2 className="sh">
            <Icon name="card" /> Cartas de {c.name}
          </h2>
          <label className="row">
            <input type="checkbox" checked={upgraded} onChange={(ev) => setUpgraded(ev.target.checked)} /> Ver versión mejorada
          </label>
          <div className="forgegrid">
            {cards.map((x) => {
              const d = upgraded ? applyUpgrade(x) : x;
              return <Card key={x.id} card={d} cost={d.cost} upgraded={upgraded} />;
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

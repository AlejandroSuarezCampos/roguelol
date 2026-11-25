import { Component, type ReactNode } from 'react';
import { game } from '../state/gameStore';

/** Texto para pegar en un aviso de error: qué falló, dónde estaba la partida y en qué navegador. Sin datos personales. */
export function diagnostic(error: unknown): string {
  const st = game.getState();
  const e = st.expedition;
  const err = error instanceof Error ? error : new Error(String(error));
  return JSON.stringify(
    {
      app: 'Shattered Runeterra',
      when: new Date().toISOString(),
      error: err.message,
      stack: err.stack?.split('\n').slice(0, 8),
      screen: st.screen,
      expedition: e && { seed: e.seed, ascension: e.ascension, act: e.act, node: e.currentId, party: e.party, status: e.status, daily: e.daily?.key },
      combat: st.combat && { turn: st.combat.turn, outcome: st.combat.outcome, hand: st.combat.hand.map((c) => c.defId) },
      userAgent: typeof navigator === 'undefined' ? '' : navigator.userAgent,
    },
    null,
    2,
  );
}

interface State {
  error: unknown;
  copied: boolean;
}

/** Si una pantalla falla al pintarse, en vez de quedarse en blanco enseña el error con «Copiar diagnóstico» y «Recargar». */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null, copied: false };

  static getDerivedStateFromError(error: unknown): Partial<State> {
    return { error };
  }

  copy = async () => {
    try {
      await navigator.clipboard.writeText(diagnostic(this.state.error));
      this.setState({ copied: true });
    } catch {
      /* sin permiso de portapapeles: el texto se ve abajo y se puede copiar a mano */
    }
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="app">
        <section className="screen errorscreen" role="alert">
          <h1 className="fd">Algo ha fallado</h1>
          <p className="sub">
            La partida está guardada en el último punto seguro (el mapa). Recarga para seguir. Si quieres avisar del fallo, copia el diagnóstico.
          </p>
          <div className="row">
            <button className="btn pri" onClick={() => location.reload()}>
              Recargar
            </button>
            <button className="btn" onClick={this.copy}>
              {this.state.copied ? 'Copiado' : 'Copiar diagnóstico'}
            </button>
          </div>
          <pre className="diag">{diagnostic(this.state.error)}</pre>
        </section>
      </main>
    );
  }
}

import { MainMenuScreen } from '../screens/MainMenuScreen';
import { lazy, Suspense, type ComponentType } from 'react';
import { useGame } from '../state/gameStore';

/**
 * Pantallas en trozos aparte: el menú va en el paquete inicial y el resto se descarga en segundo plano nada más arrancar. Mientras no ha
 * llegado se usa `lazy` (con «Cargando…»); en cuanto llega se pinta directamente, sin parpadeo.
 */
const pending: Promise<unknown>[] = [];
function screen(load: () => Promise<Record<string, ComponentType>>, name: string): ComponentType {
  let ready: ComponentType | null = null;
  const p = load().then((m) => (ready = m[name]));
  pending.push(p);
  const Lazy = lazy(() => p.then(() => ({ default: ready! })));
  return function Screen() {
    const C = ready ?? Lazy;
    return <C />;
  };
}
/** Se resuelve cuando todas las pantallas están cargadas (lo usan los tests). */
export const screensReady = () => Promise.all(pending);

const ArchiveScreen = screen(() => import('../screens/ArchiveScreen'), 'ArchiveScreen');
const BattleScreen = screen(() => import('../screens/BattleScreen'), 'BattleScreen');
const ChestScreen = screen(() => import('../screens/ChestScreen'), 'ChestScreen');
const DailyScreen = screen(() => import('../screens/DailyScreen'), 'DailyScreen');
const EventScreen = screen(() => import('../screens/EventScreen'), 'EventScreen');
const ExpeditionMapScreen = screen(() => import('../screens/ExpeditionMapScreen'), 'ExpeditionMapScreen');
const MerchantScreen = screen(() => import('../screens/MerchantScreen'), 'MerchantScreen');
const PartySetupScreen = screen(() => import('../screens/PartySetupScreen'), 'PartySetupScreen');
const RewardScreen = screen(() => import('../screens/RewardScreen'), 'RewardScreen');
const RosterScreen = screen(() => import('../screens/RosterScreen'), 'RosterScreen');
const TeamScreen = screen(() => import('../screens/TeamScreen'), 'TeamScreen');
const RestScreen = screen(() => import('../screens/RestScreen'), 'RestScreen');
const ResultsScreen = screen(() => import('../screens/ResultsScreen'), 'ResultsScreen');
const UpgradesScreen = screen(() => import('../screens/UpgradesScreen'), 'UpgradesScreen');

export function App() {
  const { screen } = useGame();
  return (
    <main className="app">
      <Suspense fallback={<p className="sub loading" role="status">Cargando…</p>}>
      {screen === 'menu' && <MainMenuScreen />}
      {screen === 'prep' && <PartySetupScreen />}
      {screen === 'result' && <ResultsScreen />}
      {screen === 'map' && <ExpeditionMapScreen />}
      {screen === 'battle' && <BattleScreen />}
      {screen === 'reward' && <RewardScreen />}
      {screen === 'rest' && <RestScreen />}
      {screen === 'shop' && <MerchantScreen />}
      {screen === 'event' && <EventScreen />}
      {screen === 'chest' && <ChestScreen />}
      {screen === 'team' && <TeamScreen />}
      {screen === 'upgrades' && <UpgradesScreen />}
      {screen === 'archive' && <ArchiveScreen />}
      {screen === 'roster' && <RosterScreen />}
      {screen === 'daily' && <DailyScreen />}
      </Suspense>
    </main>
  );
}

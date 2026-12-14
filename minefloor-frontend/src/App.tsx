import { GameScreen } from './features/game/GameScreen';
import { Home } from './features/home/Home';
import { useGameStore } from './store/gameStore';

export function App() {
  const screen = useGameStore((s) => s.screen);
  return screen === 'game' ? <GameScreen /> : <Home />;
}

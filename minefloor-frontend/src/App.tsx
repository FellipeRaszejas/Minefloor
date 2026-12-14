import { useEffect } from 'react';
import { audio } from './audio/audio';
import { GameScreen } from './features/game/GameScreen';
import { Hub } from './features/hub/Hub';
import { Home } from './features/home/Home';
import { useGameStore } from './store/gameStore';
import { usePrefs } from './store/prefsStore';

export function App() {
  const screen = useGameStore((s) => s.screen);
  const parallax = usePrefs((s) => s.prefs.parallax);

  // Libera o som no primeiro gesto (exigência dos navegadores).
  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Fundo que acompanha o mouse (só com mouse de verdade e sem pedido de pouco movimento).
  useEffect(() => {
    const root = document.documentElement;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!parallax || !fine || calm) {
      root.style.removeProperty('--mf-px');
      root.style.removeProperty('--mf-py');
      return;
    }
    const move = (e: PointerEvent) => {
      root.style.setProperty('--mf-px', (e.clientX / window.innerWidth - 0.5).toFixed(3));
      root.style.setProperty('--mf-py', (e.clientY / window.innerHeight - 0.5).toFixed(3));
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [parallax]);

  if (screen === 'game') return <GameScreen />;
  if (screen === 'hub') return <Hub />;
  return <Home />;
}

/**
 * Ponte entre o que aconteceu na partida e os efeitos (som, vibração, partículas).
 * O gameStore chama estas funções depois de cada ação; elas decidem o que tocar.
 */
import { audio } from '../audio/audio';
import { vibrate } from '../audio/haptics';
import { burst, cellCenter, confetti } from '../render/fx';
import { usePrefs } from '../store/prefsStore';

const haptics = () => usePrefs.getState().prefs.haptics;

/** Abertura de células: explosão (com partículas) ou clique/cascata. */
export function onOpened(count: number, exploded: number | null): void {
  if (exploded !== null) {
    audio.explode();
    vibrate([200, 100, 300], haptics());
    burst(cellCenter(exploded), ['#ef4444', '#f97316', '#facc15', '#fff7ed'], 70);
    return;
  }
  if (count > 1) audio.cascade(count);
  else audio.click();
}

export function onFlag(): void {
  audio.flag();
  vibrate(15, haptics());
}

export function onWon(): void {
  audio.win();
  vibrate([80, 60, 80, 60, 200], haptics());
  confetti();
}

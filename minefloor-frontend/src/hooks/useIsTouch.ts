import { useSyncExternalStore } from 'react';

const QUERY = '(pointer: coarse)';

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

export function isTouchDevice(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(QUERY).matches;
}

/** Aparelho de toque (celular/tablet): mostra a barra Cavar/Bandeira e aplica o limite de células. */
export function useIsTouch(): boolean {
  return useSyncExternalStore(subscribe, isTouchDevice, () => false);
}

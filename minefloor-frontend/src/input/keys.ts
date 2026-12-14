/**
 * Atalhos de teclado personalizáveis (Sprint 4). Funções puras: testadas em keys.test.ts.
 * Cada tecla é guardada em minúsculas, como vem de KeyboardEvent.key (ex.: "r", "escape", " ").
 */
import { KEY_ACTIONS, type KeyAction, type KeyMap } from '../storage/prefs';

/** Teclas que o navegador usa para outras coisas e por isso não podem ser atalhos do jogo. */
const RESERVED = ['tab', 'enter', 'shift', 'control', 'alt', 'meta', 'capslock'];

export function normalizeKey(key: string): string {
  return key.toLowerCase();
}

export function isReserved(key: string): boolean {
  return RESERVED.includes(normalizeKey(key));
}

/** Qual ação esta tecla dispara, se alguma. */
export function actionForKey(key: string, keys: KeyMap): KeyAction | null {
  const k = normalizeKey(key);
  return KEY_ACTIONS.find((a) => keys[a] === k) ?? null;
}

/** Se `key` já é usada por outra ação (diferente de `action`), devolve essa ação. */
export function findConflict(keys: KeyMap, action: KeyAction, key: string): KeyAction | null {
  const k = normalizeKey(key);
  return KEY_ACTIONS.find((a) => a !== action && keys[a] === k) ?? null;
}

/** Texto amigável da tecla para a tela de atalhos. */
export function keyLabel(key: string): string {
  if (key === ' ') return 'Espaço';
  if (key.length === 1) return key.toUpperCase();
  return key.charAt(0).toUpperCase() + key.slice(1);
}

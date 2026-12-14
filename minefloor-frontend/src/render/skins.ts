import type { BombSkin, FlagSkin } from '../storage/prefs';

/** Skins de bandeira e bomba (Sprint 3). Na Sprint 6 algumas viram itens da loja. */
export const FLAG_ICONS: Record<FlagSkin, string> = {
  classic: '🚩',
  skull: '☠️',
  warning: '⚠️',
  star: '⭐',
  pin: '📍',
  target: '🎯',
};

export const BOMB_ICONS: Record<BombSkin, string> = {
  mine: '💣',
  dynamite: '🧨',
  clock: '⏰',
  creeper: '👾',
  meteor: '☄️',
  naval: '⚓',
};

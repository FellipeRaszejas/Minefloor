import type { BombSkin, FlagSkin, ThemeId } from '../storage/prefs';

/** Skins de bandeira e bomba (Sprint 3). Algumas são compradas na loja (Sprint 6, catalog.ts). */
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

/** Temas da loja trocam os ícones (kb/07): Natureza (flor e colmeia), Espaço (satélite e asteroide). */
export const THEME_ICONS: Partial<Record<ThemeId, { flag: string; bomb: string }>> = {
  nature: { flag: '🌻', bomb: '🍯' },
  space: { flag: '🛰️', bomb: '🪨' },
};

/** Ícones efetivos: o do tema manda; sem tema especial, vale a skin escolhida. */
export function effectiveIcons(theme: ThemeId, flagSkin: FlagSkin, bombSkin: BombSkin): { flag: string; bomb: string } {
  const themed = THEME_ICONS[theme];
  return themed ?? { flag: FLAG_ICONS[flagSkin], bomb: BOMB_ICONS[bombSkin] };
}

/**
 * Loja (Sprint 6, kb/08): o que custa moedas e o que já é gratuito.
 * IDs: "theme:nature", "flag:skull", "bomb:dynamite", "palette:custom".
 * Preços são proposta inicial (P5, a calibrar).
 */
import type { BombSkin, FlagSkin, ThemeId } from '../storage/prefs';

export type ItemKind = 'theme' | 'flag' | 'bomb' | 'palette';

export interface ShopItem {
  id: string;
  kind: ItemKind;
  /** Valor que vai para as preferências ao equipar (tema, skin...). */
  value: string;
  price: number;
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'theme:nature', kind: 'theme', value: 'nature', price: 300 },
  { id: 'theme:space', kind: 'theme', value: 'space', price: 300 },
  { id: 'theme:hacker', kind: 'theme', value: 'hacker', price: 300 },
  { id: 'palette:custom', kind: 'palette', value: 'custom', price: 200 },
  { id: 'flag:skull', kind: 'flag', value: 'skull', price: 80 },
  { id: 'flag:warning', kind: 'flag', value: 'warning', price: 80 },
  { id: 'flag:star', kind: 'flag', value: 'star', price: 80 },
  { id: 'flag:pin', kind: 'flag', value: 'pin', price: 80 },
  { id: 'flag:target', kind: 'flag', value: 'target', price: 80 },
  { id: 'bomb:dynamite', kind: 'bomb', value: 'dynamite', price: 120 },
  { id: 'bomb:clock', kind: 'bomb', value: 'clock', price: 120 },
  { id: 'bomb:creeper', kind: 'bomb', value: 'creeper', price: 120 },
  { id: 'bomb:meteor', kind: 'bomb', value: 'meteor', price: 120 },
  { id: 'bomb:naval', kind: 'bomb', value: 'naval', price: 120 },
];

/** Gratuitos: nunca aparecem como compra. */
export const FREE_IDS: ReadonlySet<string> = new Set([
  'theme:classic',
  'theme:neon',
  'theme:glass',
  'theme:pastel',
  'theme:flat',
  'theme:contrast',
  'flag:classic',
  'bomb:mine',
]);

export const itemById = (id: string): ShopItem | undefined => SHOP_ITEMS.find((i) => i.id === id);

/** ID do item de um tema (o tema Personalizado é liberado pela paleta). */
export function themeItemId(theme: ThemeId): string {
  return theme === 'custom' ? 'palette:custom' : `theme:${theme}`;
}

export function flagItemId(flag: FlagSkin): string {
  return `flag:${flag}`;
}

export function bombItemId(bomb: BombSkin): string {
  return `bomb:${bomb}`;
}

export function isOwned(owned: readonly string[], id: string): boolean {
  return FREE_IDS.has(id) || owned.includes(id);
}

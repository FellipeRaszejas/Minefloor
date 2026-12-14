import { describe, expect, it } from 'vitest';
import { FREE_IDS, SHOP_ITEMS, isOwned, themeItemId } from './catalog';

describe('loja', () => {
  it('nenhum item tem ID repetido', () => {
    const ids = SHOP_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('todo preço é positivo', () => {
    for (const i of SHOP_ITEMS) expect(i.price).toBeGreaterThan(0);
  });

  it('gratuitos são sempre do dono, sem compra', () => {
    expect(isOwned([], 'theme:neon')).toBe(true);
    expect(isOwned([], 'flag:classic')).toBe(true);
    expect(isOwned([], 'theme:nature')).toBe(false);
  });

  it('item comprado passa a ser do dono', () => {
    expect(isOwned(['theme:nature'], 'theme:nature')).toBe(true);
  });

  it('tema Personalizado é liberado pela paleta', () => {
    expect(themeItemId('custom')).toBe('palette:custom');
    expect(themeItemId('space')).toBe('theme:space');
    expect(isOwned([], 'palette:custom')).toBe(false);
  });

  it('gratuitos não estão no catálogo de compra', () => {
    for (const id of FREE_IDS) expect(SHOP_ITEMS.some((i) => i.id === id)).toBe(false);
  });
});

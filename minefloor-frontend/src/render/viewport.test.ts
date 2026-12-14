import { describe, expect, it } from 'vitest';
import { clampCell, clampZoom, visibleRange, ZOOM_MAX, ZOOM_MIN } from './viewport';

describe('janela de visualização (virtualização)', () => {
  it('no topo, desenha desde a primeira linha até a área visível mais uma folga', () => {
    expect(visibleRange(0, 200, 20, 100, 4)).toEqual([0, 14]);
  });

  it('no meio do mapa, a janela acompanha a rolagem', () => {
    expect(visibleRange(1000, 200, 20, 100, 4)).toEqual([46, 64]);
  });

  it('nunca passa do fim do mapa', () => {
    const [, end] = visibleRange(99_999, 200, 20, 100, 4);
    expect(end).toBeLessThanOrEqual(100);
  });

  it('mapa pequeno: tudo visível', () => {
    expect(visibleRange(0, 2000, 20, 10, 4)).toEqual([0, 10]);
  });
});

describe('zoom e tamanho da célula', () => {
  it('zoom fica entre o mínimo e o máximo', () => {
    expect(clampZoom(0.01)).toBe(ZOOM_MIN);
    expect(clampZoom(99)).toBe(ZOOM_MAX);
    expect(clampZoom(1.5)).toBe(1.5);
  });

  it('célula entre 8 e 96 px', () => {
    expect(clampCell(2)).toBe(8);
    expect(clampCell(500)).toBe(96);
    expect(clampCell(31.4)).toBe(31);
  });
});

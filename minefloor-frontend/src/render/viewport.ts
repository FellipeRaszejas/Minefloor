/**
 * Matemática da janela de visualização (Sprint 5). Funções puras, testadas em viewport.test.ts.
 */

/** Acima deste número de células, o tabuleiro só desenha as linhas visíveis (virtualização). */
export const VIRTUAL_THRESHOLD = 2500;
/** Linhas extras acima e abaixo da área visível, para a rolagem não mostrar vazio. */
export const OVERSCAN_ROWS = 4;
export const ZOOM_MIN = 0.5;
export const ZOOM_MAX = 3;

export function clampZoom(z: number): number {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
}

/** Lado da célula em pixels: nunca menor que 8 (ilegível) nem maior que 96. */
export function clampCell(px: number): number {
  return Math.min(96, Math.max(8, Math.round(px)));
}

/**
 * Quais linhas desenhar: [primeira, fim) em índices de linha.
 * scrollTop: rolagem atual; viewH: altura visível; rowStep: altura de uma linha + espaço.
 */
export function visibleRange(
  scrollTop: number,
  viewH: number,
  rowStep: number,
  rows: number,
  overscan: number,
): [number, number] {
  if (rowStep <= 0 || rows <= 0) return [0, 0];
  const first = Math.min(rows, Math.max(0, Math.floor(scrollTop / rowStep) - overscan));
  const last = Math.min(rows, Math.ceil((scrollTop + viewH) / rowStep) + overscan);
  return [first, Math.max(first, last)];
}

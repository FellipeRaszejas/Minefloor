/**
 * Modo daltônico estilo dominó (kb/10). Um número vira "faces" de dominó:
 * cada face mostra até 6 pontos. 1–6 = uma face; 7–12 = duas; ... 19–24 = quatro.
 * Funções puras: testadas em domino.test.ts.
 */

/** Quantos pontos tem cada face, para representar o número n. */
export function dominoFaces(n: number): number[] {
  const faces: number[] = [];
  let rest = n;
  while (rest > 0) {
    const pips = Math.min(6, rest);
    faces.push(pips);
    rest -= pips;
  }
  return faces;
}

// Posições dos pontos dentro de uma face de 10x10 (coordenadas x, y).
const TL: [number, number] = [2.8, 2.8];
const TR: [number, number] = [7.2, 2.8];
const ML: [number, number] = [2.8, 5];
const MR: [number, number] = [7.2, 5];
const C: [number, number] = [5, 5];
const BL: [number, number] = [2.8, 7.2];
const BR: [number, number] = [7.2, 7.2];

const LAYOUTS: Record<number, [number, number][]> = {
  1: [C],
  2: [TL, BR],
  3: [TL, C, BR],
  4: [TL, TR, BL, BR],
  5: [TL, TR, C, BL, BR],
  6: [TL, TR, ML, MR, BL, BR],
};

/** Posições dos pontos para uma face com `count` pontos (1 a 6). */
export function pipLayout(count: number): [number, number][] {
  return LAYOUTS[count] ?? [];
}

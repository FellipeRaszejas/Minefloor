import { describe, expect, it } from 'vitest';
import { dominoFaces, pipLayout } from './domino';

describe('modo dominó (daltonismo)', () => {
  it('até 6 pontos cabem numa face', () => {
    expect(dominoFaces(1)).toEqual([1]);
    expect(dominoFaces(6)).toEqual([6]);
  });

  it('7 pontos viram duas faces', () => {
    expect(dominoFaces(7)).toEqual([6, 1]);
  });

  it('24 pontos (máximo com bombas múltiplas) cabem em quatro faces', () => {
    expect(dominoFaces(24)).toEqual([6, 6, 6, 6]);
  });

  it('o total de pontos é sempre o número, e nenhuma face passa de 6', () => {
    for (let n = 1; n <= 24; n++) {
      const faces = dominoFaces(n);
      expect(faces.reduce((a, b) => a + b, 0)).toBe(n);
      expect(Math.max(...faces)).toBeLessThanOrEqual(6);
    }
  });

  it('cada face tem exatamente a quantidade de pontos pedida', () => {
    for (let c = 1; c <= 6; c++) expect(pipLayout(c)).toHaveLength(c);
  });
});

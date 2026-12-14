import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  Rng,
  SquareGrid,
  dailySeedCode,
  formatSeedCode,
  generateAfterFirstClick,
  generateSeeded,
  hash32,
  mineCountFor,
  parseSeedCode,
  safeZone,
} from './index';

const fixtures = resolve(__dirname, '../../../shared/fixtures');
const load = <T>(name: string): T => JSON.parse(readFileSync(resolve(fixtures, name), 'utf8')) as T;

describe('PRNG — vetores compartilhados com o Java', () => {
  const vectors = load<{ seed: string; hash32: number[]; uint32: number[]; int1000: number[] }[]>('prng.json');

  it.each(vectors)('seed "$seed"', (v) => {
    expect([0, 1, 2, 3].map((s) => hash32(v.seed, s))).toEqual(v.hash32);
    const a = new Rng(v.seed);
    expect(Array.from({ length: 10 }, () => a.nextUint32())).toEqual(v.uint32);
    const b = new Rng(v.seed);
    expect(Array.from({ length: 10 }, () => b.nextInt(1000))).toEqual(v.int1000);
  });
});

describe('Geração por seed — vetores compartilhados com o Java', () => {
  const vectors = load<{ code: string; startCell: number; mineCells: number[]; adjacentChecksum: number }[]>(
    'boards.json',
  );

  it.each(vectors)('$code', (v) => {
    const parsed = parseSeedCode(v.code)!;
    const { board, startCell, topology } = generateSeeded(parsed);
    expect(startCell).toBe(v.startCell);
    expect(board.mineCells).toEqual(v.mineCells);
    let checksum = 0;
    board.adjacent.forEach((n, i) => (checksum += (i + 1) * n));
    expect(checksum).toBe(v.adjacentChecksum);
    // RF03: célula inicial e vizinhas sem bomba
    for (const c of safeZone(topology, startCell)) expect(board.mines[c]).toBe(0);
  });

  it('Desafio Diário', () => {
    for (const d of load<{ date: string; code: string }[]>('daily.json')) {
      expect(dailySeedCode(d.date)).toBe(d.code);
    }
  });
});

describe('SquareGrid', () => {
  const g = new SquareGrid(9, 9);
  it('quantidade de vizinhos: canto 3, borda 5, meio 8', () => {
    expect(g.neighbors(g.id(0, 0))).toHaveLength(3);
    expect(g.neighbors(g.id(4, 0))).toHaveLength(5);
    expect(g.neighbors(g.id(4, 4))).toHaveLength(8);
  });
  it('vizinhos em ordem crescente', () => {
    const n = g.neighbors(g.id(4, 4));
    expect([...n].sort((a, b) => a - b)).toEqual(n);
  });
  it('rejeita tamanho inválido', () => {
    expect(() => new SquareGrid(0, 5)).toThrow();
  });
});

describe('Configuração e código de seed', () => {
  it('ida e volta do código', () => {
    const code = 'S30x16-D3-TA-xyz';
    expect(formatSeedCode(parseSeedCode(code)!)).toBe(code);
  });
  it('rejeita códigos inválidos', () => {
    expect(parseSeedCode('S4x4-D1-CL-a')).toBeNull();
    expect(parseSeedCode('S9x9-D5-CL-a')).toBeNull();
    expect(parseSeedCode('S101x9-D1-CL-a')).toBeNull();
    expect(parseSeedCode('lixo')).toBeNull();
  });
  it('densidades do RF02', () => {
    expect(mineCountFor(9, 9, 1)).toBe(10);
    expect(mineCountFor(16, 16, 2)).toBe(41);
    expect(mineCountFor(30, 16, 3)).toBe(101);
    expect(mineCountFor(100, 100, 4)).toBe(2500);
  });
  it('nunca deixa bombas maiores que o espaço livre', () => {
    expect(mineCountFor(5, 5, 4)).toBeLessThanOrEqual(25 - 9);
  });
});

describe('RF03 — primeiro clique seguro (modo livre)', () => {
  it('em 200 mapas, o clique e as vizinhas nunca têm bomba', () => {
    const g = new SquareGrid(9, 9);
    for (let i = 0; i < 200; i++) {
      const click = i % g.cellCount;
      const board = generateAfterFirstClick(g, 10, click, `t${i}`);
      for (const c of safeZone(g, click)) expect(board.mines[c]).toBe(0);
      expect(board.mineCells).toHaveLength(10);
    }
  });
});

describe('RNF03 — desempenho', () => {
  it('gera 100x100 Extremo em menos de 50 ms', () => {
    const t0 = performance.now();
    generateSeeded(parseSeedCode('S100x100-D4-CL-perf')!);
    expect(performance.now() - t0).toBeLessThan(50);
  });
});

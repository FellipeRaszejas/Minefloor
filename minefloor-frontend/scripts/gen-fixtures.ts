/**
 * Gera os vetores de teste compartilhados entre o front (TS) e a API (Java).
 * Rode só quando a especificação do motor mudar de propósito:
 *   npm run fixtures -w minefloor-frontend
 * Depois disso, os testes dos dois lados precisam passar com os novos arquivos.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Rng, hash32 } from '../src/engine/prng';
import { dailySeedCode, parseSeedCode } from '../src/engine/config';
import { generateSeeded } from '../src/engine/generate';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../../shared/fixtures');
mkdirSync(outDir, { recursive: true });

const write = (name: string, data: unknown) =>
  writeFileSync(resolve(outDir, name), JSON.stringify(data, null, 2) + '\n', 'utf8');

const PRNG_SEEDS = ['', 'a', 'abc', 'minefloor', 'd20261214', 'Ação-ñ', 'emoji🙂'];

write(
  'prng.json',
  PRNG_SEEDS.map((seed) => {
    const rngU = new Rng(seed);
    const rngI = new Rng(seed);
    return {
      seed,
      hash32: [0, 1, 2, 3].map((s) => hash32(seed, s)),
      uint32: Array.from({ length: 10 }, () => rngU.nextUint32()),
      int1000: Array.from({ length: 10 }, () => rngI.nextInt(1000)),
    };
  }),
);

export const BOARD_CODES = [
  'S5x5-D4-CL-tiny',
  'S9x9-D1-CL-abc',
  'S16x16-D2-CL-d20261214',
  'S30x16-D3-TA-xyz',
  'S50x50-D4-CL-mobile',
  'S100x100-D4-CL-big',
];

write(
  'boards.json',
  BOARD_CODES.map((code) => {
    const parsed = parseSeedCode(code);
    if (!parsed) throw new Error(`Código inválido: ${code}`);
    const { board, startCell } = generateSeeded(parsed);
    let adjacentChecksum = 0;
    board.adjacent.forEach((v, i) => (adjacentChecksum += (i + 1) * v));
    return { code, startCell, mineCells: board.mineCells, adjacentChecksum };
  }),
);

write(
  'daily.json',
  ['2026-01-01', '2026-12-14', '2027-02-28'].map((date) => ({ date, code: dailySeedCode(date) })),
);

console.log(`Fixtures gravados em ${outDir}`);

import { Rng } from './prng';
import type { CellId, Topology } from './topology';

export type CellState = 'closed' | 'open' | 'flagged';

/** Visão lógica de uma célula (o armazenamento interno usa arrays tipados). */
export interface Cell {
  /** 0..3 — quantidade de bombas (Modo Bombas Múltiplas usa 2 e 3). */
  mines: number;
  /** Soma das bombas nos vizinhos (0..24 no quadrado com bombas múltiplas). */
  adjacent: number;
  state: CellState;
  /** 0..3 — bandeiras com contador. */
  flags: number;
}

export const STATE_CLOSED = 0;
export const STATE_OPEN = 1;
export const STATE_FLAGGED = 2;
const STATE_NAMES: CellState[] = ['closed', 'open', 'flagged'];

export class Board {
  readonly mines: Uint8Array;
  readonly adjacent: Uint8Array;
  readonly state: Uint8Array;
  readonly flags: Uint8Array;

  constructor(readonly topology: Topology) {
    const n = topology.cellCount;
    this.mines = new Uint8Array(n);
    this.adjacent = new Uint8Array(n);
    this.state = new Uint8Array(n);
    this.flags = new Uint8Array(n);
  }

  cell(id: CellId): Cell {
    return {
      mines: this.mines[id],
      adjacent: this.adjacent[id],
      state: STATE_NAMES[this.state[id]],
      flags: this.flags[id],
    };
  }

  get mineCells(): CellId[] {
    const out: CellId[] = [];
    for (let i = 0; i < this.mines.length; i++) if (this.mines[i] > 0) out.push(i);
    return out;
  }

  /** RF04 — recalcula a adjacência de todas as células. */
  computeAdjacency(): void {
    const { topology, mines, adjacent } = this;
    for (let i = 0; i < topology.cellCount; i++) {
      let sum = 0;
      for (const nb of topology.neighbors(i)) sum += mines[nb];
      adjacent[i] = sum;
    }
  }
}

/**
 * Sorteia `mineCount` bombas fora de `excluded` usando Fisher–Yates parcial
 * sobre as células candidatas em ordem crescente. Determinístico para a mesma Rng.
 * Especificação espelhada em Java (MineGenerator.java).
 */
export function placeMines(
  board: Board,
  mineCount: number,
  rng: Rng,
  excluded: ReadonlySet<CellId> = new Set(),
): void {
  const candidates: CellId[] = [];
  for (let i = 0; i < board.topology.cellCount; i++) if (!excluded.has(i)) candidates.push(i);
  if (mineCount > candidates.length) {
    throw new Error(`Bombas demais: ${mineCount} para ${candidates.length} células livres`);
  }
  for (let i = 0; i < mineCount; i++) {
    const j = i + rng.nextInt(candidates.length - i);
    const tmp = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = tmp;
    board.mines[candidates[i]] = 1;
  }
  board.computeAdjacency();
}

/** Célula + vizinhas: a área que nunca recebe bomba (RF03). */
export function safeZone(topology: Topology, cell: CellId): Set<CellId> {
  return new Set([cell, ...topology.neighbors(cell)]);
}

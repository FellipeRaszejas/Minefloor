import { Board, placeMines, safeZone } from './board';
import { mineCountFor, type SeedCode } from './config';
import { Rng } from './prng';
import { SquareGrid, type CellId } from './topology';

export interface GeneratedBoard {
  board: Board;
  topology: SquareGrid;
  /** Célula inicial segura destacada (mapas por seed, diário e multiplayer — D3). */
  startCell: CellId;
}

/**
 * Mapa a partir de um código de seed: igual para todos.
 * 1) sorteia a célula inicial; 2) exclui ela e as vizinhas; 3) posiciona as bombas.
 * Espelhado em Java (SeededGenerator.java) e validado por shared/fixtures/boards.json.
 */
export function generateSeeded({ config, seed }: SeedCode): GeneratedBoard {
  const topology = new SquareGrid(config.width, config.height);
  const board = new Board(topology);
  const rng = new Rng(seed);
  const startCell = rng.nextInt(topology.cellCount);
  placeMines(board, mineCountFor(config.width, config.height, config.difficulty), rng, safeZone(topology, startCell));
  return { board, topology, startCell };
}

/** Modo livre (RF03): bombas só depois do primeiro clique, fora da área segura. */
export function generateAfterFirstClick(
  topology: SquareGrid,
  mineCount: number,
  firstClick: CellId,
  seed: string,
): Board {
  const board = new Board(topology);
  placeMines(board, mineCount, new Rng(seed), safeZone(topology, firstClick));
  return board;
}

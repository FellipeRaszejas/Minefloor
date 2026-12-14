/**
 * Abstração de geometria. O motor só conversa com esta interface,
 * então hexagonal, triangular, cubo e infinito entram sem mudar o resto.
 */
export type CellId = number;

export interface Position {
  x: number;
  y: number;
}

export interface Topology {
  readonly kind: string;
  readonly cellCount: number;
  /** Vizinhos em ordem crescente de id (a ordem importa para o determinismo). */
  neighbors(cell: CellId): readonly CellId[];
  layout(cell: CellId): Position;
}

/** Grade quadrada: 8 vizinhos (horizontal, vertical e diagonal). Ids em ordem de linha. */
export class SquareGrid implements Topology {
  readonly kind = 'square';
  readonly cellCount: number;
  private readonly cache: CellId[][];

  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
      throw new Error(`Tamanho inválido: ${width}x${height}`);
    }
    this.cellCount = width * height;
    this.cache = new Array(this.cellCount);
  }

  id(x: number, y: number): CellId {
    return y * this.width + x;
  }

  layout(cell: CellId): Position {
    return { x: cell % this.width, y: Math.floor(cell / this.width) };
  }

  neighbors(cell: CellId): readonly CellId[] {
    const hit = this.cache[cell];
    if (hit) return hit;
    const { x, y } = this.layout(cell);
    const out: CellId[] = [];
    for (let dy = -1; dy <= 1; dy++) {
      const ny = y + dy;
      if (ny < 0 || ny >= this.height) continue;
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx;
        if (nx < 0 || nx >= this.width) continue;
        out.push(this.id(nx, ny));
      }
    }
    this.cache[cell] = out;
    return out;
  }
}

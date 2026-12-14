/**
 * Regras de uma partida (RF03–RF08). Código puro, sem React.
 * O tempo é sempre passado de fora (`now`, em ms) para o motor ser testável e determinístico.
 */
import { Board, STATE_CLOSED, STATE_FLAGGED, STATE_OPEN, placeMines, safeZone } from './board';
import { formatSeedCode, mineCountFor, type Difficulty, type GameConfig, type SeedCode } from './config';
import { generateSeeded } from './generate';
import { Rng, randomSeed } from './prng';
import { SquareGrid, type CellId } from './topology';

export type GameStatus = 'ready' | 'playing' | 'won' | 'lost';

export interface OpenedCell {
  cell: CellId;
  /** Distância (em passos de flood fill) até o clique — usada na animação em onda. */
  dist: number;
}

export interface ActionResult {
  opened: OpenedCell[];
  exploded: CellId | null;
  changed: boolean;
}

export interface LossReport {
  /** Bomba que explodiu; null quando a derrota foi por tempo esgotado. */
  exploded: CellId | null;
  /** Bombas não marcadas, ordenadas da mais próxima à mais distante da explosão. */
  missedMines: CellId[];
  /** Bandeiras colocadas onde não havia bomba. */
  wrongFlags: CellId[];
}

const NOTHING: ActionResult = { opened: [], exploded: null, changed: false };

/** P2 (kb/16-pendencias.md) — segundos por célula segura no Contra o Tempo. Calibrar em playtest. */
const SECONDS_PER_SAFE_CELL: Record<Difficulty, number> = { 1: 0.6, 2: 0.8, 3: 1.0, 4: 1.2 };
const MIN_TIME_LIMIT_S = 30;

export function timeLimitMs(config: GameConfig): number {
  const safe = config.width * config.height - mineCountFor(config.width, config.height, config.difficulty);
  return Math.max(MIN_TIME_LIMIT_S, Math.round(safe * SECONDS_PER_SAFE_CELL[config.difficulty])) * 1000;
}

/** De onde veio a partida: livre (aleatória), código de seed ou Desafio Diário. */
export type GameKind = 'free' | 'seed' | 'daily';

export interface GameMeta {
  kind: GameKind;
  /** Data UTC do Desafio Diário (AAAA-MM-DD); null nos outros tipos. */
  dailyDate: string | null;
  /** Identifica esta tentativa do diário (só a 1ª tentativa do dia conta — D17). */
  attemptId?: string;
}

const FREE: GameMeta = { kind: 'free', dailyDate: null };

export interface SavedGame {
  v: 1;
  /** Opcionais para continuar lendo saves da Sprint 1. */
  meta?: GameMeta;
  actions?: number;
  flagsPlaced?: number;
  chordsUsed?: number;
  config: GameConfig;
  seed: string;
  startCell: CellId | null;
  generated: boolean;
  mines: CellId[];
  /** Um dígito por célula: 0 fechada, 1 aberta, 2 bandeira. */
  state: string;
  status: GameStatus;
  exploded: CellId | null;
  elapsedMs: number;
}

export class Game {
  readonly topology: SquareGrid;
  readonly mineCount: number;
  readonly board: Board;
  status: GameStatus = 'ready';
  exploded: CellId | null = null;
  openedCount = 0;
  flagCount = 0;
  /** Ações que mudaram o tabuleiro (abrir, bandeira, chording) — base para cliques/s. */
  actions = 0;
  /** Bandeiras colocadas (não conta as retiradas) e chordings que abriram células. Usados nas conquistas. */
  flagsPlaced = 0;
  chordsUsed = 0;
  private generated: boolean;
  private elapsedMs = 0;
  private runningSince: number | null = null;

  private constructor(
    readonly config: GameConfig,
    readonly seed: string,
    /** Célula inicial destacada (mapas por seed). null no modo livre. */
    readonly startCell: CellId | null,
    mines: CellId[] | null,
    readonly meta: GameMeta = FREE,
  ) {
    this.topology = new SquareGrid(config.width, config.height);
    this.board = new Board(this.topology);
    this.mineCount = mines ? mines.length : mineCountFor(config.width, config.height, config.difficulty);
    this.generated = mines !== null;
    if (mines) {
      for (const m of mines) this.board.mines[m] = 1;
      this.board.computeAdjacency();
    }
  }

  /** Modo livre (RF03): as bombas só são sorteadas no primeiro clique. */
  static create(config: GameConfig, seed: string = randomSeed()): Game {
    return new Game(config, seed, null, null);
  }

  /** Mapa por seed (diário, código compartilhado): já gerado, com célula inicial. */
  static seeded(code: SeedCode, meta: GameMeta = { kind: 'seed', dailyDate: null }): Game {
    const { board, startCell } = generateSeeded(code);
    return new Game(code.config, code.seed, startCell, board.mineCells, meta);
  }

  /** Código compartilhável (só existe para mapas por seed e diário). */
  get seedCode(): string | null {
    return this.meta.kind === 'free' ? null : formatSeedCode({ config: this.config, seed: this.seed });
  }

  /** Bombas em posições exatas (testes; futuramente o editor de mapas). */
  static fromMines(config: GameConfig, mines: CellId[], startCell: CellId | null = null): Game {
    return new Game(config, 'custom', startCell, mines);
  }

  get finished(): boolean {
    return this.status === 'won' || this.status === 'lost';
  }

  get minesLeft(): number {
    return this.mineCount - this.flagCount;
  }

  get isGenerated(): boolean {
    return this.generated;
  }

  get timeLimitMs(): number | null {
    return this.config.mode === 'TA' ? timeLimitMs(this.config) : null;
  }

  // ---------- tempo ----------

  elapsed(now: number): number {
    return this.elapsedMs + (this.runningSince !== null ? Math.max(0, now - this.runningSince) : 0);
  }

  /** Tempo restante no Contra o Tempo (null no Clássico). */
  remaining(now: number): number | null {
    const limit = this.timeLimitMs;
    return limit === null ? null : Math.max(0, limit - this.elapsed(now));
  }

  pause(now: number): void {
    if (this.runningSince !== null) {
      this.elapsedMs = this.elapsed(now);
      this.runningSince = null;
    }
  }

  resume(now: number): void {
    if (this.status === 'playing' && this.runningSince === null) this.runningSince = now;
  }

  get running(): boolean {
    return this.runningSince !== null;
  }

  /** RF08 — derrota por tempo esgotado. Retorna true se o estado mudou. */
  tick(now: number): boolean {
    const left = this.remaining(now);
    if (this.status !== 'playing' || left === null || left > 0) return false;
    this.elapsedMs = this.timeLimitMs!;
    this.runningSince = null;
    this.status = 'lost';
    this.exploded = null;
    return true;
  }

  private start(now: number): void {
    if (this.status === 'ready') {
      this.status = 'playing';
      this.runningSince = now;
    }
  }

  // ---------- ações ----------

  /** RF05 — abre uma célula. Em número já aberto, faz chording (RF07). */
  reveal(cell: CellId, now: number): ActionResult {
    if (this.finished || this.tick(now)) return NOTHING;
    const { state, mines } = this.board;
    if (state[cell] === STATE_OPEN) return this.chord(cell, now);
    if (state[cell] === STATE_FLAGGED) return NOTHING;

    if (!this.generated) {
      placeMines(this.board, this.mineCount, new Rng(this.seed), safeZone(this.topology, cell));
      this.generated = true;
    }
    this.start(now);

    this.actions++;
    if (mines[cell] > 0) return this.lose(cell, now);
    const opened = this.flood([cell]);
    this.checkWin(now);
    return { opened, exploded: null, changed: true };
  }

  /** RF06 — marca/desmarca bandeira. */
  toggleFlag(cell: CellId, now: number): ActionResult {
    if (this.finished || !this.generated || this.tick(now)) return NOTHING;
    const { state, flags } = this.board;
    if (state[cell] === STATE_OPEN) return NOTHING;
    if (state[cell] === STATE_FLAGGED) {
      state[cell] = STATE_CLOSED;
      flags[cell] = 0;
      this.flagCount--;
    } else {
      state[cell] = STATE_FLAGGED;
      flags[cell] = 1;
      this.flagCount++;
      this.flagsPlaced++;
    }
    this.start(now);
    this.actions++;
    return { opened: [], exploded: null, changed: true };
  }

  /** RF07 — número aberto com bandeiras suficientes em volta abre o resto dos vizinhos. */
  chord(cell: CellId, now: number): ActionResult {
    if (this.finished || this.tick(now)) return NOTHING;
    const { state, adjacent, mines } = this.board;
    if (state[cell] !== STATE_OPEN || adjacent[cell] === 0) return NOTHING;

    const neighbors = this.topology.neighbors(cell);
    let flagsAround = 0;
    for (const nb of neighbors) if (state[nb] === STATE_FLAGGED) flagsAround += this.board.flags[nb];
    if (flagsAround !== adjacent[cell]) return NOTHING;

    const targets = neighbors.filter((nb) => state[nb] === STATE_CLOSED);
    if (targets.length === 0) return NOTHING;
    this.actions++;
    const mine = targets.find((nb) => mines[nb] > 0);
    if (mine !== undefined) return this.lose(mine, now);

    this.chordsUsed++;
    const opened = this.flood(targets);
    this.checkWin(now);
    return { opened, exploded: null, changed: true };
  }

  /** Flood fill iterativo (BFS). Bandeiras interrompem a cadeia. */
  private flood(starts: CellId[]): OpenedCell[] {
    const { state, adjacent, mines } = this.board;
    const opened: OpenedCell[] = [];
    const queue: CellId[] = [];
    const dist: number[] = [];
    for (const s of starts) {
      if (state[s] !== STATE_CLOSED || mines[s] > 0) continue;
      state[s] = STATE_OPEN;
      queue.push(s);
      dist.push(0);
    }
    for (let head = 0; head < queue.length; head++) {
      const cell = queue[head];
      const d = dist[head];
      opened.push({ cell, dist: d });
      if (adjacent[cell] !== 0) continue;
      for (const nb of this.topology.neighbors(cell)) {
        if (state[nb] !== STATE_CLOSED || mines[nb] > 0) continue;
        state[nb] = STATE_OPEN;
        queue.push(nb);
        dist.push(d + 1);
      }
    }
    this.openedCount += opened.length;
    return opened;
  }

  private checkWin(now: number): void {
    if (this.openedCount !== this.topology.cellCount - this.mineCount) return;
    this.pause(now);
    this.status = 'won';
    // Na vitória, todas as bombas ganham bandeira (como no clássico).
    const { state, mines, flags } = this.board;
    for (let i = 0; i < mines.length; i++) {
      if (mines[i] > 0) {
        state[i] = STATE_FLAGGED;
        flags[i] = 1;
      }
    }
    this.flagCount = this.mineCount;
  }

  private lose(cell: CellId, now: number): ActionResult {
    this.pause(now);
    this.status = 'lost';
    this.exploded = cell;
    return { opened: [], exploded: cell, changed: true };
  }

  /** Destaque de erros no fim de jogo (revelação lenta, estilo Google). */
  lossReport(): LossReport | null {
    if (this.status !== 'lost') return null;
    const { state, mines } = this.board;
    const origin = this.exploded ?? this.topology.id(this.config.width >> 1, this.config.height >> 1);
    const o = this.topology.layout(origin);
    const distance = (c: CellId) => {
      const p = this.topology.layout(c);
      return (p.x - o.x) ** 2 + (p.y - o.y) ** 2;
    };
    const missedMines: CellId[] = [];
    const wrongFlags: CellId[] = [];
    for (let i = 0; i < mines.length; i++) {
      if (mines[i] > 0 && state[i] !== STATE_FLAGGED && i !== this.exploded) missedMines.push(i);
      if (mines[i] === 0 && state[i] === STATE_FLAGGED) wrongFlags.push(i);
    }
    missedMines.sort((a, b) => distance(a) - distance(b) || a - b);
    return { exploded: this.exploded, missedMines, wrongFlags };
  }

  // ---------- salvamento ----------

  serialize(now: number): SavedGame {
    return {
      v: 1,
      meta: this.meta,
      actions: this.actions,
      flagsPlaced: this.flagsPlaced,
      chordsUsed: this.chordsUsed,
      config: this.config,
      seed: this.seed,
      startCell: this.startCell,
      generated: this.generated,
      mines: this.generated ? this.board.mineCells : [],
      state: Array.from(this.board.state).join(''),
      status: this.status,
      exploded: this.exploded,
      elapsedMs: Math.round(this.elapsed(now)),
    };
  }

  /** Restaura uma partida salva. O cronômetro fica pausado até `resume`. */
  static deserialize(data: SavedGame): Game {
    const game = new Game(data.config, data.seed, data.startCell, data.generated ? data.mines : null, data.meta ?? FREE);
    game.actions = data.actions ?? 0;
    game.flagsPlaced = data.flagsPlaced ?? 0;
    game.chordsUsed = data.chordsUsed ?? 0;
    if (data.state.length !== game.topology.cellCount) throw new Error('Partida salva corrompida');
    const { state, flags } = game.board;
    for (let i = 0; i < state.length; i++) {
      const s = Number(data.state[i]);
      state[i] = s;
      if (s === STATE_OPEN && game.board.mines[i] === 0) game.openedCount++;
      if (s === STATE_FLAGGED) {
        flags[i] = 1;
        game.flagCount++;
      }
    }
    game.status = data.status;
    game.exploded = data.exploded;
    game.elapsedMs = data.elapsedMs;
    return game;
  }
}

import { describe, expect, it } from 'vitest';
import { Game, STATE_FLAGGED, STATE_OPEN, mineCountFor, safeZone, timeLimitMs, type GameConfig } from './index';

const CL = (w: number, h: number, difficulty: 1 | 2 | 3 | 4 = 1): GameConfig => ({ width: w, height: h, difficulty, mode: 'CL' });
const TA = (w: number, h: number): GameConfig => ({ width: w, height: h, difficulty: 1, mode: 'TA' });

/**
 * Tabuleiro 5x5 de teste, bombas em (4,0) e (4,4):
 *   . . . 1 *
 *   . . . 1 1
 *   . . . . .
 *   . . . 1 1
 *   . . . 1 *
 */
const MINES_5 = [4, 24];
const game5 = () => Game.fromMines(CL(5, 5), MINES_5);

describe('RF03 — primeiro clique', () => {
  it('nunca explode e nunca tem bomba nas vizinhas, em 300 partidas', () => {
    for (let i = 0; i < 300; i++) {
      const g = Game.create(CL(9, 9, 4), `s${i}`);
      const click = (i * 7) % 81;
      const r = g.reveal(click, 0);
      expect(r.exploded).toBeNull();
      for (const c of safeZone(g.topology, click)) expect(g.board.mines[c]).toBe(0);
      expect(g.board.mineCells).toHaveLength(mineCountFor(9, 9, 4));
    }
  });

  it('não permite bandeira antes do primeiro clique no modo livre', () => {
    const g = Game.create(CL(9, 9));
    expect(g.toggleFlag(0, 0).changed).toBe(false);
  });

  it('mesma seed + mesmo primeiro clique = mesmo mapa', () => {
    const a = Game.create(CL(16, 16, 3), 'abc');
    const b = Game.create(CL(16, 16, 3), 'abc');
    a.reveal(40, 0);
    b.reveal(40, 0);
    expect(a.board.mineCells).toEqual(b.board.mineCells);
  });
});

describe('RF05 — flood fill', () => {
  it('abre a área vazia em cadeia até os números, com distâncias para a onda', () => {
    const g = game5();
    const r = g.reveal(0, 0);
    expect(r.opened).toHaveLength(23);
    expect(r.opened[0]).toEqual({ cell: 0, dist: 0 });
    expect(Math.max(...r.opened.map((o) => o.dist))).toBeGreaterThan(2);
    expect(g.status).toBe('won');
  });

  it('número não abre vizinhos', () => {
    const g = game5();
    const r = g.reveal(3, 0); // número 1
    expect(r.opened).toEqual([{ cell: 3, dist: 0 }]);
    expect(g.status).toBe('playing');
  });

  it('bandeira interrompe a cadeia', () => {
    const g = game5();
    g.reveal(3, 0);
    g.toggleFlag(12, 0);
    g.reveal(0, 0);
    expect(g.board.state[12]).toBe(STATE_FLAGGED);
    expect(g.status).toBe('playing');
  });
});

describe('RF06 — bandeiras', () => {
  it('marca, desmarca e atualiza o contador', () => {
    const g = game5();
    g.reveal(3, 0);
    expect(g.minesLeft).toBe(2);
    g.toggleFlag(4, 0);
    expect(g.minesLeft).toBe(1);
    g.toggleFlag(4, 0);
    expect(g.minesLeft).toBe(2);
  });

  it('contador pode ficar negativo', () => {
    const g = game5();
    g.reveal(3, 0);
    for (const c of [5, 6, 7]) g.toggleFlag(c, 0);
    expect(g.minesLeft).toBe(-1);
  });

  it('não coloca bandeira em célula aberta e não abre célula com bandeira', () => {
    const g = game5();
    g.reveal(3, 0);
    expect(g.toggleFlag(3, 0).changed).toBe(false);
    g.toggleFlag(4, 0);
    expect(g.reveal(4, 0).changed).toBe(false);
  });
});

describe('RF07 — chording', () => {
  it('com bandeiras certas, abre os vizinhos', () => {
    const g = game5();
    g.reveal(3, 0);
    g.toggleFlag(4, 0);
    const r = g.reveal(3, 0); // clique no número já aberto
    expect(r.opened.length).toBeGreaterThan(0);
    expect(g.board.state[9]).toBe(STATE_OPEN);
  });

  it('com bandeiras de menos, não faz nada', () => {
    const g = game5();
    g.reveal(3, 0);
    expect(g.chord(3, 0).changed).toBe(false);
  });

  it('com bandeira errada, explode', () => {
    const g = game5();
    g.reveal(3, 0);
    g.toggleFlag(2, 0); // errada
    const r = g.chord(3, 0);
    expect(r.exploded).toBe(4);
    expect(g.status).toBe('lost');
  });
});

describe('Vitória e derrota', () => {
  it('derrota ao abrir bomba', () => {
    const g = game5();
    g.reveal(3, 0);
    const r = g.reveal(24, 0);
    expect(r.exploded).toBe(24);
    expect(g.status).toBe('lost');
    expect(g.reveal(0, 0).changed).toBe(false);
  });

  it('vitória marca todas as bombas', () => {
    const g = game5();
    g.reveal(0, 0);
    expect(g.status).toBe('won');
    expect(g.minesLeft).toBe(0);
    for (const m of MINES_5) expect(g.board.state[m]).toBe(STATE_FLAGGED);
  });

  it('relatório de erros: bombas não marcadas (mais perto primeiro) e bandeiras erradas', () => {
    const g = Game.fromMines(CL(5, 5), [0, 4, 24]);
    g.reveal(1, 0); // número: não abre em cadeia
    g.toggleFlag(2, 0); // errada
    g.toggleFlag(4, 0); // certa
    g.reveal(0, 0);
    expect(g.lossReport()).toEqual({ exploded: 0, missedMines: [24], wrongFlags: [2] });
  });
});

describe('Tempo', () => {
  it('cronômetro começa no primeiro clique e pausa', () => {
    const g = game5();
    expect(g.elapsed(1000)).toBe(0);
    g.reveal(3, 1000);
    expect(g.elapsed(4000)).toBe(3000);
    g.pause(4000);
    expect(g.elapsed(9000)).toBe(3000);
    g.resume(9000);
    expect(g.elapsed(10000)).toBe(4000);
  });

  it('RF08 — Contra o Tempo: perde quando zera', () => {
    const g = Game.fromMines(TA(5, 5), MINES_5);
    const limit = g.timeLimitMs!;
    expect(limit).toBe(timeLimitMs(TA(5, 5)));
    g.reveal(3, 0);
    expect(g.tick(limit - 1)).toBe(false);
    expect(g.remaining(limit - 1000)).toBe(1000);
    expect(g.tick(limit)).toBe(true);
    expect(g.status).toBe('lost');
    expect(g.lossReport()!.exploded).toBeNull();
  });

  it('limite mínimo de 30 s', () => {
    expect(timeLimitMs(TA(5, 5))).toBe(30_000);
    expect(timeLimitMs({ width: 16, height: 16, difficulty: 2, mode: 'TA' })).toBe(172_000);
  });
});

describe('Salvamento automático', () => {
  it('ida e volta preserva o estado e o tempo', () => {
    const g = Game.create(CL(16, 16, 2), 'save');
    g.reveal(100, 0);
    const flagTarget = g.board.mineCells[0];
    g.toggleFlag(flagTarget, 500);
    const saved = JSON.parse(JSON.stringify(g.serialize(2500)));
    const r = Game.deserialize(saved);
    expect(r.status).toBe('playing');
    expect(r.board.mineCells).toEqual(g.board.mineCells);
    expect(Array.from(r.board.state)).toEqual(Array.from(g.board.state));
    expect(r.openedCount).toBe(g.openedCount);
    expect(r.minesLeft).toBe(g.minesLeft);
    expect(r.elapsed(99999)).toBe(2500); // pausado até resume
    r.resume(10_000);
    expect(r.elapsed(11_000)).toBe(3500);
  });

  it('partida salva antes do primeiro clique continua sem mapa gerado', () => {
    const g = Game.create(CL(9, 9), 'x');
    const r = Game.deserialize(g.serialize(0));
    expect(r.isGenerated).toBe(false);
    expect(r.reveal(40, 0).exploded).toBeNull();
  });
});

describe('RNF03 — desempenho do flood fill', () => {
  it('abre um 100x100 quase vazio em menos de 50 ms', () => {
    const g = Game.fromMines(CL(100, 100), [9999]);
    const t0 = performance.now();
    const r = g.reveal(0, 0);
    expect(performance.now() - t0).toBeLessThan(50);
    expect(r.opened.length).toBe(9999);
  });

  it('50x50 Extremo: geração + primeiro clique em menos de 50 ms', () => {
    const t0 = performance.now();
    Game.create(CL(50, 50, 4), 'perf').reveal(1275, 0);
    expect(performance.now() - t0).toBeLessThan(50);
  });
});

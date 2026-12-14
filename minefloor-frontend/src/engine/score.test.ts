import { describe, expect, it } from 'vitest';
import { Game, coinsFor, computeScore, emojiGrid, parseSeedCode, timeLimitMs, type GameConfig } from './index';
import { bestTime, rankingKey, recordFlags, topScores, type GameResult } from '../progress/ranking';

const cfg = (difficulty: 1 | 2 | 3 | 4, mode: 'CL' | 'TA' = 'CL'): GameConfig => ({ width: 9, height: 9, difficulty, mode });

describe('RF09 — pontuação', () => {
  it('base = células × 10 × multiplicador da dificuldade', () => {
    expect(computeScore({ config: cfg(1), won: false, revealed: 10, elapsedMs: 0 }).total).toBe(100);
    expect(computeScore({ config: cfg(2), won: false, revealed: 10, elapsedMs: 0 }).total).toBe(150);
    expect(computeScore({ config: cfg(4), won: false, revealed: 10, elapsedMs: 0 }).total).toBe(300);
  });

  it('vitória instantânea dobra; no tempo de referência ou depois, bônus 1', () => {
    const ref = timeLimitMs(cfg(1));
    expect(computeScore({ config: cfg(1), won: true, revealed: 71, elapsedMs: 0 }).total).toBe(1420);
    expect(computeScore({ config: cfg(1), won: true, revealed: 71, elapsedMs: ref }).total).toBe(710);
    expect(computeScore({ config: cfg(1), won: true, revealed: 71, elapsedMs: ref * 3 }).total).toBe(710);
  });

  it('mais rápido sempre pontua mais', () => {
    const a = computeScore({ config: cfg(3), won: true, revealed: 64, elapsedMs: 10_000 }).total;
    const b = computeScore({ config: cfg(3), won: true, revealed: 64, elapsedMs: 20_000 }).total;
    expect(a).toBeGreaterThan(b);
  });

  it('Contra o Tempo: bônus = 1 + tempo restante / limite', () => {
    const limit = timeLimitMs(cfg(1, 'TA'));
    const s = computeScore({ config: cfg(1, 'TA'), won: true, revealed: 71, elapsedMs: limit / 2 });
    expect(s.speedBonus).toBe(1.5);
  });

  it('moedas só na vitória, 1 a cada 100 pontos, mínimo 1', () => {
    expect(coinsFor({ base: 0, speedBonus: 1, total: 1420 }, true)).toBe(14);
    expect(coinsFor({ base: 0, speedBonus: 1, total: 20 }, true)).toBe(1);
    expect(coinsFor({ base: 0, speedBonus: 1, total: 5000 }, false)).toBe(0);
  });
});

describe('Tipo de partida e código', () => {
  it('partida livre não tem código; seed e diário têm', () => {
    expect(Game.create(cfg(1)).seedCode).toBeNull();
    const code = parseSeedCode('S9x9-D1-CL-abc')!;
    expect(Game.seeded(code).seedCode).toBe('S9x9-D1-CL-abc');
    const daily = Game.seeded(code, { kind: 'daily', dailyDate: '2026-12-14' });
    expect(daily.meta.kind).toBe('daily');
  });

  it('salvamento preserva tipo e quantidade de ações', () => {
    const g = Game.seeded(parseSeedCode('S9x9-D1-CL-abc')!, { kind: 'daily', dailyDate: '2026-12-14' });
    g.reveal(g.startCell!, 0);
    const r = Game.deserialize(JSON.parse(JSON.stringify(g.serialize(0))));
    expect(r.meta).toEqual({ kind: 'daily', dailyDate: '2026-12-14' });
    expect(r.actions).toBe(1);
    expect(r.seedCode).toBe('S9x9-D1-CL-abc');
  });

  it('save antigo (Sprint 1, sem meta) vira partida livre', () => {
    const g = Game.create(cfg(1), 'x');
    g.reveal(40, 0);
    const old = g.serialize(0);
    delete old.meta;
    delete old.actions;
    expect(Game.deserialize(old).meta.kind).toBe('free');
  });
});

describe('Resumo em emojis', () => {
  it('9x9 vira 9 linhas de 9; explosão aparece', () => {
    const g = Game.fromMines(cfg(1), [0]);
    g.reveal(80, 0);
    expect(g.status).toBe('won');
    const lost = Game.fromMines(cfg(1), [0, 80]);
    lost.reveal(1, 0); // número, não abre em cadeia
    lost.reveal(0, 0);
    expect(lost.status).toBe('lost');
    const lines = emojiGrid(lost);
    expect(lines).toHaveLength(9);
    expect([...lines[0]][0]).toBe('💥');
  });

  it('mapas grandes são reduzidos para 10x10', () => {
    const g = Game.create({ width: 100, height: 50, difficulty: 1, mode: 'CL' }, 's');
    g.reveal(2550, 0);
    const lines = emojiGrid(g);
    expect(lines).toHaveLength(10);
    for (const l of lines) expect([...l]).toHaveLength(10);
  });
});

describe('RF10 — recordes locais', () => {
  const r = (score: number, timeMs: number, extra: Partial<GameResult> = {}): GameResult => ({
    at: score,
    kind: 'free',
    key: '9x9-D1-CL',
    config: cfg(1),
    won: true,
    timeMs,
    score,
    revealed: 71,
    actions: 30,
    coins: 1,
    ranked: true,
    seedCode: null,
    dailyDate: null,
    ...extra,
  });

  it('chave por formato', () => {
    expect(rankingKey({ width: 16, height: 16, difficulty: 2, mode: 'TA' })).toBe('16x16-D2-TA');
  });

  it('top ignora derrotas e partidas que não contam', () => {
    const list = [r(500, 50), r(900, 30), r(800, 20, { won: false }), r(2000, 5, { ranked: false })];
    expect(topScores(list).map((x) => x.score)).toEqual([900, 500]);
    expect(bestTime(list)!.timeMs).toBe(30);
  });

  it('detecta recorde de pontos, de tempo e posição', () => {
    const prev = [r(500, 50), r(900, 30)];
    expect(recordFlags(prev, r(1000, 40))).toEqual({ bestScore: true, bestTime: false, rank: 1 });
    expect(recordFlags(prev, r(600, 25))).toEqual({ bestScore: false, bestTime: true, rank: 2 });
    expect(recordFlags([], r(100, 99))).toEqual({ bestScore: true, bestTime: true, rank: 1 });
    expect(recordFlags(prev, r(100, 99, { won: false }))).toEqual({ bestScore: false, bestTime: false, rank: null });
  });

  it('top 10 no máximo', () => {
    const list = Array.from({ length: 15 }, (_, i) => r(i * 10, 100));
    expect(topScores(list)).toHaveLength(10);
    expect(recordFlags(list, r(5, 100)).rank).toBeNull();
  });
});

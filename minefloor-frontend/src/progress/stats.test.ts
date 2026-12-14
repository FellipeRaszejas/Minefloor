import { describe, expect, it } from 'vitest';
import { computeStats, utcDay } from './stats';
import type { GameResult } from './ranking';

const r = (over: Partial<GameResult>): GameResult => ({
  at: Date.UTC(2026, 11, 14, 12),
  kind: 'free',
  key: '9x9-D1-CL',
  config: { width: 9, height: 9, difficulty: 1, mode: 'CL' },
  won: true,
  timeMs: 20_000,
  score: 100,
  revealed: 10,
  actions: 40,
  coins: 1,
  ranked: true,
  seedCode: null,
  dailyDate: null,
  ...over,
});

describe('estatísticas', () => {
  it('sem partidas: tudo zero', () => {
    const s = computeStats([]);
    expect(s.games).toBe(0);
    expect(s.winRate).toBe(0);
    expect(s.cps).toBe(0);
  });

  it('conta partidas, vitórias e taxa', () => {
    const s = computeStats([r({ won: true }), r({ won: false }), r({ won: true }), r({ won: false })]);
    expect(s.games).toBe(4);
    expect(s.wins).toBe(2);
    expect(s.winRate).toBe(0.5);
  });

  it('separa vitórias por dificuldade', () => {
    const s = computeStats([
      r({ config: { width: 9, height: 9, difficulty: 3, mode: 'CL' }, won: true }),
      r({ config: { width: 9, height: 9, difficulty: 3, mode: 'CL' }, won: false }),
    ]);
    expect(s.byDifficulty[3]).toEqual({ games: 2, wins: 1 });
    expect(s.byDifficulty[1]).toEqual({ games: 0, wins: 0 });
  });

  it('CPS = ações por segundo jogado', () => {
    const s = computeStats([r({ actions: 30, timeMs: 10_000 }), r({ actions: 30, timeMs: 10_000 })]);
    expect(s.cps).toBe(3);
  });

  it('tempo médio das vitórias por dia, em ordem de data', () => {
    const d1 = Date.UTC(2026, 11, 10, 9);
    const d2 = Date.UTC(2026, 11, 12, 9);
    const s = computeStats([
      r({ at: d2, timeMs: 30_000 }),
      r({ at: d1, timeMs: 10_000 }),
      r({ at: d1, timeMs: 20_000 }),
      r({ at: d1, won: false, timeMs: 99_000 }),
    ]);
    expect(s.winTimeByDay).toEqual([
      { date: '2026-12-10', avgMs: 15_000, wins: 2 },
      { date: '2026-12-12', avgMs: 30_000, wins: 1 },
    ]);
  });

  it('partidas por dia (UTC) para o mapa de calor', () => {
    const s = computeStats([r({ at: Date.UTC(2026, 11, 14, 1) }), r({ at: Date.UTC(2026, 11, 14, 23) })]);
    expect(s.playsByDay).toEqual({ '2026-12-14': 2 });
    expect(utcDay(Date.UTC(2026, 11, 14, 1))).toBe('2026-12-14');
  });
});

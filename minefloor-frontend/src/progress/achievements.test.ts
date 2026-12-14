import { describe, expect, it } from 'vitest';
import { dailyWinStreak, newlyUnlocked } from './achievements';
import type { GameResult } from './ranking';

const base = (over: Partial<GameResult> = {}): GameResult => ({
  at: Date.UTC(2026, 11, 14),
  kind: 'free',
  key: '9x9-D1-CL',
  config: { width: 9, height: 9, difficulty: 1, mode: 'CL' },
  won: true,
  timeMs: 30_000,
  score: 500,
  revealed: 71,
  actions: 30,
  coins: 5,
  ranked: true,
  seedCode: null,
  dailyDate: null,
  flags: 3,
  chords: 0,
  exploded: false,
  ...over,
});

const day = (d: string, won = true): GameResult =>
  base({ kind: 'daily', dailyDate: d, won, at: Date.parse(`${d}T12:00:00Z`) });

describe('conquistas', () => {
  it('vencer sem bandeira desbloqueia "no-flags"', () => {
    const r = base({ flags: 0 });
    expect(newlyUnlocked({ current: r, history: [r] }, [])).toContain('no-flags');
  });

  it('não repete conquista já desbloqueada', () => {
    const r = base({ flags: 0 });
    expect(newlyUnlocked({ current: r, history: [r] }, ['no-flags'])).not.toContain('no-flags');
  });

  it('vitória em menos de 10 s desbloqueia "fast-10"; em 10 s exatos não', () => {
    const fast = base({ timeMs: 9_999 });
    const slow = base({ timeMs: 10_000 });
    expect(newlyUnlocked({ current: fast, history: [fast] }, [])).toContain('fast-10');
    expect(newlyUnlocked({ current: slow, history: [slow] }, [])).not.toContain('fast-10');
  });

  it('explodir no segundo clique: derrota com exatamente 2 ações', () => {
    const r = base({ won: false, exploded: true, actions: 2 });
    expect(newlyUnlocked({ current: r, history: [r] }, [])).toContain('second-click-boom');
    const late = base({ won: false, exploded: true, actions: 5 });
    expect(newlyUnlocked({ current: late, history: [late] }, [])).not.toContain('second-click-boom');
  });

  it('10 chordings numa partida', () => {
    const r = base({ chords: 10 });
    expect(newlyUnlocked({ current: r, history: [r] }, [])).toContain('chord-10');
  });

  it('vencer no Extremo', () => {
    const r = base({ config: { width: 9, height: 9, difficulty: 4, mode: 'CL' } });
    expect(newlyUnlocked({ current: r, history: [r] }, [])).toContain('hard-win');
  });

  it('50 vitórias no histórico', () => {
    const history = Array.from({ length: 50 }, () => base());
    expect(newlyUnlocked({ current: history[49], history }, [])).toContain('win-50');
    expect(newlyUnlocked({ current: history[48], history: history.slice(0, 49) }, [])).not.toContain('win-50');
  });
});

describe('sequência do Desafio Diário', () => {
  it('conta dias seguidos com vitória até o mais recente', () => {
    const h = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'].map((d) => day(d));
    expect(dailyWinStreak(h)).toBe(5);
  });

  it('um dia sem vitória quebra a sequência', () => {
    const h = [day('2026-12-10'), day('2026-12-11', false), day('2026-12-12'), day('2026-12-13')];
    expect(dailyWinStreak(h)).toBe(2);
  });

  it('partidas livres não contam', () => {
    expect(dailyWinStreak([base()])).toBe(0);
  });

  it('7 dias seguidos desbloqueiam "daily-7"', () => {
    const h = Array.from({ length: 7 }, (_, i) => day(`2026-12-${String(8 + i).padStart(2, '0')}`));
    expect(newlyUnlocked({ current: h[6], history: h }, [])).toContain('daily-7');
  });
});

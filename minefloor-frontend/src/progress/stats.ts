/**
 * Estatísticas do painel (Sprint 6, kb/08). Funções puras sobre o histórico local.
 * "Cliques" aqui são as ações que mudaram o tabuleiro (abrir, bandeira, chording),
 * porque o jogo não registra cada clique bruto. Por isso o CPS é uma aproximação.
 */
import type { Difficulty } from '../engine';
import type { GameResult } from './ranking';

export interface DifficultyStat {
  games: number;
  wins: number;
}

export interface DayPoint {
  date: string;
  avgMs: number;
  wins: number;
}

export interface Stats {
  games: number;
  wins: number;
  winRate: number;
  actions: number;
  cps: number;
  byDifficulty: Record<Difficulty, DifficultyStat>;
  /** Tempo médio das vitórias por dia (só dias com vitória), em ordem de data. */
  winTimeByDay: DayPoint[];
  /** Quantas partidas por dia (UTC), para o mapa de calor. */
  playsByDay: Record<string, number>;
}

export const utcDay = (at: number): string => new Date(at).toISOString().slice(0, 10);

export function computeStats(results: GameResult[]): Stats {
  const byDifficulty: Record<Difficulty, DifficultyStat> = {
    1: { games: 0, wins: 0 },
    2: { games: 0, wins: 0 },
    3: { games: 0, wins: 0 },
    4: { games: 0, wins: 0 },
  };
  const playsByDay: Record<string, number> = {};
  const winsByDay = new Map<string, { sum: number; n: number }>();
  let wins = 0;
  let actions = 0;
  let seconds = 0;

  for (const r of results) {
    const d = r.config.difficulty;
    byDifficulty[d].games++;
    if (r.won) byDifficulty[d].wins++;
    if (r.won) wins++;
    actions += r.actions;
    seconds += r.timeMs / 1000;
    const day = utcDay(r.at);
    playsByDay[day] = (playsByDay[day] ?? 0) + 1;
    if (r.won) {
      const acc = winsByDay.get(day) ?? { sum: 0, n: 0 };
      acc.sum += r.timeMs;
      acc.n++;
      winsByDay.set(day, acc);
    }
  }

  const winTimeByDay: DayPoint[] = [...winsByDay.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, acc]) => ({ date, avgMs: Math.round(acc.sum / acc.n), wins: acc.n }));

  return {
    games: results.length,
    wins,
    winRate: results.length ? wins / results.length : 0,
    actions,
    cps: seconds > 0 ? Math.round((actions / seconds) * 100) / 100 : 0,
    byDifficulty,
    winTimeByDay,
    playsByDay,
  };
}

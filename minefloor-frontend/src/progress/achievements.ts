/**
 * Conquistas (Sprint 6, kb/08). Cada conquista é uma regra sobre a partida que acabou
 * e o histórico. Funções puras: testadas em achievements.test.ts.
 */
import type { GameResult } from './ranking';

export interface RoundContext {
  /** A partida que acabou de terminar (já incluída em `history`). */
  current: GameResult;
  history: GameResult[];
}

export interface AchievementDef {
  id: string;
  check: (c: RoundContext) => boolean;
}

/** Dias seguidos (UTC) com vitória no Desafio Diário, terminando no dia mais recente. */
export function dailyWinStreak(history: GameResult[]): number {
  const days = [
    ...new Set(history.filter((r) => r.kind === 'daily' && r.won && r.dailyDate).map((r) => r.dailyDate as string)),
  ]
    .map((d) => Date.parse(`${d}T00:00:00Z`))
    .sort((a, b) => b - a);
  const DAY = 86_400_000;
  let streak = 0;
  for (let i = 0; i < days.length; i++) {
    if (i === 0 || days[i - 1] - days[i] === DAY) streak++;
    else break;
  }
  return streak;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'no-flags', check: ({ current }) => current.won && (current.flags ?? 0) === 0 },
  { id: 'fast-10', check: ({ current }) => current.won && current.timeMs < 10_000 },
  { id: 'second-click-boom', check: ({ current }) => !!current.exploded && current.actions === 2 },
  { id: 'chord-10', check: ({ current }) => (current.chords ?? 0) >= 10 },
  { id: 'hard-win', check: ({ current }) => current.won && current.config.difficulty === 4 },
  { id: 'daily-7', check: ({ history }) => dailyWinStreak(history) >= 7 },
  { id: 'win-50', check: ({ history }) => history.filter((r) => r.won).length >= 50 },
];

/** Conquistas que a partida desbloqueou agora (e ainda não estavam desbloqueadas). */
export function newlyUnlocked(ctx: RoundContext, already: readonly string[]): string[] {
  return ACHIEVEMENTS.filter((a) => !already.includes(a.id) && a.check(ctx)).map((a) => a.id);
}

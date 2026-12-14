/**
 * RF10 — histórico e recordes locais, por tamanho × dificuldade × modo.
 * Funções puras (testáveis); o armazenamento fica em storage/db.ts.
 */
import type { GameConfig, GameKind } from '../engine';

export interface GameResult {
  id?: number;
  /** Data/hora de término (ms desde 1970). */
  at: number;
  kind: GameKind;
  /** Chave do formato, ex.: "16x16-D2-CL". */
  key: string;
  config: GameConfig;
  won: boolean;
  timeMs: number;
  score: number;
  revealed: number;
  actions: number;
  coins: number;
  /** Conta para recordes? Só partidas livres e a 1ª tentativa do diário (D17). */
  ranked: boolean;
  seedCode: string | null;
  dailyDate: string | null;
  /** Campos da Sprint 6 (opcionais: resultados antigos não têm). */
  flags?: number;
  chords?: number;
  exploded?: boolean;
}

export const TOP_N = 10;

export function rankingKey(c: GameConfig): string {
  return `${c.width}x${c.height}-D${c.difficulty}-${c.mode}`;
}

/** Vitórias que contam para recordes, da maior pontuação para a menor (empate: menor tempo). */
export function topScores(results: GameResult[], n = TOP_N): GameResult[] {
  return results
    .filter((r) => r.won && r.ranked)
    .sort((a, b) => b.score - a.score || a.timeMs - b.timeMs || a.at - b.at)
    .slice(0, n);
}

export function bestTime(results: GameResult[]): GameResult | null {
  let best: GameResult | null = null;
  for (const r of results) {
    if (r.won && r.ranked && (best === null || r.timeMs < best.timeMs)) best = r;
  }
  return best;
}

export interface RecordFlags {
  bestScore: boolean;
  bestTime: boolean;
  /** Posição no top 10 (1 = primeiro), ou null se não entrou. */
  rank: number | null;
}

/** Compara um resultado novo com o histórico anterior do mesmo formato. */
export function recordFlags(previous: GameResult[], result: GameResult): RecordFlags {
  if (!result.won || !result.ranked) return { bestScore: false, bestTime: false, rank: null };
  const prevTop = topScores(previous, 1)[0];
  const prevBestTime = bestTime(previous);
  const top = topScores([...previous, result]);
  const idx = top.indexOf(result);
  return {
    bestScore: !prevTop || result.score > prevTop.score,
    bestTime: !prevBestTime || result.timeMs < prevBestTime.timeMs,
    rank: idx === -1 ? null : idx + 1,
  };
}

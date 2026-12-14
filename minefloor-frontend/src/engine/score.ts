/**
 * RF09 — Pontuação dinâmica (kb/04-requisitos-funcionais.md).
 *
 *   base  = células reveladas × 10 × multiplicador da dificuldade
 *   bônus = 1 + max(0, (tempoReferência − tempoGasto) / tempoReferência)   (só na vitória)
 *   total = round(base × bônus)
 *
 * tempoReferência = o limite que o Contra o Tempo daria para o mesmo mapa. Assim a mesma fórmula
 * vale para os dois modos: no Clássico premia a velocidade, no Contra o Tempo o tempo que sobrou.
 */
import type { Difficulty, GameConfig } from './config';
import { timeLimitMs } from './game';

export const DIFFICULTY_MULTIPLIER: Record<Difficulty, number> = { 1: 1, 2: 1.5, 3: 2, 4: 3 };
export const POINTS_PER_CELL = 10;

export interface ScoreInput {
  config: GameConfig;
  won: boolean;
  revealed: number;
  elapsedMs: number;
}

export interface Score {
  base: number;
  /** Multiplicador de velocidade (1 na derrota). */
  speedBonus: number;
  total: number;
}

export function computeScore({ config, won, revealed, elapsedMs }: ScoreInput): Score {
  const base = revealed * POINTS_PER_CELL * DIFFICULTY_MULTIPLIER[config.difficulty];
  const ref = timeLimitMs(config);
  const speedBonus = won ? 1 + Math.max(0, (ref - elapsedMs) / ref) : 1;
  return { base: Math.round(base), speedBonus: Math.round(speedBonus * 100) / 100, total: Math.round(base * speedBonus) };
}

/** P4 — moedas por vitória: 1 a cada 100 pontos (mínimo 1). Derrota não rende moedas. */
export function coinsFor(score: Score, won: boolean): number {
  return won ? Math.max(1, Math.round(score.total / 100)) : 0;
}

/** Bônus da primeira vitória do Desafio Diário no dia. */
export const DAILY_WIN_BONUS_COINS = 25;

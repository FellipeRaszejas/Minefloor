/**
 * Tempos das animações do tabuleiro (tudo em CSS, com atraso por célula — D5).
 */
import type { LossReport } from '../engine';

/** Onda do flood fill: atraso por passo de distância, com teto para áreas enormes. */
export const WAVE_STEP_MS = 22;
export const WAVE_MAX_MS = 650;

export function waveDelay(dist: number): number {
  return Math.min(dist * WAVE_STEP_MS, WAVE_MAX_MS);
}

/**
 * Revelação lenta dos erros na derrota (estilo Google):
 * 1) a bomba que explodiu aparece na hora;
 * 2) as bombas não marcadas surgem uma a uma, da mais próxima para a mais longe;
 * 3) por último, as bandeiras erradas recebem um X.
 */
export interface LossTimeline {
  mineDelay: (index: number) => number;
  wrongFlagDelay: number;
  /** Quando a sequência termina (hora de mostrar o resultado). */
  totalMs: number;
}

const FIRST_MINE_MS = 450;
const TARGET_TOTAL_MS = 3200;

export function lossTimeline(loss: LossReport): LossTimeline {
  const n = loss.missedMines.length;
  // Poucas bombas: ritmo lento e legível. Muitas: acelera, mas nunca abaixo de 25 ms.
  const step = n <= 1 ? 0 : Math.max(25, Math.min(160, TARGET_TOTAL_MS / n));
  const lastMine = FIRST_MINE_MS + Math.max(0, n - 1) * step;
  const wrongFlagDelay = (n > 0 ? lastMine : FIRST_MINE_MS) + 350;
  const totalMs = wrongFlagDelay + (loss.wrongFlags.length > 0 ? 500 : 150);
  return {
    mineDelay: (i) => FIRST_MINE_MS + i * step,
    wrongFlagDelay,
    totalMs,
  };
}

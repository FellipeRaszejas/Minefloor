/**
 * Resumo em emojis estilo Wordle (item 84).
 * O tabuleiro é reduzido para no máximo 10x10 blocos, para caber numa mensagem.
 */
import { STATE_FLAGGED, STATE_OPEN } from './board';
import type { Game } from './game';

export const SHARE_MAX_COLS = 10;
export const SHARE_MAX_ROWS = 10;

/**
 * 💥 bloco com a bomba que explodiu · 🚩 bloco com bandeira certa e nada pendente
 * 🟩 bloco todo resolvido · 🟦 bloco parcialmente aberto · ⬜ bloco intocado
 */
export function emojiGrid(game: Game): string[] {
  const { width, height } = game.config;
  const cols = Math.min(width, SHARE_MAX_COLS);
  const rows = Math.min(height, SHARE_MAX_ROWS);
  const { state, mines } = game.board;
  const lines: string[] = [];
  for (let by = 0; by < rows; by++) {
    let line = '';
    const y0 = Math.floor((by * height) / rows);
    const y1 = Math.floor(((by + 1) * height) / rows);
    for (let bx = 0; bx < cols; bx++) {
      const x0 = Math.floor((bx * width) / cols);
      const x1 = Math.floor(((bx + 1) * width) / cols);
      let total = 0;
      let opened = 0;
      let goodFlags = 0;
      let exploded = false;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = y * width + x;
          total++;
          if (i === game.exploded) exploded = true;
          if (state[i] === STATE_OPEN) opened++;
          else if (state[i] === STATE_FLAGGED && mines[i] > 0) goodFlags++;
        }
      }
      if (exploded) line += '💥';
      else if (opened + goodFlags === total) line += goodFlags > 0 && opened === 0 ? '🚩' : '🟩';
      else if (opened + goodFlags > 0) line += '🟦';
      else line += '⬜';
    }
    lines.push(line);
  }
  return lines;
}

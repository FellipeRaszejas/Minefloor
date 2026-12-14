/**
 * Item 85 — exportar o tabuleiro final como PNG estilizado, com estatísticas.
 * Desenhado em canvas com as mesmas variáveis de cor do tema.
 */
import { STATE_FLAGGED, STATE_OPEN, type Game } from '../engine';

export interface PngLabels {
  title: string;
  lines: string[];
}

function cssVar(name: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

export async function renderBoardPng(game: Game, labels: PngLabels): Promise<Blob> {
  const { width, height } = game.config;
  const cell = Math.max(8, Math.min(28, Math.floor(720 / Math.max(width, height))));
  const gap = cell >= 14 ? 2 : 1;
  const pad = 24;
  const headerH = 40 + labels.lines.length * 22;
  const boardW = width * (cell + gap) - gap;
  const boardH = height * (cell + gap) - gap;
  const canvasW = Math.max(boardW + pad * 2, 360);
  const canvasH = headerH + boardH + pad * 2;

  const ratio = 2; // nitidez em telas de alta densidade
  const canvas = document.createElement('canvas');
  canvas.width = canvasW * ratio;
  canvas.height = canvasH * ratio;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(ratio, ratio);

  const c = {
    bg: cssVar('--mf-bg', '#e2e8f0'),
    surface: cssVar('--mf-surface', '#f8fafc'),
    text: cssVar('--mf-text', '#0f172a'),
    muted: cssVar('--mf-muted', '#64748b'),
    closed: cssVar('--mf-cell-closed', '#b8c4d4'),
    edge: cssVar('--mf-cell-closed-edge', '#8a9ab0'),
    open: cssVar('--mf-cell-open', '#eef2f7'),
    n: Array.from({ length: 9 }, (_, i) => cssVar(`--mf-n${i}`, '#111827')),
  };

  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, canvasW, canvasH);

  ctx.fillStyle = c.text;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(labels.title, pad, pad);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = c.muted;
  labels.lines.forEach((l, i) => ctx.fillText(l, pad, pad + 34 + i * 22));

  const ox = (canvasW - boardW) / 2;
  const oy = headerH + pad;
  ctx.fillStyle = c.edge;
  ctx.fillRect(ox - 4, oy - 4, boardW + 8, boardH + 8);

  const loss = game.lossReport();
  const wrong = new Set(loss?.wrongFlags ?? []);
  const { state, mines, adjacent } = game.board;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round(cell * 0.62)}px system-ui, sans-serif`;
  const emojiFont = `${Math.round(cell * 0.6)}px system-ui, "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;

  for (let i = 0; i < state.length; i++) {
    const x = ox + (i % width) * (cell + gap);
    const y = oy + Math.floor(i / width) * (cell + gap);
    const cx = x + cell / 2;
    const cy = y + cell / 2 + 1;
    let glyph = '';
    let glyphColor = c.text;
    if (i === game.exploded) {
      ctx.fillStyle = '#ef4444';
      glyph = '💥';
    } else if (state[i] === STATE_OPEN) {
      ctx.fillStyle = c.open;
      if (adjacent[i] > 0) {
        glyph = String(adjacent[i]);
        glyphColor = c.n[Math.min(adjacent[i], 8)];
      }
    } else if (state[i] === STATE_FLAGGED) {
      ctx.fillStyle = wrong.has(i) ? '#fecaca' : c.closed;
      glyph = wrong.has(i) ? '❌' : '🚩';
    } else if (game.status === 'lost' && mines[i] > 0) {
      ctx.fillStyle = '#fecaca';
      glyph = '💣';
    } else {
      ctx.fillStyle = c.closed;
    }
    ctx.fillRect(x, y, cell, cell);
    if (glyph && cell >= 10) {
      const isNumber = /^\d+$/.test(glyph);
      ctx.font = isNumber ? `800 ${Math.round(cell * 0.62)}px system-ui, sans-serif` : emojiFont;
      ctx.fillStyle = glyphColor;
      ctx.fillText(glyph, cx, cy);
    }
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = c.muted;
  ctx.fillText('minefloor', canvasW - 10, canvasH - 6);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Falha ao gerar PNG'))), 'image/png'),
  );
}

/** Compartilha (celular) ou baixa (desktop) o arquivo. */
export async function saveOrShare(blob: Blob, filename: string): Promise<void> {
  const file = new File([blob], filename, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    try {
      await nav.share({ files: [file] });
      return;
    } catch {
      // cancelado: cai no download
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

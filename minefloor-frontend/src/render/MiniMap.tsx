import { useEffect, useRef } from 'react';
import { STATE_FLAGGED, STATE_OPEN, type Game } from '../engine';

export interface ViewBox {
  /** Tamanho total do tabuleiro em pixels. */
  boardW: number;
  boardH: number;
  /** Onde a área visível está dentro do tabuleiro. */
  left: number;
  top: number;
  viewW: number;
  viewH: number;
}

interface Props {
  game: Game;
  version: number;
  view: ViewBox;
  /** Clique no minimapa: leva a área visível até aquele ponto (fração 0–1 de cada eixo). */
  onJump: (fx: number, fy: number) => void;
}

const W = 140;

/** Visão geral de mapas grandes: uma "pixel" por célula, com a área visível destacada. */
export function MiniMap({ game, version, view, onJump }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height } = game.config;
  const H = Math.max(40, Math.min(140, Math.round((W * height) / width)));

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const sx = W / width;
    const sy = H / height;
    ctx.clearRect(0, 0, W, H);
    const { state, mines } = game.board;
    for (let i = 0; i < state.length; i++) {
      const x = (i % width) * sx;
      const y = Math.floor(i / width) * sy;
      if (state[i] === STATE_OPEN) ctx.fillStyle = '#e2e8f0';
      else if (state[i] === STATE_FLAGGED) ctx.fillStyle = '#ef4444';
      else if (game.status === 'lost' && mines[i] > 0) ctx.fillStyle = '#0f172a';
      else ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x, y, Math.max(1, sx), Math.max(1, sy));
    }
  }, [game, version, width, height, H]);

  const frac = (v: number, total: number) => Math.min(1, Math.max(0, total > 0 ? v : 0));
  const rect = {
    left: frac(view.left / view.boardW, 1) * W,
    top: frac(view.top / view.boardH, 1) * H,
    width: Math.min(W, (view.viewW / view.boardW) * W),
    height: Math.min(H, (view.viewH / view.boardH) * H),
  };

  return (
    <div className="absolute bottom-2 right-2 z-10 rounded-lg bg-surface/90 p-1 shadow-md" data-testid="minimap">
      <div className="relative" style={{ width: W, height: H }}>
        <canvas
          ref={ref}
          width={W}
          height={H}
          className="block cursor-pointer rounded"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            onJump((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
          }}
        />
        <div
          className="pointer-events-none absolute border-2 border-accent"
          style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
        />
      </div>
    </div>
  );
}

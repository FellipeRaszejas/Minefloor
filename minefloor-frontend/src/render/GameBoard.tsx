import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { STATE_FLAGGED, STATE_OPEN, type CellId } from '../engine';
import { useIsTouch } from '../hooks/useIsTouch';
import { useGameStore } from '../store/gameStore';
import { lossTimeline, waveDelay } from './timeline';

type Kind = 'closed' | 'start' | 'open' | 'flag' | 'mine' | 'exploded' | 'wrong';

const LONG_PRESS_MS = 420;
const MOVE_TOLERANCE_PX = 10;
const MAX_CELL_PX = 40;
/** Precisam bater com .mf-board no index.css. */
const GAP = 2;
const BOARD_PADDING = 6;

interface Press {
  id: CellId;
  pointerType: string;
  x: number;
  y: number;
  timer: number | null;
  consumed: boolean;
}

function cellFromEvent(e: PointerEvent<HTMLElement>): CellId | null {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-id]');
  return el ? Number(el.dataset.id) : null;
}

/** Tabuleiro jogável: células em DOM, animações em CSS, eventos delegados no contêiner. */
/**
 * memo: o cronômetro redesenha a tela do jogo a cada 0,2 s; sem isto o tabuleiro inteiro
 * (até 10 mil células) seria recalculado a cada tique, mesmo sem nada ter mudado.
 */
export const GameBoard = memo(function GameBoard() {
  const { game, version, lastOpened, loss, dig, flag, invertButtons, inputMode } = useGameStore();
  const isTouch = useIsTouch();
  const wrapRef = useRef<HTMLDivElement>(null);
  const press = useRef<Press | null>(null);
  const [wrapWidth, setWrapWidth] = useState(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWrapWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const width = game?.config.width ?? 1;
  const minCell = isTouch ? 32 : 22;
  const cellSize = Math.max(minCell, Math.min(MAX_CELL_PX, Math.floor((wrapWidth - BOARD_PADDING * 2 - (width - 1) * GAP) / width) || minCell));

  // Visão de cada célula, recalculada só quando o jogo muda.
  const cells = useMemo(() => {
    if (!game) return [];
    const { state, adjacent } = game.board;
    const out: { kind: Kind; n: number; delay?: number }[] = new Array(game.topology.cellCount);
    for (let i = 0; i < out.length; i++) {
      if (state[i] === STATE_OPEN) {
        const d = lastOpened.get(i);
        out[i] = { kind: 'open', n: adjacent[i], delay: d === undefined ? undefined : waveDelay(d) };
      } else if (state[i] === STATE_FLAGGED) out[i] = { kind: 'flag', n: 0 };
      else if (game.status === 'ready' && game.startCell === i) out[i] = { kind: 'start', n: 0 };
      else out[i] = { kind: 'closed', n: 0 };
    }
    if (loss) {
      const tl = lossTimeline(loss);
      if (loss.exploded !== null) out[loss.exploded] = { kind: 'exploded', n: 0 };
      loss.missedMines.forEach((c, idx) => (out[c] = { kind: 'mine', n: 0, delay: tl.mineDelay(idx) }));
      for (const c of loss.wrongFlags) out[c] = { kind: 'wrong', n: 0, delay: tl.wrongFlagDelay };
    }
    return out;
    // version muda a cada ação no motor (que é mutável)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, version, lastOpened, loss]);

  if (!game) return null;

  const cancelPress = () => {
    if (press.current?.timer) clearTimeout(press.current.timer);
    press.current = null;
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const id = cellFromEvent(e);
    if (id === null) return;
    cancelPress();
    const p: Press = { id, pointerType: e.pointerType, x: e.clientX, y: e.clientY, timer: null, consumed: false };
    if (e.pointerType !== 'mouse') {
      // Toque longo faz o contrário do modo da barra (Cavar → bandeira, Bandeira → cavar).
      p.timer = window.setTimeout(() => {
        p.consumed = true;
        if (inputMode === 'dig') flag(id);
        else dig(id);
      }, LONG_PRESS_MS);
    }
    press.current = p;
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (p && p.pointerType !== 'mouse' && Math.hypot(e.clientX - p.x, e.clientY - p.y) > MOVE_TOLERANCE_PX) {
      cancelPress(); // o dedo está rolando o tabuleiro
    }
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p) return;
    if (p.timer) clearTimeout(p.timer);
    press.current = null;
    if (p.consumed) return;

    if (p.pointerType === 'mouse') {
      const id = cellFromEvent(e) ?? p.id; // solta onde o mouse está, como no clássico
      if (e.button === 1) return dig(id); // meio: chording
      if (e.button !== 0 && e.button !== 2) return;
      const primary = e.button === 0;
      const opens = invertButtons ? !primary : primary;
      return opens ? dig(id) : flag(id);
    }
    return inputMode === 'dig' ? dig(p.id) : flag(p.id);
  };

  const shake = loss?.exploded != null;

  return (
    <div ref={wrapRef} className="w-full overflow-auto overscroll-contain">
      <div
        role="grid"
        aria-label="Minefloor"
        data-testid="board"
        data-status={game.status}
        className={`mf-board mx-auto ${shake ? 'mf-shake' : ''}`}
        style={{
          gridTemplateColumns: `repeat(${width}, ${cellSize}px)`,
          fontSize: Math.round(cellSize * 0.58),
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={cancelPress}
        onPointerLeave={(e) => e.pointerType === 'mouse' && cancelPress()}
        onContextMenu={(e) => e.preventDefault()}
      >
        {cells.map((c, id) => (
          <Cell key={id} id={id} kind={c.kind} n={c.n} delay={c.delay} size={cellSize} />
        ))}
      </div>
    </div>
  );
});

interface CellProps {
  id: CellId;
  kind: Kind;
  n: number;
  delay?: number;
  size: number;
}

const ICON: Partial<Record<Kind, string>> = {
  flag: '🚩',
  wrong: '🚩',
  mine: '💣',
  exploded: '💥',
};

const Cell = memo(function Cell({ id, kind, n, delay, size }: CellProps) {
  const style: CSSProperties & { '--d'?: string } = { width: size, height: size };
  if (delay !== undefined) style['--d'] = `${delay}ms`;
  const content = kind === 'open' ? (n > 0 ? n : '') : ICON[kind];
  return (
    <div role="gridcell" data-id={id} data-kind={kind} data-n={kind === 'open' ? n : undefined} className="mf-cell" style={style}>
      {content !== undefined && content !== '' && <span className="mf-glyph">{content}</span>}
    </div>
  );
});

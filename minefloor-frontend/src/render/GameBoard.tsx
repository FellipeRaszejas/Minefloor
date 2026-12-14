import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { STATE_FLAGGED, STATE_OPEN, type CellId } from '../engine';
import { useIsTouch } from '../hooks/useIsTouch';
import { useGameStore } from '../store/gameStore';
import { usePrefs } from '../store/prefsStore';
import type { NumberStyle } from '../storage/prefs';
import { MiniMap, type ViewBox } from './MiniMap';
import { NumberGlyph } from './NumberGlyph';
import { effectiveIcons } from './skins';
import { lossTimeline, waveDelay } from './timeline';
import { clampCell, clampZoom, OVERSCAN_ROWS, VIRTUAL_THRESHOLD, visibleRange } from './viewport';

type Kind = 'closed' | 'start' | 'open' | 'flag' | 'mine' | 'exploded' | 'wrong';

const LONG_PRESS_MS = 420;
const MOVE_TOLERANCE_PX = 10;
const MAX_CELL_PX = 40;
/** Precisam bater com .mf-board / .mf-row no index.css. */
const GAP = 2;
const BOARD_PADDING = 6;
/** A partir deste tamanho, mostra a barra de zoom. */
const ZOOM_BAR_CELLS = 400;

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

/**
 * Tabuleiro jogável: células em DOM, animações em CSS, eventos delegados no contêiner.
 * Mapas grandes (Sprint 5): só as linhas visíveis são montadas (virtualização), há zoom
 * (Ctrl + roda, botões, ou pinça no celular) e um minimapa.
 */
export const GameBoard = memo(function GameBoard() {
  const { game, version, lastOpened, loss, dig, flag, inputMode } = useGameStore();
  const prefs = usePrefs((s) => s.prefs);
  const isTouch = useIsTouch();
  const wrapRef = useRef<HTMLDivElement>(null);
  const press = useRef<Press | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const hlRef = useRef<CellId[]>([]);
  const [wrap, setWrap] = useState({ w: 0, h: 600 });
  const [scroll, setScroll] = useState({ top: 0, left: 0 });
  const [zoom, setZoom] = useState(1);

  // Tamanho da área visível.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWrap({ w: entry.contentRect.width, h: entry.contentRect.height }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Rolagem: atualiza a janela virtual. Só rerenderiza se a posição mudou de fato.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onScroll = () =>
      setScroll((prev) =>
        prev.top === el.scrollTop && prev.left === el.scrollLeft
          ? prev
          : { top: el.scrollTop, left: el.scrollLeft },
      );
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  // Ctrl + roda do mouse dá zoom. Precisa de listener nativo para poder cancelar a rolagem.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      setZoom((z) => clampZoom(z * (e.deltaY < 0 ? 1.1 : 0.9)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const width = game?.config.width ?? 1;
  const height = game?.config.height ?? 1;
  const cellCount = game?.topology.cellCount ?? 0;
  const virtual = cellCount > VIRTUAL_THRESHOLD;
  const minCell = isTouch ? 32 : 22;
  const fit = Math.max(
    minCell,
    Math.min(MAX_CELL_PX, Math.floor((wrap.w - BOARD_PADDING * 2 - (width - 1) * GAP) / width) || minCell),
  );
  const cellSize = clampCell(fit * zoom);
  const rowStep = cellSize + GAP;
  const [r0, r1] = virtual
    ? visibleRange(Math.max(0, scroll.top - BOARD_PADDING), wrap.h, rowStep, height, OVERSCAN_ROWS)
    : [0, height];
  const boardW = width * cellSize + (width - 1) * GAP + BOARD_PADDING * 2;
  const boardH = height * cellSize + (height - 1) * GAP + BOARD_PADDING * 2;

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

  const icons = effectiveIcons(prefs.theme, prefs.flagSkin, prefs.bombSkin);

  const cancelPress = () => {
    if (press.current?.timer) clearTimeout(press.current.timer);
    press.current = null;
  };

  /** Destaque de vizinhos (desktop): ao passar sobre um número aberto, contorna as vizinhas. */
  const clearHl = () => {
    const root = wrapRef.current;
    if (root) for (const id of hlRef.current) root.querySelector(`[data-id="${id}"]`)?.classList.remove('mf-hl');
    hlRef.current = [];
  };

  const onPointerOver = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const id = cellFromEvent(e);
    clearHl();
    if (id === null) return;
    const g = useGameStore.getState().game;
    const root = wrapRef.current;
    if (!g || !root || g.board.state[id] !== STATE_OPEN || g.board.adjacent[id] === 0) return;
    hlRef.current = [...g.topology.neighbors(id)];
    for (const nb of hlRef.current) root.querySelector(`[data-id="${nb}"]`)?.classList.add('mf-hl');
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size >= 2) {
      // Dois dedos: é pinça de zoom, não toque. Cancela qualquer toque em andamento.
      cancelPress();
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom };
      return;
    }
    clearHl();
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
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      setZoom(clampZoom(pinch.current.zoom * (dist / pinch.current.dist)));
      return;
    }
    const p = press.current;
    if (p && p.pointerType !== 'mouse' && Math.hypot(e.clientX - p.x, e.clientY - p.y) > MOVE_TOLERANCE_PX) {
      cancelPress(); // o dedo está rolando o tabuleiro
    }
  };

  const endPointer = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const wasPinching = pinch.current !== null || pointers.current.size > 1;
    endPointer(e);
    const p = press.current;
    if (!p || wasPinching) {
      press.current = null;
      return;
    }
    if (p.timer) clearTimeout(p.timer);
    press.current = null;
    if (p.consumed) return;

    if (p.pointerType === 'mouse') {
      const id = cellFromEvent(e) ?? p.id; // solta onde o mouse está, como no clássico
      if (e.button === 1) return dig(id); // meio: chording
      if (e.button !== 0 && e.button !== 2) return;
      // Esquerdo abre (exceto se invertido); a ferramenta Bandeira (F) inverte o resultado.
      const primary = e.button === 0;
      let opens = primary ? !prefs.invertButtons : prefs.invertButtons;
      if (inputMode === 'flag') opens = !opens;
      return opens ? dig(id) : flag(id);
    }
    return inputMode === 'dig' ? dig(p.id) : flag(p.id);
  };

  const shake = loss?.exploded != null;
  const view: ViewBox = {
    boardW,
    boardH,
    left: scroll.left,
    top: scroll.top,
    viewW: wrap.w,
    viewH: wrap.h,
  };
  const jump = (fx: number, fy: number) => {
    wrapRef.current?.scrollTo({
      left: Math.max(0, fx * boardW - wrap.w / 2),
      top: Math.max(0, fy * boardH - wrap.h / 2),
      behavior: 'smooth',
    });
  };

  // Linhas montadas: [r0, r1). Espaçadores ocupam a altura das linhas que não estão montadas.
  const rowElems: ReactNode[] = [];
  for (let r = r0; r < r1; r++) {
    const row: ReactNode[] = [];
    for (let c = 0; c < width; c++) {
      const id = r * width + c;
      const cell = cells[id];
      row.push(
        <Cell
          key={id}
          id={id}
          kind={cell.kind}
          n={cell.n}
          delay={cell.delay}
          size={cellSize}
          numberStyle={prefs.numberStyle}
          flagIcon={icons.flag}
          bombIcon={icons.bomb}
        />,
      );
    }
    rowElems.push(
      <div key={r} className="mf-row" style={{ gridTemplateColumns: `repeat(${width}, ${cellSize}px)` }}>
        {row}
      </div>,
    );
  }

  return (
    <div className="w-full">
      {cellCount >= ZOOM_BAR_CELLS && (
        <div className="mb-2 flex items-center justify-end gap-2 text-sm" data-testid="zoombar">
          <button type="button" className="rounded-md bg-surface px-3 py-1 shadow-sm" onClick={() => setZoom((z) => clampZoom(z * 0.8))} aria-label="−">
            −
          </button>
          <span className="w-14 text-center tabular-nums text-muted">{Math.round(zoom * 100)}%</span>
          <button type="button" className="rounded-md bg-surface px-3 py-1 shadow-sm" onClick={() => setZoom((z) => clampZoom(z * 1.25))} aria-label="+">
            +
          </button>
          <button type="button" className="rounded-md bg-surface px-3 py-1 shadow-sm" onClick={() => setZoom(1)}>
            100%
          </button>
        </div>
      )}
      <div className="relative">
        <div ref={wrapRef} className="w-full overflow-auto overscroll-contain" data-testid="scroller" style={{ maxHeight: '75dvh' }}>
          <div
            role="grid"
            aria-label="Minefloor"
            data-testid="board"
            data-status={game.status}
            data-tool={inputMode}
            data-rows-mounted={r1 - r0}
            className={`mf-board mx-auto ${shake ? 'mf-shake' : ''}`}
            style={{ fontSize: Math.round(cellSize * 0.58) }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerOver={onPointerOver}
            onPointerUp={onPointerUp}
            onPointerCancel={(e) => {
              endPointer(e);
              cancelPress();
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') {
                cancelPress();
                clearHl();
              }
            }}
            onContextMenu={(e) => e.preventDefault()}
          >
            {r0 > 0 && <div style={{ height: r0 * rowStep }} aria-hidden="true" />}
            {rowElems}
            {r1 < height && <div style={{ height: (height - r1) * rowStep }} aria-hidden="true" />}
          </div>
        </div>
        {virtual && <MiniMap game={game} version={version} view={view} onJump={jump} />}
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
  numberStyle: NumberStyle;
  flagIcon: string;
  bombIcon: string;
}

const Cell = memo(function Cell({ id, kind, n, delay, size, numberStyle, flagIcon, bombIcon }: CellProps) {
  const style: CSSProperties & { '--d'?: string } = { width: size, height: size };
  if (delay !== undefined) style['--d'] = `${delay}ms`;

  let content: ReactNode = null;
  if (kind === 'open') {
    if (n > 0) {
      // Cor do número: vem do tema/esquema (até 8 cores; acima de 8 usa a do 8).
      style.color = `var(--mf-n${Math.min(n, 8)})`;
      content = <NumberGlyph n={n} style={numberStyle} />;
    }
  } else if (kind === 'flag' || kind === 'wrong') content = flagIcon;
  else if (kind === 'mine') content = bombIcon;
  else if (kind === 'exploded') content = '💥';

  const pat = kind === 'open' && numberStyle === 'pattern' ? n % 4 : undefined;

  return (
    <div
      role="gridcell"
      data-id={id}
      data-kind={kind}
      data-n={kind === 'open' ? n : undefined}
      data-pat={pat}
      className="mf-cell"
      style={style}
    >
      {content !== null && <span className="mf-glyph">{content}</span>}
    </div>
  );
});

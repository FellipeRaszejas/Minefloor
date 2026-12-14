import { memo } from 'react';
import type { NumberStyle } from '../storage/prefs';
import { dominoFaces, pipLayout } from './domino';

/**
 * Desenha o número de uma célula aberta no estilo escolhido.
 * - digits: o próprio número (texto);
 * - domino: faces de dominó em SVG (pontos);
 * - pattern: texto; o padrão de fundo é feito pelo CSS (data-pat na célula).
 */
export const NumberGlyph = memo(function NumberGlyph({ n, style }: { n: number; style: NumberStyle }) {
  if (style !== 'domino') return <>{n}</>;
  const faces = dominoFaces(n);
  const width = faces.length * 10 + (faces.length - 1) * 2;
  return (
    <svg className="mf-domino" viewBox={`0 0 ${width} 10`} aria-hidden="true">
      {faces.map((pips, f) => (
        <g key={f} transform={`translate(${f * 12} 0)`}>
          <rect width="10" height="10" rx="2" fill="var(--mf-cell-open)" stroke="currentColor" strokeWidth="0.7" />
          {pipLayout(pips).map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.05" fill="currentColor" />
          ))}
        </g>
      ))}
    </svg>
  );
});

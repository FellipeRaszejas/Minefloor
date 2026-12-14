import { memo, useMemo } from 'react';
import { generateSeeded, parseSeedCode } from '../engine';

interface Props {
  seedCode: string;
}

/** Prévia do tabuleiro fechado, com a célula inicial segura destacada. */
export function BoardPreview({ seedCode }: Props) {
  const generated = useMemo(() => {
    const parsed = parseSeedCode(seedCode);
    return parsed ? generateSeeded(parsed) : null;
  }, [seedCode]);

  if (!generated) return null;
  const { topology, startCell } = generated;

  return (
    <div
      role="grid"
      aria-label={seedCode}
      className="grid w-full max-w-[min(100%,420px)] gap-[2px] rounded-lg p-2"
      style={{
        gridTemplateColumns: `repeat(${topology.width}, minmax(0, 1fr))`,
        background: 'var(--mf-cell-closed-edge)',
      }}
    >
      {Array.from({ length: topology.cellCount }, (_, id) => (
        <PreviewCell key={id} start={id === startCell} />
      ))}
    </div>
  );
}

const PreviewCell = memo(function PreviewCell({ start }: { start: boolean }) {
  return <div role="gridcell" className="mf-cell" data-start={start} />;
});

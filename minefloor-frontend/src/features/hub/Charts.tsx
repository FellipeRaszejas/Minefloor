/**
 * Gráficos feitos em SVG e CSS, sem biblioteca (decisão D28: o recharts ficaria
 * maior que o ganho, já que são só três gráficos simples).
 */

export function LineChart({
  data,
  unit,
  empty,
  format,
}: {
  data: { label: string; value: number }[];
  unit: string;
  empty: string;
  format: (v: number) => string;
}) {
  if (data.length === 0) return <p className="text-sm text-muted">{empty}</p>;
  const W = 320;
  const H = 120;
  const max = Math.max(...data.map((d) => d.value), 1);
  const x = (i: number) => (data.length === 1 ? W / 2 : (i / (data.length - 1)) * (W - 16) + 8);
  const y = (v: number) => H - 16 - (v / max) * (H - 28);
  const path = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(d.value)}`).join(' ');
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-32 w-full" role="img" aria-label={unit}>
        <path d={path} fill="none" stroke="var(--mf-accent)" strokeWidth="2" />
        {data.map((d, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(d.value)} r="3" fill="var(--mf-accent)">
              <title>{`${d.label}: ${format(d.value)}`}</title>
            </circle>
          </g>
        ))}
      </svg>
      <div className="flex justify-between text-[10px] text-muted">
        <span>{data[0].label}</span>
        <span>{data[data.length - 1].label}</span>
      </div>
    </div>
  );
}

export function HBars({ items }: { items: { label: string; value: number; sub: string }[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-2 text-sm">
          <span className="w-20 shrink-0">{it.label}</span>
          <span className="h-3 flex-1 overflow-hidden rounded-full bg-bg">
            <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.round(it.value * 100)}%` }} />
          </span>
          <span className="w-24 shrink-0 text-right tabular-nums text-muted">
            {Math.round(it.value * 100)}% · {it.sub}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Mapa de calor: uma quadradinho por dia; mais partidas, mais forte a cor. */
export function Heatmap({ days, counts, legend }: { days: string[]; counts: Record<string, number>; legend: string }) {
  const max = Math.max(1, ...days.map((d) => counts[d] ?? 0));
  return (
    <div>
      <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto">
        {days.map((d) => {
          const n = counts[d] ?? 0;
          return (
            <span
              key={d}
              title={`${d}: ${n}`}
              data-day={d}
              data-count={n}
              className="size-3 rounded-sm"
              style={{ background: n === 0 ? 'var(--mf-bg)' : 'var(--mf-accent)', opacity: n === 0 ? 1 : 0.25 + 0.75 * (n / max) }}
            />
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted">{legend}</p>
    </div>
  );
}

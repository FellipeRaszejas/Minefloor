import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DIFFICULTY_KEYS, type Difficulty } from '../../engine';
import { formatTime } from '../../lib/format';
import { computeStats, utcDay } from '../../progress/stats';
import type { GameResult } from '../../progress/ranking';
import { allResults } from '../../storage/db';
import { useProgress } from '../../store/progressStore';
import { Heatmap, HBars, LineChart } from './Charts';

const HEAT_DAYS = 84;

/** Painel de estatísticas: números gerais, tempo por dia, vitórias por dificuldade e mapa de calor. */
export function Stats() {
  const { t, i18n } = useTranslation();
  const [results, setResults] = useState<GameResult[] | null>(null);
  // Recarrega quando uma partida termina (moedas mudam a cada partida ganha).
  const coins = useProgress((s) => s.coins);

  useEffect(() => {
    let alive = true;
    void allResults().then((r) => alive && setResults(r));
    return () => {
      alive = false;
    };
  }, [coins]);

  const stats = useMemo(() => (results ? computeStats(results) : null), [results]);
  if (!stats) return <p className="text-sm text-muted">{t('stats.loading')}</p>;
  if (stats.games === 0) return <p className="rounded-2xl bg-surface p-4 text-sm shadow-sm">{t('stats.empty')}</p>;

  const fmt = (n: number) => n.toLocaleString(i18n.language);
  const avgWin = stats.winTimeByDay.slice(-14);
  const days = Array.from({ length: HEAT_DAYS }, (_, i) => utcDay(Date.now() - (HEAT_DAYS - 1 - i) * 86_400_000));

  return (
    <div className="flex flex-col gap-4" data-testid="stats">
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        <Card label={t('stats.games')} value={fmt(stats.games)} />
        <Card label={t('stats.wins')} value={fmt(stats.wins)} />
        <Card label={t('stats.winRate')} value={`${Math.round(stats.winRate * 100)}%`} />
        <Card label={t('stats.actions')} value={fmt(stats.actions)} />
        <Card label={t('stats.cps')} value={stats.cps.toFixed(2)} hint={t('stats.cpsHint')} />
      </section>

      <section className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-sm">
        <h2 className="font-semibold">{t('stats.winTime')}</h2>
        <LineChart
          data={avgWin.map((d) => ({ label: d.date.slice(5), value: d.avgMs / 1000 }))}
          unit="s"
          empty={t('stats.noWins')}
          format={(v) => formatTime(v * 1000)}
        />
      </section>

      <section className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-sm">
        <h2 className="font-semibold">{t('stats.byDifficulty')}</h2>
        <HBars
          items={([1, 2, 3, 4] as Difficulty[]).map((d) => {
            const s = stats.byDifficulty[d];
            return {
              label: t(`difficulty.${DIFFICULTY_KEYS[d]}`),
              value: s.games ? s.wins / s.games : 0,
              sub: `${s.wins}/${s.games}`,
            };
          })}
        />
      </section>

      <section className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-sm">
        <h2 className="font-semibold">{t('stats.heatmap')}</h2>
        <Heatmap days={days} counts={stats.playsByDay} legend={t('stats.heatmapHint')} />
      </section>
    </div>
  );
}

function Card({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl bg-surface p-3 shadow-sm" title={hint}>
      <p className="text-xs text-muted">{label}</p>
      <p className="text-xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

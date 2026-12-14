import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { GameConfig } from '../../engine';
import { formatTime } from '../../lib/format';
import { bestTime, rankingKey, topScores, type GameResult } from '../../progress/ranking';
import { resultsByKey } from '../../storage/db';
import { useProgress } from '../../store/progressStore';

const SHOW = 5;

/** RF10 — recordes locais do formato escolhido no Novo jogo. */
export function RecordsList({ config }: { config: GameConfig | null }) {
  const { t, i18n } = useTranslation();
  const coins = useProgress((s) => s.coins); // muda após cada partida: recarrega a lista
  const [results, setResults] = useState<GameResult[] | null>(null);
  const key = config ? rankingKey(config) : null;

  useEffect(() => {
    let alive = true;
    if (!key) return;
    void resultsByKey(key).then((r) => alive && setResults(r));
    return () => {
      alive = false;
    };
  }, [key, coins]);

  if (!config || !results) return null;
  const top = topScores(results, SHOW);
  const fastest = bestTime(results);
  const fmt = (n: number) => n.toLocaleString(i18n.language);

  return (
    <div data-testid="records" className="rounded-xl bg-bg p-3 text-sm">
      <p className="mb-2 font-semibold">
        🏆 {t('records.title')} <span className="font-normal text-muted">({key})</span>
      </p>
      {top.length === 0 ? (
        <p className="text-muted">{t('records.empty')}</p>
      ) : (
        <>
          <p className="mb-2 text-muted">
            {t('records.bestScore')}: <b className="text-ink">{fmt(top[0].score)}</b> · {t('records.bestTime')}:{' '}
            <b className="text-ink">{fastest ? formatTime(fastest.timeMs) : '—'}</b>
          </p>
          <ol className="flex flex-col gap-1">
            {top.map((r, i) => (
              <li key={r.id ?? i} className="flex justify-between gap-2 tabular-nums">
                <span>
                  {i + 1}. {fmt(r.score)} {t('records.pts')}
                </span>
                <span className="text-muted">
                  {formatTime(r.timeMs)} · {new Date(r.at).toLocaleDateString(i18n.language)}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

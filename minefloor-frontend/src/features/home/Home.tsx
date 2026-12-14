import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DAILY_WIN_BONUS_COINS, DIFFICULTY_KEYS, mineCountFor, parseSeedCode, type GameConfig } from '../../engine';
import { changeLanguage } from '../../i18n';
import { formatTime } from '../../lib/format';
import { BoardPreview } from '../../render/BoardPreview';
import { useAppStore, type ApiStatus } from '../../store/appStore';
import { useGameStore } from '../../store/gameStore';
import { useProgress } from '../../store/progressStore';
import { LANGUAGES, type Language } from '../../storage/prefs';
import { NewGamePanel } from './NewGamePanel';
import { SeedPanel } from './SeedPanel';
import { PreferencesPanel } from './PreferencesPanel';

const STATUS_COLOR: Record<ApiStatus, string> = {
  checking: 'bg-muted',
  online: 'bg-ok',
  offline: 'bg-warn',
};

export function Home() {
  const { t, i18n } = useTranslation();
  const { apiStatus, daily, bootstrap } = useAppStore();
  const { coins, daily: dailyRecord, load } = useProgress();
  const playCode = useGameStore((s) => s.playCode);
  const openHub = useGameStore((s) => s.openHub);
  const [copied, setCopied] = useState(false);
  const [config, setConfig] = useState<GameConfig | null>(null);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    void load(daily?.date ?? null);
  }, [load, daily?.date]);

  const copy = async () => {
    if (!daily) return;
    try {
      await navigator.clipboard.writeText(daily.seedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // área de transferência bloqueada: ignora
    }
  };

  const playDaily = () => {
    const code = daily && parseSeedCode(daily.seedCode);
    if (code) playCode(code, daily.date);
  };

  const todays = dailyRecord && daily && dailyRecord.date === daily.date ? dailyRecord : null;
  const fmt = (n: number) => n.toLocaleString(i18n.language);

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">💣 {t('app.title')}</h1>
          <p className="text-muted">{t('app.tagline')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span
            data-testid="coins"
            title={t('coins.label')}
            className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-sm font-semibold tabular-nums shadow-sm"
          >
            🪙 {fmt(coins)}
            <span className="sr-only">{t('coins.label')}</span>
          </span>
          <span
            data-testid="api-status"
            data-status={apiStatus}
            className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-sm shadow-sm"
          >
            <span className={`size-2.5 rounded-full ${STATUS_COLOR[apiStatus]}`} />
            {t(`api.${apiStatus}`)}
          </span>
          <label className="sr-only" htmlFor="lang">
            {t('lang.label')}
          </label>
          <select
            id="lang"
            value={i18n.language}
            onChange={(e) => changeLanguage(e.target.value as Language)}
            className="rounded-lg bg-surface px-2 py-1 text-sm shadow-sm"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {t(`lang.${l}`)}
              </option>
            ))}
          </select>
        </div>
      </header>

      <button
        type="button"
        data-testid="open-hub"
        onClick={() => openHub('shop')}
        className="rounded-xl bg-surface px-4 py-3 text-left font-semibold shadow-sm"
      >
        🏪 {t('hub.open')}
        <span className="block text-xs font-normal text-muted">{t('hub.openHint')}</span>
      </button>

      <NewGamePanel onConfigChange={setConfig} />

      <section className="flex flex-col items-center gap-4 rounded-2xl bg-surface p-4 shadow-sm sm:p-6">
        <h2 className="self-start text-xl font-semibold">📅 {t('daily.title')}</h2>
        {daily ? (
          <>
            <dl className="grid w-full grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted">{t('daily.date')}</dt>
              <dd data-testid="daily-date">{daily.date}</dd>
              <dt className="text-muted">{t('daily.code')}</dt>
              <dd className="flex flex-wrap items-center gap-2">
                <code data-testid="daily-code" className="rounded bg-bg px-1.5 py-0.5">
                  {daily.seedCode}
                </code>
                <button type="button" onClick={copy} className="text-accent underline-offset-2 hover:underline">
                  {copied ? t('daily.copied') : t('daily.copy')}
                </button>
              </dd>
              <dt className="text-muted">
                {daily.config.width}x{daily.config.height}
              </dt>
              <dd>
                {t(`difficulty.${DIFFICULTY_KEYS[daily.config.difficulty]}`)} ·{' '}
                {t('daily.mines', {
                  count: mineCountFor(daily.config.width, daily.config.height, daily.config.difficulty),
                })}
              </dd>
            </dl>
            <BoardPreview seedCode={daily.seedCode} />
            <p className="text-center text-sm text-muted">{t('daily.start')}</p>

            {todays?.finished ? (
              <p
                data-testid="daily-status"
                className={`w-full rounded-xl p-3 text-center text-sm font-medium ${
                  todays.won ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}
              >
                {todays.won
                  ? t('daily.doneWon', { time: formatTime(todays.timeMs), score: fmt(todays.score) })
                  : t('daily.doneLost')}
              </p>
            ) : todays?.started ? (
              <p data-testid="daily-status" className="text-center text-sm text-muted">
                {t('daily.started')}
              </p>
            ) : (
              <p className="text-center text-sm text-muted">{t('daily.bonus', { coins: DAILY_WIN_BONUS_COINS })}</p>
            )}

            <button
              type="button"
              data-testid="daily-play"
              onClick={playDaily}
              className={`w-full rounded-xl px-4 py-3 font-semibold sm:w-auto ${
                todays?.started ? 'bg-bg text-ink' : 'bg-accent text-white shadow-sm'
              }`}
            >
              {todays?.started ? t('daily.practice') : t('daily.play')}
            </button>
            <p data-testid="daily-source" data-source={daily.source} className="text-center text-xs text-muted">
              {daily.source === 'server' ? t('daily.sourceServer') : t('daily.sourceLocal')}
            </p>
          </>
        ) : (
          <div className="h-64 w-full animate-pulse rounded-lg bg-bg" />
        )}
      </section>

      <SeedPanel config={config} />

      <PreferencesPanel />

      <footer className="mt-auto text-center text-xs text-muted">{t('footer.sprint')}</footer>
    </div>
  );
}

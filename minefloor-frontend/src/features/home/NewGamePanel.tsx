import { useEffect, useState, type ReactNode } from 'react';
import { RecordsList } from './RecordsList';
import { useTranslation } from 'react-i18next';
import {
  DIFFICULTY_KEYS,
  LIMITS,
  PRESETS,
  mineCountFor,
  timeLimitMs,
  type Difficulty,
  type GameConfig,
  type ModeCode,
} from '../../engine';
import { useIsTouch } from '../../hooks/useIsTouch';
import { formatTime } from '../../lib/format';
import { useGameStore } from '../../store/gameStore';
import { loadPrefs } from '../../storage/prefs';

type SizeKey = keyof typeof PRESETS | 'custom';
const SIZE_KEYS: SizeKey[] = ['small', 'medium', 'large', 'custom'];
const DIFFICULTIES: Difficulty[] = [1, 2, 3, 4];
const MODES: ModeCode[] = ['CL', 'TA'];

function initialSize(cfg: GameConfig | null): SizeKey {
  if (!cfg) return 'small';
  const hit = (Object.keys(PRESETS) as (keyof typeof PRESETS)[]).find(
    (k) => PRESETS[k].width === cfg.width && PRESETS[k].height === cfg.height,
  );
  return hit ?? 'custom';
}

export function NewGamePanel({ onConfigChange }: { onConfigChange?: (config: GameConfig | null) => void }) {
  const { t } = useTranslation();
  const isTouch = useIsTouch();
  const { newGame, continueSaved, hasSave, invertButtons, leftHanded, setInvertButtons, setLeftHanded } =
    useGameStore();

  const last = loadPrefs().lastConfig;
  const [sizeKey, setSizeKey] = useState<SizeKey>(initialSize(last));
  const [custom, setCustom] = useState({ width: String(last?.width ?? 20), height: String(last?.height ?? 20) });
  const [difficulty, setDifficulty] = useState<Difficulty>(last?.difficulty ?? 1);
  const [mode, setMode] = useState<ModeCode>(last?.mode ?? 'CL');

  const width = sizeKey === 'custom' ? Number(custom.width) : PRESETS[sizeKey].width;
  const height = sizeKey === 'custom' ? Number(custom.height) : PRESETS[sizeKey].height;

  let error: string | null = null;
  const inRange = (n: number) => Number.isInteger(n) && n >= LIMITS.min && n <= LIMITS.maxDesktop;
  if (!inRange(width) || !inRange(height)) {
    error = t('size.errorRange', { min: LIMITS.min, max: LIMITS.maxDesktop });
  } else if (isTouch && width * height > LIMITS.maxMobileCells) {
    error = t('size.errorMobile', { max: LIMITS.maxMobileCells });
  }

  const config: GameConfig = { width, height, difficulty, mode };
  const mines = error ? null : mineCountFor(width, height, difficulty);
  const validConfig = error ? null : config;

  useEffect(() => {
    onConfigChange?.(validConfig);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, difficulty, mode, error]);

  return (
    <section className="flex flex-col gap-4 rounded-2xl bg-surface p-4 shadow-sm sm:p-6">
      <h2 className="text-xl font-semibold">{t('newGame.title')}</h2>

      {hasSave && (
        <button
          type="button"
          data-testid="continue"
          onClick={continueSaved}
          className="rounded-xl border-2 border-accent px-4 py-3 font-semibold text-accent"
        >
          ▶ {t('newGame.continue')}
        </button>
      )}

      <Field label={t('size.label')}>
        {SIZE_KEYS.map((k) => (
          <Chip key={k} active={sizeKey === k} onClick={() => setSizeKey(k)}>
            {t(`size.${k}`)}
            {k !== 'custom' && (
              <span className="ml-1 opacity-60">
                {PRESETS[k].width}x{PRESETS[k].height}
              </span>
            )}
          </Chip>
        ))}
      </Field>

      {sizeKey === 'custom' && (
        <div className="flex flex-wrap items-end gap-3">
          {(['width', 'height'] as const).map((dim) => (
            <label key={dim} className="flex flex-col text-sm">
              <span className="text-muted">{t(`size.${dim}`)}</span>
              <input
                type="number"
                inputMode="numeric"
                min={LIMITS.min}
                max={LIMITS.maxDesktop}
                value={custom[dim]}
                onChange={(e) => setCustom((c) => ({ ...c, [dim]: e.target.value }))}
                className="w-24 rounded-lg border border-muted/40 bg-bg px-2 py-1.5"
              />
            </label>
          ))}
        </div>
      )}

      <Field label={t('difficulty.label')}>
        {DIFFICULTIES.map((d) => (
          <Chip key={d} active={difficulty === d} onClick={() => setDifficulty(d)}>
            {t(`difficulty.${DIFFICULTY_KEYS[d]}`)}
          </Chip>
        ))}
      </Field>

      <Field label={t('mode.label')}>
        {MODES.map((m) => (
          <Chip key={m} active={mode === m} onClick={() => setMode(m)}>
            {t(`mode.${m}`)}
          </Chip>
        ))}
      </Field>

      <p className="text-sm text-muted">
        {mode === 'CL' ? t('mode.CLHint') : !error && t('mode.TAHint', { time: formatTime(timeLimitMs(config)) })}
      </p>

      <details className="text-sm">
        <summary className="cursor-pointer text-muted">{t('controls.label')}</summary>
        <div className="mt-2 flex flex-col gap-2">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={invertButtons} onChange={(e) => setInvertButtons(e.target.checked)} />
            {t('controls.invert')}
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={leftHanded} onChange={(e) => setLeftHanded(e.target.checked)} />
            {t('controls.leftHanded')}
          </label>
        </div>
      </details>

      {error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      <button
        type="button"
        data-testid="play"
        disabled={!!error}
        onClick={() => newGame(config)}
        className="rounded-xl bg-accent px-4 py-3 font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-50"
      >
        {t('newGame.play')}
        {mines !== null && (
          <span className="ml-2 font-normal opacity-80">
            {width}x{height} · {t('daily.mines', { count: mines })}
          </span>
        )}
      </button>

      <RecordsList config={validConfig} />
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm text-muted">{label}</span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-sm transition ${
        active ? 'bg-accent text-white shadow-sm' : 'bg-bg text-ink hover:brightness-95'
      }`}
    >
      {children}
    </button>
  );
}

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DIFFICULTY_KEYS } from '../../engine';
import { useIsTouch } from '../../hooks/useIsTouch';
import { actionForKey } from '../../input/keys';
import { formatCountdown, formatTime } from '../../lib/format';
import { GameBoard } from '../../render/GameBoard';
import { lossTimeline } from '../../render/timeline';
import { useGameStore } from '../../store/gameStore';
import { usePrefs } from '../../store/prefsStore';
import { ResultBanner } from './ResultBanner';

const FACE = { ready: '🙂', playing: '🙂', won: '😎', lost: '😵' } as const;

export function GameScreen() {
  const { t } = useTranslation();
  const isTouch = useIsTouch();
  const { game, loss, restart, goHome, tick, pause, resume, persist, inputMode, zen, toggleTool, toggleZen } =
    useGameStore();
  const prefs = usePrefs((s) => s.prefs);
  const updatePrefs = usePrefs((s) => s.update);
  const [, setFrame] = useState(0);
  const [showResult, setShowResult] = useState(false);

  // Cronômetro: atualiza a tela e verifica o tempo esgotado (Contra o Tempo).
  useEffect(() => {
    const id = window.setInterval(() => {
      tick();
      setFrame((f) => f + 1);
    }, 200);
    return () => clearInterval(id);
  }, [tick]);

  // Salvamento automático: pausa e salva quando a aba some; retoma quando volta.
  useEffect(() => {
    const onVisibility = () => (document.hidden ? pause() : resume());
    const onPageHide = () => persist();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [pause, resume, persist]);

  // Atalhos do jogo (personalizáveis em Preferências).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const action = actionForKey(e.key, usePrefs.getState().prefs.keys);
      if (!action) return;
      e.preventDefault();
      if (action === 'restart') restart();
      else if (action === 'flagTool') toggleTool();
      else if (action === 'zen') toggleZen();
      else if (action === 'mute') updatePrefs({ muted: !usePrefs.getState().prefs.muted });
      else goHome();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [restart, toggleTool, toggleZen, goHome, updatePrefs]);

  // Resultado só aparece depois da revelação lenta dos erros.
  const status = game?.status;
  useEffect(() => {
    setShowResult(false);
    if (status !== 'won' && status !== 'lost') return;
    const delay = status === 'lost' && loss ? lossTimeline(loss).totalMs : 500;
    const id = window.setTimeout(() => setShowResult(true), delay);
    return () => clearTimeout(id);
  }, [status, loss, game]);

  if (!game) return null;
  const now = performance.now();
  const remaining = game.remaining(now);
  const timeText = remaining === null ? formatTime(game.elapsed(now)) : formatCountdown(remaining);
  const urgent = remaining !== null && remaining <= 10_000 && game.status === 'playing';
  const { config } = game;

  return (
    <div
      className={`mx-auto flex min-h-dvh max-w-5xl flex-col gap-3 px-2 py-3 sm:px-4 ${zen ? 'justify-center' : ''} ${
        isTouch ? 'pb-24' : ''
      }`}
    >
      {!zen && (
        <header className="flex items-center justify-between gap-2 rounded-2xl bg-surface p-2 shadow-sm sm:p-3">
          <button type="button" onClick={goHome} className="rounded-lg px-3 py-2 text-sm hover:bg-bg">
            ← {t('game.menu')}
          </button>
          <div className="flex items-center gap-2 sm:gap-4">
            <Stat label={t('game.minesLeft')} testId="mines-left" value={`💣 ${game.minesLeft}`} />
            <button
              type="button"
              data-testid="restart"
              onClick={restart}
              title={t('game.restart')}
              aria-label={t('game.restart')}
              className="grid size-11 place-items-center rounded-xl bg-bg text-2xl shadow-sm transition active:scale-95"
            >
              {FACE[game.status]}
            </button>
            <Stat
              label={remaining === null ? t('game.time') : t('game.timeLeft')}
              testId="timer"
              value={`⏱ ${timeText}`}
              urgent={urgent}
            />
          </div>
          <div className="flex flex-col items-end gap-1 text-right text-xs text-muted">
            {game.meta.kind !== 'free' && (
              <b className="text-ink">{game.meta.kind === 'daily' ? `📅 ${t('game.daily')}` : `🔑 ${t('game.seed')}`}</b>
            )}
            <span className="hidden sm:block">
              {config.width}x{config.height} · {t(`difficulty.${DIFFICULTY_KEYS[config.difficulty]}`)} ·{' '}
              {t(`mode.${config.mode}`)}
            </span>
            {!isTouch && (
              <span className="flex gap-1">
                <button
                  type="button"
                  data-testid="tool"
                  onClick={toggleTool}
                  className="rounded-md bg-bg px-2 py-0.5 text-ink"
                  aria-pressed={inputMode === 'flag'}
                >
                  🚩 {t('game.toolBtn')}
                </button>
                <button
                  type="button"
                  data-testid="zen"
                  onClick={toggleZen}
                  className="rounded-md bg-bg px-2 py-0.5 text-ink"
                >
                  🧘 {t('game.zen')}
                </button>
              </span>
            )}
          </div>
        </header>
      )}

      {showResult && <ResultBanner />}

      <GameBoard />

      {!zen && !isTouch && (
        <p className="text-center text-xs text-muted">
          {prefs.invertButtons ? t('game.hintDesktopInverted') : t('game.hintDesktop')}
          {inputMode === 'flag' && (
            <b className="ml-2 text-ink">{t('game.toolState', { tool: t(`game.${inputMode}`) })}</b>
          )}
        </p>
      )}

      {!zen && isTouch && (
        <p className="text-center text-xs text-muted">
          {inputMode === 'dig' ? t('game.hintTouchDig') : t('game.hintTouchFlag')}
        </p>
      )}

      {zen && (
        <button
          type="button"
          onClick={toggleZen}
          className="fixed right-3 top-3 z-20 rounded-lg bg-surface/80 px-3 py-2 text-sm shadow"
        >
          ⤢ {t('game.zenExit')}
        </button>
      )}

      {isTouch && <MobileBar />}
    </div>
  );
}

function Stat({ label, value, testId, urgent }: { label: string; value: string; testId: string; urgent?: boolean }) {
  return (
    <div className="flex flex-col items-center leading-tight" title={label}>
      <span className="sr-only">{label}</span>
      <span
        data-testid={testId}
        className={`font-mono text-lg font-bold tabular-nums sm:text-xl ${urgent ? 'animate-pulse text-red-600' : ''}`}
      >
        {value}
      </span>
    </div>
  );
}

/** Barra flutuante do celular: alterna Cavar / Bandeira sem segurar o dedo. Modo canhoto espelha. */
function MobileBar() {
  const { t } = useTranslation();
  const { inputMode, setInputMode } = useGameStore();
  const leftHanded = usePrefs((s) => s.prefs.leftHanded);
  return (
    <nav
      aria-label={t('game.inputMode')}
      className={`fixed inset-x-0 bottom-0 z-10 flex px-4 pt-2 ${leftHanded ? 'justify-start' : 'justify-end'}`}
      style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
    >
      <div className="flex gap-1 rounded-2xl bg-surface p-1.5 shadow-lg ring-1 ring-black/5">
        {(['dig', 'flag'] as const).map((m) => (
          <button
            key={m}
            type="button"
            data-testid={`mode-${m}`}
            aria-pressed={inputMode === m}
            onClick={() => setInputMode(m)}
            className={`flex min-w-24 items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-semibold transition ${
              inputMode === m ? 'bg-accent text-white shadow' : 'text-ink'
            }`}
          >
            <span aria-hidden>{m === 'dig' ? '⛏️' : '🚩'}</span>
            {t(`game.${m}`)}
          </button>
        ))}
      </div>
    </nav>
  );
}

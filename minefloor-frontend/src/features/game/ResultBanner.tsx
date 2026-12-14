import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DIFFICULTY_KEYS, emojiGrid } from '../../engine';
import { formatTime } from '../../lib/format';
import { renderBoardPng, saveOrShare } from '../../render/exportPng';
import { useGameStore } from '../../store/gameStore';

/** Resultado da partida: pontos, moedas, recordes, compartilhar e salvar imagem. */
export function ResultBanner() {
  const { t, i18n } = useTranslation();
  const { game, summary, restart, goHome } = useGameStore();
  const [copied, setCopied] = useState(false);
  if (!game) return null;

  const won = game.status === 'won';
  const timeout = !won && game.exploded === null;
  const timeMs = summary?.result.timeMs ?? game.elapsed(performance.now());
  const title = won ? t('game.won') : timeout ? t('game.timeout') : t('game.lost');
  const detail = won ? t('game.wonDetail', { time: formatTime(timeMs) }) : timeout ? t('game.timeoutDetail') : t('game.lostDetail');
  const fmt = (n: number) => n.toLocaleString(i18n.language);
  const { config } = game;
  const formatLine = `${config.width}x${config.height} · ${t(`difficulty.${DIFFICULTY_KEYS[config.difficulty]}`)} · ${t(`mode.${config.mode}`)}`;
  const heading =
    game.meta.kind === 'daily' ? `Minefloor · ${t('game.daily')} ${game.meta.dailyDate}` : 'Minefloor';
  const statLine = `${won ? '✅' : '💥'} ${formatTime(timeMs)}${summary ? ` · ${fmt(summary.score.total)} ${t('records.pts')}` : ''}`;

  const shareText = () =>
    [heading, statLine, formatLine, ...emojiGrid(game), game.seedCode ? `${t('result.code')}: ${game.seedCode}` : null]
      .filter(Boolean)
      .join('\n');

  const share = async () => {
    const text = shareText();
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (nav.share && matchMedia('(pointer: coarse)').matches) {
      try {
        await nav.share({ text });
        return;
      } catch {
        // cancelado: copia
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // área de transferência bloqueada
    }
  };

  const savePng = async () => {
    const blob = await renderBoardPng(game, { title: heading, lines: [statLine, formatLine] });
    const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
    await saveOrShare(blob, `minefloor-${stamp}.png`);
  };

  return (
    <div
      role="status"
      data-testid="result"
      data-result={won ? 'won' : 'lost'}
      className={`mf-banner flex flex-col gap-3 rounded-2xl p-3 text-white shadow-md sm:p-4 ${
        won ? 'bg-emerald-600' : 'bg-rose-600'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-lg font-bold">{title}</p>
          <p className="text-sm opacity-90">{detail}</p>
        </div>
        {summary && (
          <div className="text-right" data-testid="score">
            <p className="text-2xl font-extrabold tabular-nums">{t('result.score', { score: fmt(summary.score.total) })}</p>
            <p className="text-xs opacity-80">
              {t('result.breakdown', { base: fmt(summary.score.base), bonus: summary.score.speedBonus.toFixed(2) })}
            </p>
          </div>
        )}
      </div>

      {summary && (
        <div className="flex flex-wrap gap-2 text-sm font-semibold">
          {summary.coins > 0 && <Badge testId="coins-earned">🪙 {t('result.coins', { coins: summary.coins })}</Badge>}
          {summary.dailyBonus > 0 && <Badge>📅 {t('result.dailyBonus', { coins: summary.dailyBonus })}</Badge>}
          {summary.flags.bestScore && <Badge testId="best-score">🏆 {t('result.newBestScore')}</Badge>}
          {summary.flags.bestTime && <Badge>⏱ {t('result.newBestTime')}</Badge>}
          {summary.flags.rank && !summary.flags.bestScore && <Badge>{t('result.rank', { rank: summary.flags.rank })}</Badge>}
          {summary.newAchievements.map((id) => (
            <Badge key={id} testId={`ach-earned-${id}`}>
              🏅 {t(`ach.${id}.name`)}
            </Badge>
          ))}
          {summary.practice && <Badge testId="practice">🎯 {t('result.practice')}</Badge>}
        </div>
      )}

      {game.seedCode && (
        <p className="text-xs opacity-90">
          {t('result.code')}: <code className="rounded bg-black/15 px-1.5 py-0.5">{game.seedCode}</code>
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" data-testid="share" onClick={share} className="rounded-lg bg-white/15 px-3 py-2 text-sm font-semibold">
          {copied ? `✓ ${t('result.copied')}` : `📤 ${t('result.share')}`}
        </button>
        <button type="button" data-testid="png" onClick={savePng} className="rounded-lg bg-white/15 px-3 py-2 text-sm font-semibold">
          🖼️ {t('result.png')}
        </button>
        <span className="flex-1" />
        <button type="button" onClick={goHome} className="rounded-lg bg-white/15 px-3 py-2 text-sm font-semibold">
          {t('game.menu')}
        </button>
        <button type="button" onClick={restart} className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-ink">
          {t('game.playAgain')}
        </button>
      </div>
    </div>
  );
}

function Badge({ children, testId }: { children: React.ReactNode; testId?: string }) {
  return (
    <span data-testid={testId} className="rounded-full bg-white/20 px-3 py-1">
      {children}
    </span>
  );
}

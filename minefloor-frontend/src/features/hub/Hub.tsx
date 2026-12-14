import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameStore, type HubTab } from '../../store/gameStore';
import { useProgress } from '../../store/progressStore';
import { Achievements } from './Achievements';
import { Shop } from './Shop';
import { Stats } from './Stats';

const TABS: HubTab[] = ['shop', 'achievements', 'stats'];

/** Painel com loja, conquistas e estatísticas (Sprint 6). */
export function Hub() {
  const { t } = useTranslation();
  const { hubTab, openHub, closeHub } = useGameStore();
  const coins = useProgress((s) => s.coins);
  const load = useProgress((s) => s.load);

  useEffect(() => {
    void load(null);
  }, [load]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={closeHub} className="rounded-lg bg-surface px-3 py-2 text-sm shadow-sm">
          ← {t('hub.back')}
        </button>
        <span data-testid="hub-coins" className="rounded-full bg-surface px-3 py-1 text-sm font-semibold tabular-nums shadow-sm">
          🪙 {coins.toLocaleString()}
        </span>
      </header>

      <nav className="flex gap-2 overflow-x-auto" aria-label={t('hub.title')}>
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            data-testid={`hub-tab-${tab}`}
            aria-pressed={hubTab === tab}
            onClick={() => openHub(tab)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              hubTab === tab ? 'bg-accent text-white shadow-sm' : 'bg-surface text-ink'
            }`}
          >
            {t(`hub.${tab}`)}
          </button>
        ))}
      </nav>

      {hubTab === 'shop' && <Shop />}
      {hubTab === 'achievements' && <Achievements />}
      {hubTab === 'stats' && <Stats />}
    </div>
  );
}

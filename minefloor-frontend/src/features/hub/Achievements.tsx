import { useTranslation } from 'react-i18next';
import { ACHIEVEMENTS } from '../../progress/achievements';
import { useProgress } from '../../store/progressStore';

const ICON: Record<string, string> = {
  'no-flags': '🏳️',
  'fast-10': '⚡',
  'second-click-boom': '💥',
  'chord-10': '🔗',
  'hard-win': '🏆',
  'daily-7': '📅',
  'win-50': '🎖️',
};

/** Conquistas: as desbloqueadas e as que ainda faltam (com a condição). */
export function Achievements() {
  const { t } = useTranslation();
  const unlocked = useProgress((s) => s.achievements);
  const done = ACHIEVEMENTS.filter((a) => unlocked.includes(a.id)).length;

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-sm">
      <h2 className="font-semibold">
        {t('ach.title')} <span className="text-sm font-normal text-muted">({done}/{ACHIEVEMENTS.length})</span>
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {ACHIEVEMENTS.map((a) => {
          const got = unlocked.includes(a.id);
          return (
            <li
              key={a.id}
              data-testid={`ach-${a.id}`}
              data-unlocked={got}
              className={`flex items-start gap-3 rounded-xl p-3 ${got ? 'bg-bg' : 'bg-bg opacity-55'}`}
            >
              <span aria-hidden className="text-2xl">{got ? ICON[a.id] : '🔒'}</span>
              <span>
                <span className="block text-sm font-semibold">{t(`ach.${a.id}.name`)}</span>
                <span className="block text-xs text-muted">{t(`ach.${a.id}.desc`)}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BOMB_SKINS,
  DEFAULT_KEYS,
  FLAG_SKINS,
  KEY_ACTIONS,
  NUMBER_SCHEMES,
  NUMBER_STYLES,
  THEMES,
  type KeyAction,
} from '../../storage/prefs';
import { findConflict, isReserved, keyLabel, normalizeKey } from '../../input/keys';
import { BOMB_ICONS, FLAG_ICONS } from '../../render/skins';
import { usePrefs } from '../../store/prefsStore';
import { useProgress } from '../../store/progressStore';
import { bombItemId, flagItemId, isOwned, themeItemId } from '../../shop/catalog';

/** Aparência, som, controles e atalhos. Tudo é salvo no aparelho e aplicado na hora. */
export function PreferencesPanel() {
  const { t } = useTranslation();
  const prefs = usePrefs((s) => s.prefs);
  const update = usePrefs((s) => s.update);
  const owned = useProgress((s) => s.owned);
  const [capturing, setCapturing] = useState<KeyAction | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Captura a próxima tecla para um atalho (fase "Pressione uma tecla…").
  useEffect(() => {
    if (!capturing) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const key = normalizeKey(e.key);
      if (isReserved(key)) {
        setMessage(t('prefs.shortcutsReserved'));
        return;
      }
      const other = findConflict(prefs.keys, capturing, key);
      if (other) {
        setMessage(t('prefs.shortcutsConflict', { action: t(`keys.${other}`) }));
        return;
      }
      update({ keys: { ...prefs.keys, [capturing]: key } });
      setCapturing(null);
      setMessage(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [capturing, prefs.keys, update, t]);

  return (
    <section className="flex flex-col gap-5 rounded-2xl bg-surface p-4 shadow-sm sm:p-6">
      <h2 className="text-xl font-semibold">🎨 {t('prefs.title')}</h2>

      <Group title={t('prefs.appearance')}>
        <Field label={t('prefs.theme')}>
          {THEMES.map((id) => (
            <Chip
              key={id}
              active={prefs.theme === id}
              locked={!isOwned(owned, themeItemId(id))}
              onClick={() => update({ theme: id })}
            >
              {t(`themes.${id}`)}
            </Chip>
          ))}
        </Field>
        <Field label={t('prefs.numbers')}>
          {NUMBER_SCHEMES.map((id) => (
            <Chip key={id} active={prefs.numberScheme === id} onClick={() => update({ numberScheme: id })}>
              {t(`schemes.${id}`)}
            </Chip>
          ))}
        </Field>
        <Field label={t('prefs.numberStyle')}>
          {NUMBER_STYLES.map((id) => (
            <Chip key={id} active={prefs.numberStyle === id} onClick={() => update({ numberStyle: id })}>
              {t(`styles.${id}`)}
            </Chip>
          ))}
        </Field>
        <Field label={t('prefs.flagSkin')}>
          {FLAG_SKINS.map((id) => (
            <Chip
              key={id}
              active={prefs.flagSkin === id}
              locked={!isOwned(owned, flagItemId(id))}
              onClick={() => update({ flagSkin: id })}
            >
              <span aria-hidden>{FLAG_ICONS[id]}</span> {t(`skins.flag.${id}`)}
            </Chip>
          ))}
        </Field>
        <Field label={t('prefs.bombSkin')}>
          {BOMB_SKINS.map((id) => (
            <Chip
              key={id}
              active={prefs.bombSkin === id}
              locked={!isOwned(owned, bombItemId(id))}
              onClick={() => update({ bombSkin: id })}
            >
              <span aria-hidden>{BOMB_ICONS[id]}</span> {t(`skins.bomb.${id}`)}
            </Chip>
          ))}
        </Field>
        <Toggle checked={prefs.parallax} onChange={(v) => update({ parallax: v })} label={t('prefs.parallax')} />
      </Group>

      <Group title={t('prefs.sound')}>
        <Toggle checked={prefs.muted} onChange={(v) => update({ muted: v })} label={t('prefs.mute')} />
        <Slider label={t('prefs.music')} value={prefs.musicVolume} onChange={(v) => update({ musicVolume: v })} />
        <Slider label={t('prefs.sfx')} value={prefs.sfxVolume} onChange={(v) => update({ sfxVolume: v })} />
        <Toggle checked={prefs.haptics} onChange={(v) => update({ haptics: v })} label={t('prefs.haptics')} />
        <p className="text-xs text-muted">{t('prefs.hapticsNote')}</p>
      </Group>

      <Group title={t('prefs.layout')}>
        <Toggle checked={prefs.invertButtons} onChange={(v) => update({ invertButtons: v })} label={t('controls.invert')} />
        <Toggle checked={prefs.leftHanded} onChange={(v) => update({ leftHanded: v })} label={t('controls.leftHanded')} />
      </Group>

      <Group title={t('prefs.shortcuts')}>
        <ul className="flex flex-col gap-2">
          {KEY_ACTIONS.map((action) => (
            <li key={action} className="flex items-center justify-between gap-3">
              <span>{t(`keys.${action}`)}</span>
              <span className="flex items-center gap-2">
                <kbd className="rounded bg-bg px-2 py-0.5 font-mono text-sm">{keyLabel(prefs.keys[action])}</kbd>
                <button
                  type="button"
                  data-testid={`rebind-${action}`}
                  onClick={() => {
                    setMessage(null);
                    setCapturing(capturing === action ? null : action);
                  }}
                  className="rounded-lg bg-bg px-3 py-1 text-sm"
                >
                  {capturing === action ? t('prefs.pressKey') : t('prefs.change')}
                </button>
              </span>
            </li>
          ))}
        </ul>
        {message && (
          <p role="alert" className="text-sm text-red-600">
            {message}
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            setCapturing(null);
            setMessage(null);
            update({ keys: { ...DEFAULT_KEYS } });
          }}
          className="self-start text-sm text-accent underline-offset-2 hover:underline"
        >
          {t('prefs.reset')}
        </button>
      </Group>
    </section>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-bg p-3">
      <h3 className="text-sm font-semibold text-muted">{title}</h3>
      {children}
    </div>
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

function Chip({
  active,
  locked = false,
  onClick,
  children,
}: {
  active: boolean;
  locked?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={locked}
      title={locked ? 'Loja' : undefined}
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-sm transition ${
        active ? 'bg-accent text-white shadow-sm' : 'bg-surface text-ink hover:brightness-95'
      }`}
    >
      {children}
    </button>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="w-20 shrink-0">{label}</span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-accent"
      />
      <span className="w-10 text-right tabular-nums text-muted">{Math.round(value * 100)}%</span>
    </label>
  );
}

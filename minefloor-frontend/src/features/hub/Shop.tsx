import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PALETTE_KEYS, type CustomPalette, type PaletteKey } from '../../storage/prefs';
import { SHOP_ITEMS, isOwned, type ShopItem } from '../../shop/catalog';
import { BOMB_ICONS, FLAG_ICONS } from '../../render/skins';
import { usePrefs } from '../../store/prefsStore';
import { useProgress } from '../../store/progressStore';

const DEFAULT_COLORS: Record<PaletteKey, string> = {
  bg: '#e2e8f0',
  closed: '#b8c4d4',
  open: '#eef2f7',
  n1: '#1d4ed8',
  n2: '#15803d',
  n3: '#dc2626',
  n4: '#1e3a8a',
  n5: '#7f1d1d',
  n6: '#0e7490',
  n7: '#111827',
  n8: '#6b7280',
};

/** Loja: compra com moedas do jogo (não há dinheiro real) e equipa o que já é seu. */
export function Shop() {
  const { t } = useTranslation();
  const { coins, owned, buy } = useProgress();
  const prefs = usePrefs((s) => s.prefs);
  const update = usePrefs((s) => s.update);
  const [message, setMessage] = useState<string | null>(null);

  const groups: { title: string; items: ShopItem[] }[] = [
    { title: t('shop.themes'), items: SHOP_ITEMS.filter((i) => i.kind === 'theme') },
    { title: t('shop.flags'), items: SHOP_ITEMS.filter((i) => i.kind === 'flag') },
    { title: t('shop.bombs'), items: SHOP_ITEMS.filter((i) => i.kind === 'bomb') },
  ];

  const isEquipped = (item: ShopItem): boolean => {
    if (item.kind === 'theme') return prefs.theme === item.value;
    if (item.kind === 'flag') return prefs.flagSkin === item.value;
    if (item.kind === 'bomb') return prefs.bombSkin === item.value;
    return prefs.theme === 'custom';
  };

  const equip = (item: ShopItem) => {
    if (item.kind === 'theme') update({ theme: item.value as typeof prefs.theme });
    else if (item.kind === 'flag') update({ flagSkin: item.value as typeof prefs.flagSkin });
    else if (item.kind === 'bomb') update({ bombSkin: item.value as typeof prefs.bombSkin });
    else update({ theme: 'custom' });
  };

  const onBuy = async (item: ShopItem) => {
    const ok = await buy(item.id);
    setMessage(ok ? t('shop.bought', { name: t(itemName(item)) }) : t('shop.notEnough'));
    if (ok) equip(item);
  };

  return (
    <div className="flex flex-col gap-4">
      {message && (
        <p role="status" className="rounded-xl bg-surface p-3 text-sm shadow-sm">
          {message}
        </p>
      )}

      {groups.map((g) => (
        <section key={g.title} className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-sm">
          <h2 className="font-semibold">{g.title}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {g.items.map((item) => {
              const ownedNow = isOwned(owned, item.id);
              const equipped = isEquipped(item);
              return (
                <li key={item.id} data-testid={`shop-${item.id}`} className="flex items-center justify-between gap-3 rounded-xl bg-bg p-3">
                  <span className="flex items-center gap-2">
                    <span aria-hidden className="text-xl">{itemIcon(item)}</span>
                    <span className="text-sm font-medium">{t(itemName(item))}</span>
                  </span>
                  {equipped ? (
                    <span className="text-xs font-semibold text-ok">✓ {t('shop.equipped')}</span>
                  ) : ownedNow ? (
                    <button type="button" onClick={() => equip(item)} className="rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-white">
                      {t('shop.equip')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onBuy(item)}
                      disabled={coins < item.price}
                      className="rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      🪙 {item.price}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <PaletteEditor
        unlocked={isOwned(owned, 'palette:custom')}
        price={SHOP_ITEMS.find((i) => i.id === 'palette:custom')?.price ?? 0}
        canBuy={coins >= (SHOP_ITEMS.find((i) => i.id === 'palette:custom')?.price ?? 0)}
        onBuy={() => {
          const item = SHOP_ITEMS.find((i) => i.id === 'palette:custom');
          if (item) void onBuy(item);
        }}
        saved={prefs.customPalette}
        onSave={(palette) => update({ customPalette: palette, theme: 'custom' })}
      />
    </div>
  );
}

function PaletteEditor({
  unlocked,
  price,
  canBuy,
  onBuy,
  saved,
  onSave,
}: {
  unlocked: boolean;
  price: number;
  canBuy: boolean;
  onBuy: () => void;
  saved: CustomPalette;
  onSave: (p: CustomPalette) => void;
}) {
  const { t } = useTranslation();
  const [colors, setColors] = useState<Record<PaletteKey, string>>(() => ({ ...DEFAULT_COLORS, ...saved }) as Record<PaletteKey, string>);

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-sm" data-testid="palette-editor">
      <h2 className="font-semibold">{t('shop.palette')}</h2>
      <p className="text-sm text-muted">{t('shop.paletteHint')}</p>
      {!unlocked ? (
        <button
          type="button"
          onClick={onBuy}
          disabled={!canBuy}
          className="self-start rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          🪙 {t('shop.unlockPalette', { price })}
        </button>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PALETTE_KEYS.map((key) => (
              <label key={key} className="flex items-center justify-between gap-2 rounded-lg bg-bg px-2 py-1.5 text-sm">
                {t(`palette.${key}`)}
                <input
                  type="color"
                  value={colors[key]}
                  onChange={(e) => setColors((c) => ({ ...c, [key]: e.target.value }))}
                  className="h-7 w-10 cursor-pointer rounded"
                  aria-label={t(`palette.${key}`)}
                />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => onSave(colors)} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white">
              {t('shop.paletteSave')}
            </button>
            <span className="text-xs text-muted">{t('shop.paletteApplied')}</span>
          </div>
          <PreviewRow colors={colors} />
        </>
      )}
    </section>
  );
}

/** Prévia das cores escolhidas: fundo, fechada, aberta e os números. */
function PreviewRow({ colors }: { colors: Record<PaletteKey, string> }): ReactNode {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-lg p-2" style={{ background: colors.bg }}>
      {[colors.closed, colors.open].map((c, i) => (
        <span key={i} className="size-7 rounded" style={{ background: c }} />
      ))}
      {(['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8'] as const).map((k, i) => (
        <span key={k} className="grid size-7 place-items-center rounded text-sm font-extrabold" style={{ background: colors.open, color: colors[k] }}>
          {i + 1}
        </span>
      ))}
    </div>
  );
}

function itemName(item: ShopItem): string {
  if (item.kind === 'theme') return `themes.${item.value}`;
  if (item.kind === 'flag') return `skins.flag.${item.value}`;
  if (item.kind === 'bomb') return `skins.bomb.${item.value}`;
  return 'shop.palette';
}

function itemIcon(item: ShopItem): string {
  if (item.kind === 'flag') return FLAG_ICONS[item.value as keyof typeof FLAG_ICONS];
  if (item.kind === 'bomb') return BOMB_ICONS[item.value as keyof typeof BOMB_ICONS];
  if (item.kind === 'theme') return { nature: '🌿', space: '🌌', hacker: '💻' }[item.value] ?? '🎨';
  return '🎨';
}

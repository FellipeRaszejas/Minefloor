import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatSeedCode, parseSeedCode, randomSeed, type GameConfig } from '../../engine';
import { useGameStore } from '../../store/gameStore';

interface Props {
  /** Configuração atual do painel Novo jogo (para gerar um código). null se inválida. */
  config: GameConfig | null;
}

/** Gerador por Seed: colar um código para jogar exatamente o mesmo mapa de um amigo. */
export function SeedPanel({ config }: Props) {
  const { t } = useTranslation();
  const playCode = useGameStore((s) => s.playCode);
  const [text, setText] = useState('');
  const [touched, setTouched] = useState(false);

  const parsed = parseSeedCode(text);
  const invalid = touched && text.trim() !== '' && !parsed;

  const play = () => {
    setTouched(true);
    if (parsed) playCode(parsed);
  };

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-sm sm:p-6">
      <h2 className="text-xl font-semibold">{t('seed.title')}</h2>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          play();
        }}
      >
        <input
          data-testid="seed-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder={t('seed.placeholder')}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="min-w-0 flex-1 rounded-lg border border-muted/40 bg-bg px-3 py-2 font-mono text-sm"
        />
        <button
          type="submit"
          data-testid="seed-play"
          disabled={!parsed}
          className="rounded-lg bg-accent px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          {t('seed.play')}
        </button>
      </form>
      {invalid && (
        <p role="alert" className="text-sm text-red-600">
          {t('seed.invalid')}
        </p>
      )}
      <button
        type="button"
        disabled={!config}
        onClick={() => {
          if (!config) return;
          setText(formatSeedCode({ config, seed: randomSeed() }));
          setTouched(false);
        }}
        className="self-start text-sm text-accent underline-offset-2 hover:underline disabled:opacity-50"
      >
        {t('seed.generate')}
      </button>
      <p className="text-xs text-muted">{t('seed.hint')}</p>
    </section>
  );
}

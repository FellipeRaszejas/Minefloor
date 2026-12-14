/**
 * Preferências em estado reativo: quando o usuário muda algo, a tela atualiza
 * e os efeitos colaterais (tema no <html>, cores personalizadas, volumes de som) são aplicados.
 */
import { create } from 'zustand';
import { audio } from '../audio/audio';
import { loadPrefs, PALETTE_KEYS, savePrefs, type PaletteKey, type Prefs } from '../storage/prefs';

interface PrefsState {
  prefs: Prefs;
  update: (patch: Partial<Omit<Prefs, 'schemaVersion'>>) => void;
}

/** Variável CSS de cada cor da paleta personalizada. */
const PALETTE_VARS: Record<PaletteKey, string> = {
  bg: '--mf-bg',
  closed: '--mf-cell-closed',
  open: '--mf-cell-open',
  n1: '--mf-n1',
  n2: '--mf-n2',
  n3: '--mf-n3',
  n4: '--mf-n4',
  n5: '--mf-n5',
  n6: '--mf-n6',
  n7: '--mf-n7',
  n8: '--mf-n8',
};

/** Leva as preferências ao documento e ao motor de som. */
function apply(p: Prefs): void {
  const root = document.documentElement;
  root.dataset.theme = p.theme;
  root.dataset.scheme = p.numberScheme;
  // Paleta personalizada: vira estilo inline só quando o tema "custom" está ativo.
  for (const key of PALETTE_KEYS) {
    const value = p.theme === 'custom' ? p.customPalette[key] : undefined;
    if (value) root.style.setProperty(PALETTE_VARS[key], value);
    else root.style.removeProperty(PALETTE_VARS[key]);
  }
  audio.setVolumes({ music: p.musicVolume, sfx: p.sfxVolume, muted: p.muted });
}

const initial = loadPrefs();
apply(initial);

export const usePrefs = create<PrefsState>((set) => ({
  prefs: initial,
  update: (patch) => {
    const next = savePrefs(patch);
    apply(next);
    set({ prefs: next });
  },
}));

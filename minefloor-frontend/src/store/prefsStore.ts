/**
 * Preferências em estado reativo: quando o usuário muda algo, a tela atualiza
 * e os efeitos colaterais (tema no <html>, volumes de som) são aplicados.
 */
import { create } from 'zustand';
import { audio } from '../audio/audio';
import { loadPrefs, savePrefs, type Prefs } from '../storage/prefs';

interface PrefsState {
  prefs: Prefs;
  update: (patch: Partial<Omit<Prefs, 'schemaVersion'>>) => void;
}

/** Leva as preferências ao documento e ao motor de som. */
function apply(p: Prefs): void {
  const root = document.documentElement;
  root.dataset.theme = p.theme;
  root.dataset.scheme = p.numberScheme;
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

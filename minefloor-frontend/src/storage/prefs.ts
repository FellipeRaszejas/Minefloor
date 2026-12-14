/**
 * Preferências locais versionadas (kb/12-persistencia-local.md).
 * Todo dado salvo tem schemaVersion; mudanças de formato ganham uma migração aqui.
 */
import type { GameConfig } from '../engine';

export const LANGUAGES = ['pt-BR', 'en', 'es'] as const;
export type Language = (typeof LANGUAGES)[number];

export interface Prefs {
  schemaVersion: 2;
  language: Language | null;
  /** Inversão de botões: esquerdo marca bandeira, direito abre. */
  invertButtons: boolean;
  /** Modo canhoto: espelha a barra de ações no celular. */
  leftHanded: boolean;
  /** Última configuração usada no "Novo jogo". */
  lastConfig: GameConfig | null;
}

const KEY = 'mf:prefs';
const DEFAULTS: Prefs = {
  schemaVersion: 2,
  language: null,
  invertButtons: false,
  leftHanded: false,
  lastConfig: null,
};

type AnyPrefs = Partial<Omit<Prefs, 'schemaVersion'>> & { schemaVersion?: number };

/** v1 → v2: novos campos de controle e última configuração (valores padrão). */
function migrate(raw: AnyPrefs): Prefs {
  return { ...DEFAULTS, ...raw, schemaVersion: 2 };
}

export function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? migrate(JSON.parse(raw) as AnyPrefs) : { ...DEFAULTS };
  } catch {
    return { ...DEFAULTS };
  }
}

export function savePrefs(patch: Partial<Omit<Prefs, 'schemaVersion'>>): Prefs {
  const next = { ...loadPrefs(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // armazenamento cheio ou bloqueado: segue sem salvar
  }
  return next;
}

export function detectLanguage(): Language {
  const nav = (typeof navigator !== 'undefined' ? navigator.language : 'pt-BR').toLowerCase();
  if (nav.startsWith('es')) return 'es';
  if (nav.startsWith('en')) return 'en';
  return 'pt-BR';
}

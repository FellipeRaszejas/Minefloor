/**
 * Preferências locais versionadas (kb/12-persistencia-local.md).
 * schemaVersion 4: temas da loja (Natureza, Espaço, Hacker) e paleta personalizada.
 * Qualquer dado salvo passa por `migratePrefs`, que aceita versões antigas e corrige valores inválidos.
 */
import type { GameConfig } from '../engine';

export const LANGUAGES = ['pt-BR', 'en', 'es'] as const;
export type Language = (typeof LANGUAGES)[number];

/** Temas gratuitos: classic…contrast. Natureza, Espaço, Hacker e Personalizado são da loja. */
export const THEMES = [
  'classic',
  'neon',
  'glass',
  'pastel',
  'flat',
  'contrast',
  'nature',
  'space',
  'hacker',
  'custom',
] as const;
export type ThemeId = (typeof THEMES)[number];

export const NUMBER_SCHEMES = ['default', 'vivid', 'ocean', 'mono'] as const;
export type NumberScheme = (typeof NUMBER_SCHEMES)[number];

export const FLAG_SKINS = ['classic', 'skull', 'warning', 'star', 'pin', 'target'] as const;
export type FlagSkin = (typeof FLAG_SKINS)[number];

export const BOMB_SKINS = ['mine', 'dynamite', 'clock', 'creeper', 'meteor', 'naval'] as const;
export type BombSkin = (typeof BOMB_SKINS)[number];

/** Como o número aparece: dígito, dominó (pontos) ou fundo com padrão geométrico. */
export const NUMBER_STYLES = ['digits', 'domino', 'pattern'] as const;
export type NumberStyle = (typeof NUMBER_STYLES)[number];

export const KEY_ACTIONS = ['restart', 'flagTool', 'zen', 'mute', 'menu'] as const;
export type KeyAction = (typeof KEY_ACTIONS)[number];
export type KeyMap = Record<KeyAction, string>;

/** Cores que o jogador pode escolher no tema Personalizado (Sprint 6). */
export const PALETTE_KEYS = ['bg', 'closed', 'open', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8'] as const;
export type PaletteKey = (typeof PALETTE_KEYS)[number];
export type CustomPalette = Partial<Record<PaletteKey, string>>;

export const DEFAULT_KEYS: KeyMap = { restart: 'r', flagTool: 'f', zen: 'z', mute: 'm', menu: 'escape' };

export interface Prefs {
  schemaVersion: 4;
  language: Language | null;
  invertButtons: boolean;
  leftHanded: boolean;
  lastConfig: GameConfig | null;
  theme: ThemeId;
  numberScheme: NumberScheme;
  flagSkin: FlagSkin;
  bombSkin: BombSkin;
  numberStyle: NumberStyle;
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  haptics: boolean;
  parallax: boolean;
  keys: KeyMap;
  customPalette: CustomPalette;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function oneOf<T extends string>(v: unknown, options: readonly T[], fallback: T): T {
  return typeof v === 'string' && (options as readonly string[]).includes(v) ? (v as T) : fallback;
}

function flag(v: unknown, fallback: boolean): boolean {
  return typeof v === 'boolean' ? v : fallback;
}

function level(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback;
}

function isConfig(v: unknown): v is GameConfig {
  return (
    isObj(v) &&
    typeof v.width === 'number' &&
    typeof v.height === 'number' &&
    typeof v.difficulty === 'number' &&
    typeof v.mode === 'string'
  );
}

/** Só aceita cores no formato #rrggbb e só para as chaves conhecidas. */
function palette(v: unknown): CustomPalette {
  const out: CustomPalette = {};
  if (!isObj(v)) return out;
  for (const key of PALETTE_KEYS) {
    const c = v[key];
    if (typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c)) out[key] = c.toLowerCase();
  }
  return out;
}

/**
 * Converte qualquer dado salvo (de qualquer versão) para o formato atual.
 * Função pura: não lê nem grava nada, por isso é testada em src/storage/prefs.test.ts.
 */
export function migratePrefs(raw: unknown): Prefs {
  const r = isObj(raw) ? raw : {};
  const keysIn = isObj(r.keys) ? r.keys : {};
  const keys: KeyMap = { ...DEFAULT_KEYS };
  for (const action of KEY_ACTIONS) {
    const v = keysIn[action];
    if (typeof v === 'string' && v.length > 0) keys[action] = v.toLowerCase();
  }
  return {
    schemaVersion: 4,
    language:
      typeof r.language === 'string' && (LANGUAGES as readonly string[]).includes(r.language)
        ? (r.language as Language)
        : null,
    invertButtons: flag(r.invertButtons, false),
    leftHanded: flag(r.leftHanded, false),
    lastConfig: isConfig(r.lastConfig) ? r.lastConfig : null,
    theme: oneOf(r.theme, THEMES, 'classic'),
    numberScheme: oneOf(r.numberScheme, NUMBER_SCHEMES, 'default'),
    flagSkin: oneOf(r.flagSkin, FLAG_SKINS, 'classic'),
    bombSkin: oneOf(r.bombSkin, BOMB_SKINS, 'mine'),
    numberStyle: oneOf(r.numberStyle, NUMBER_STYLES, 'digits'),
    musicVolume: level(r.musicVolume, 0.4),
    sfxVolume: level(r.sfxVolume, 0.7),
    muted: flag(r.muted, false),
    haptics: flag(r.haptics, true),
    parallax: flag(r.parallax, true),
    keys,
    customPalette: palette(r.customPalette),
  };
}

const KEY = 'mf:prefs';

export function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    return migratePrefs(raw ? JSON.parse(raw) : {});
  } catch {
    return migratePrefs({});
  }
}

export function savePrefs(patch: Partial<Omit<Prefs, 'schemaVersion'>>): Prefs {
  const next = migratePrefs({ ...loadPrefs(), ...patch });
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

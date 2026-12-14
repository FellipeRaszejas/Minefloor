/** Configuração de partida e código de seed compartilhável. */

export type Difficulty = 1 | 2 | 3 | 4;
export type ModeCode = 'CL' | 'TA';

/** RF02 — densidade de bombas por dificuldade. */
export const DENSITY: Record<Difficulty, number> = {
  1: 0.12,
  2: 0.16,
  3: 0.21,
  4: 0.25,
};

export const DIFFICULTY_KEYS: Record<Difficulty, string> = {
  1: 'easy',
  2: 'medium',
  3: 'hard',
  4: 'extreme',
};

export interface GameConfig {
  width: number;
  height: number;
  difficulty: Difficulty;
  mode: ModeCode;
}

export const PRESETS = {
  small: { width: 9, height: 9 },
  medium: { width: 16, height: 16 },
  large: { width: 30, height: 16 },
} as const;

export const LIMITS = {
  min: 5,
  maxDesktop: 100,
  /** D10 — limite de células no celular (cortar para 1250 se travar). */
  maxMobileCells: 2500,
} as const;

/**
 * Quantidade de bombas. Reserva 9 células para a área segura do primeiro clique.
 * Math.round em Java e JS dá o mesmo resultado para números positivos.
 */
export function mineCountFor(width: number, height: number, difficulty: Difficulty): number {
  const cells = width * height;
  return Math.max(1, Math.min(cells - 9, Math.round(cells * DENSITY[difficulty])));
}

const CODE_RE = /^S(\d{1,3})x(\d{1,3})-D([1-4])-(CL|TA)-([A-Za-z0-9]{1,32})$/;

export interface SeedCode {
  config: GameConfig;
  seed: string;
}

export function formatSeedCode({ config, seed }: SeedCode): string {
  return `S${config.width}x${config.height}-D${config.difficulty}-${config.mode}-${seed}`;
}

export function parseSeedCode(code: string): SeedCode | null {
  const m = CODE_RE.exec(code.trim());
  if (!m) return null;
  const width = Number(m[1]);
  const height = Number(m[2]);
  if (width < LIMITS.min || height < LIMITS.min || width > LIMITS.maxDesktop || height > LIMITS.maxDesktop) {
    return null;
  }
  return {
    config: { width, height, difficulty: Number(m[3]) as Difficulty, mode: m[4] as ModeCode },
    seed: m[5],
  };
}

/** D15 — configuração fixa do Desafio Diário. */
export const DAILY_CONFIG: GameConfig = { width: 16, height: 16, difficulty: 2, mode: 'CL' };

/** Data UTC no formato AAAA-MM-DD. */
export function utcDate(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function dailySeedCode(isoDate: string): string {
  return formatSeedCode({ config: DAILY_CONFIG, seed: `d${isoDate.replaceAll('-', '')}` });
}

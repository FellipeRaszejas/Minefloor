/**
 * Gerador de números pseudoaleatórios determinístico.
 *
 * Especificação (precisa ser idêntica em Java — minefloor-backend/.../engine/Prng.java):
 *  - hash32(texto, semente) = 32 bits baixos do cyrb53, iterando unidades UTF-16 (charCodeAt).
 *  - Estado do sfc32 = [hash32(seed,0), hash32(seed,1), hash32(seed,2), hash32(seed,3)].
 *  - Descarta as 15 primeiras saídas.
 *  - nextInt(n) = floor(uint32 * n / 2^32).
 *
 * Validado pelos vetores em shared/fixtures/prng.json.
 */

export function cyrb53(str: string, seed = 0): number {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/** 32 bits baixos do cyrb53. */
export function hash32(str: string, seed = 0): number {
  return cyrb53(str, seed) % 4294967296;
}

export const WARMUP = 15;

export class Rng {
  private a: number;
  private b: number;
  private c: number;
  private d: number;

  constructor(seed: string) {
    this.a = hash32(seed, 0) | 0;
    this.b = hash32(seed, 1) | 0;
    this.c = hash32(seed, 2) | 0;
    this.d = hash32(seed, 3) | 0;
    for (let i = 0; i < WARMUP; i++) this.nextUint32();
  }

  /** sfc32 — inteiro sem sinal de 32 bits. */
  nextUint32(): number {
    const t = (((this.a + this.b) | 0) + this.d) | 0;
    this.d = (this.d + 1) | 0;
    this.a = this.b ^ (this.b >>> 9);
    this.b = (this.c + (this.c << 3)) | 0;
    this.c = (this.c << 21) | (this.c >>> 11);
    this.c = (this.c + t) | 0;
    return t >>> 0;
  }

  /** Inteiro uniforme em [0, n). n precisa ser < 2^21 para a conta ser exata. */
  nextInt(n: number): number {
    return Math.floor((this.nextUint32() * n) / 4294967296);
  }
}

/** Semente aleatória para partidas livres (não precisa ser reproduzível entre linguagens). */
export function randomSeed(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => (b % 36).toString(36)).join('');
}

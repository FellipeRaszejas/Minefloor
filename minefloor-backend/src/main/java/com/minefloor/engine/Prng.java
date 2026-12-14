package com.minefloor.engine;

/**
 * Gerador pseudoaleatório determinístico. Espelho exato de minefloor-frontend/src/engine/prng.ts.
 *
 * <ul>
 *   <li>hash32(texto, semente) = 32 bits baixos do cyrb53, iterando unidades UTF-16.</li>
 *   <li>Estado do sfc32 = hash32(seed, 0..3).</li>
 *   <li>Descarta as 15 primeiras saídas.</li>
 *   <li>nextInt(n) = floor(uint32 * n / 2^32).</li>
 * </ul>
 * Validado por shared/fixtures/prng.json.
 */
public final class Prng {

	public static final int WARMUP = 15;

	private int a;
	private int b;
	private int c;
	private int d;

	public Prng(String seed) {
		a = (int) hash32(seed, 0);
		b = (int) hash32(seed, 1);
		c = (int) hash32(seed, 2);
		d = (int) hash32(seed, 3);
		for (int i = 0; i < WARMUP; i++) {
			nextUint32();
		}
	}

	/** 32 bits baixos do cyrb53, como inteiro sem sinal. */
	public static long hash32(String str, int seed) {
		int h1 = 0xdeadbeef ^ seed;
		int h2 = 0x41c6ce57 ^ seed;
		for (int i = 0; i < str.length(); i++) {
			int ch = str.charAt(i);
			h1 = (h1 ^ ch) * (int) 2654435761L;
			h2 = (h2 ^ ch) * 1597334677;
		}
		h1 = (h1 ^ (h1 >>> 16)) * (int) 2246822507L;
		h1 ^= (h2 ^ (h2 >>> 13)) * (int) 3266489909L;
		return h1 & 0xFFFFFFFFL;
	}

	/** sfc32 — inteiro sem sinal de 32 bits. */
	public long nextUint32() {
		int t = a + b + d;
		d = d + 1;
		a = b ^ (b >>> 9);
		b = c + (c << 3);
		c = (c << 21) | (c >>> 11);
		c = c + t;
		return t & 0xFFFFFFFFL;
	}

	/** Inteiro uniforme em [0, n). */
	public int nextInt(int n) {
		return (int) ((nextUint32() * n) >>> 32);
	}
}

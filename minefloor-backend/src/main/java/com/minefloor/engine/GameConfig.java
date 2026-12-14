package com.minefloor.engine;

/**
 * Configuração de partida. Espelho de minefloor-frontend/src/engine/config.ts.
 *
 * @param difficulty 1 Fácil, 2 Médio, 3 Difícil, 4 Extremo
 * @param mode       CL (Clássico) ou TA (Contra o Tempo)
 */
public record GameConfig(int width, int height, int difficulty, String mode) {

	public static final int MIN_SIZE = 5;
	public static final int MAX_SIZE = 100;
	private static final double[] DENSITY = { 0, 0.12, 0.16, 0.21, 0.25 };

	/** D15 — configuração fixa do Desafio Diário. */
	public static final GameConfig DAILY = new GameConfig(16, 16, 2, "CL");

	public GameConfig {
		if (width < MIN_SIZE || height < MIN_SIZE || width > MAX_SIZE || height > MAX_SIZE) {
			throw new IllegalArgumentException("Tamanho fora dos limites: " + width + "x" + height);
		}
		if (difficulty < 1 || difficulty > 4) {
			throw new IllegalArgumentException("Dificuldade inválida: " + difficulty);
		}
		if (!"CL".equals(mode) && !"TA".equals(mode)) {
			throw new IllegalArgumentException("Modo inválido: " + mode);
		}
	}

	/** Bombas = round(células × densidade), reservando 9 células para a área segura. */
	public int mineCount() {
		int cells = width * height;
		long byDensity = Math.round(cells * DENSITY[difficulty]);
		return (int) Math.max(1, Math.min(cells - 9, byDensity));
	}
}

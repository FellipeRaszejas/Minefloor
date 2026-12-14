package com.minefloor.engine;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Geração de mapa por seed. Espelho de generateSeeded/placeMines em minefloor-frontend/src/engine.
 * 1) sorteia a célula inicial; 2) exclui ela e as vizinhas; 3) Fisher–Yates parcial nas candidatas.
 * Validado por shared/fixtures/boards.json.
 */
public final class SeededGenerator {

	private SeededGenerator() {
	}

	public record Result(SquareGrid grid, int startCell, byte[] mines, byte[] adjacent) {

		public List<Integer> mineCells() {
			List<Integer> out = new ArrayList<>();
			for (int i = 0; i < mines.length; i++) {
				if (mines[i] > 0) {
					out.add(i);
				}
			}
			return out;
		}
	}

	public static Result generate(SeedCode code) {
		GameConfig config = code.config();
		SquareGrid grid = new SquareGrid(config.width(), config.height());
		Prng rng = new Prng(code.seed());
		int startCell = rng.nextInt(grid.cellCount());

		Set<Integer> excluded = new HashSet<>();
		excluded.add(startCell);
		for (int nb : grid.neighbors(startCell)) {
			excluded.add(nb);
		}

		int[] candidates = new int[grid.cellCount() - excluded.size()];
		int k = 0;
		for (int i = 0; i < grid.cellCount(); i++) {
			if (!excluded.contains(i)) {
				candidates[k++] = i;
			}
		}

		int mineCount = config.mineCount();
		if (mineCount > candidates.length) {
			throw new IllegalArgumentException("Bombas demais para o espaço livre");
		}
		byte[] mines = new byte[grid.cellCount()];
		for (int i = 0; i < mineCount; i++) {
			int j = i + rng.nextInt(candidates.length - i);
			int tmp = candidates[i];
			candidates[i] = candidates[j];
			candidates[j] = tmp;
			mines[candidates[i]] = 1;
		}

		byte[] adjacent = new byte[grid.cellCount()];
		for (int i = 0; i < grid.cellCount(); i++) {
			int sum = 0;
			for (int nb : grid.neighbors(i)) {
				sum += mines[nb];
			}
			adjacent[i] = (byte) sum;
		}
		return new Result(grid, startCell, mines, adjacent);
	}
}

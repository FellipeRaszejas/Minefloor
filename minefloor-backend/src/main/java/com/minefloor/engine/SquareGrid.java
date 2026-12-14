package com.minefloor.engine;

import java.util.Arrays;

/** Grade quadrada com 8 vizinhos. Espelho de SquareGrid em minefloor-frontend/src/engine/topology.ts. */
public final class SquareGrid {

	private final int width;
	private final int height;

	public SquareGrid(int width, int height) {
		if (width < 1 || height < 1) {
			throw new IllegalArgumentException("Tamanho inválido: " + width + "x" + height);
		}
		this.width = width;
		this.height = height;
	}

	public int width() {
		return width;
	}

	public int height() {
		return height;
	}

	public int cellCount() {
		return width * height;
	}

	/** Vizinhos em ordem crescente de id. */
	public int[] neighbors(int cell) {
		int x = cell % width;
		int y = cell / width;
		int[] out = new int[8];
		int n = 0;
		for (int dy = -1; dy <= 1; dy++) {
			int ny = y + dy;
			if (ny < 0 || ny >= height) {
				continue;
			}
			for (int dx = -1; dx <= 1; dx++) {
				if (dx == 0 && dy == 0) {
					continue;
				}
				int nx = x + dx;
				if (nx < 0 || nx >= width) {
					continue;
				}
				out[n++] = ny * width + nx;
			}
		}
		return Arrays.copyOf(out, n);
	}
}

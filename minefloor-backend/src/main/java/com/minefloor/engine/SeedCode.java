package com.minefloor.engine;

import java.time.LocalDate;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Código de seed compartilhável, ex.: {@code S16x16-D2-CL-ab3f9k}. Espelho de config.ts. */
public record SeedCode(GameConfig config, String seed) {

	private static final Pattern CODE = Pattern.compile("^S(\\d{1,3})x(\\d{1,3})-D([1-4])-(CL|TA)-([A-Za-z0-9]{1,32})$");

	public String format() {
		return "S" + config.width() + "x" + config.height() + "-D" + config.difficulty() + "-" + config.mode() + "-" + seed;
	}

	public static Optional<SeedCode> parse(String code) {
		Matcher m = CODE.matcher(code.trim());
		if (!m.matches()) {
			return Optional.empty();
		}
		try {
			GameConfig config = new GameConfig(Integer.parseInt(m.group(1)), Integer.parseInt(m.group(2)),
					Integer.parseInt(m.group(3)), m.group(4));
			return Optional.of(new SeedCode(config, m.group(5)));
		}
		catch (IllegalArgumentException e) {
			return Optional.empty();
		}
	}

	/** D15 — código do Desafio Diário: S16x16-D2-CL-dAAAAMMDD. */
	public static SeedCode daily(LocalDate utcDate) {
		return new SeedCode(GameConfig.DAILY, "d" + utcDate.toString().replace("-", ""));
	}
}

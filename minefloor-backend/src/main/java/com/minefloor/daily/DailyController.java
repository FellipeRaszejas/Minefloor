package com.minefloor.daily;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;

import com.minefloor.engine.GameConfig;
import com.minefloor.engine.SeedCode;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Desafio Diário: um mapa por dia (data UTC), igual para todos (D12, D15). */
@RestController
@RequestMapping("/api/daily")
public class DailyController {

	public record ConfigDto(int width, int height, int difficulty, String mode) {

		static ConfigDto of(GameConfig c) {
			return new ConfigDto(c.width(), c.height(), c.difficulty(), c.mode());
		}
	}

	public record DailyDto(String date, String seedCode, ConfigDto config) {
	}

	private final Clock clock;

	public DailyController(Clock clock) {
		this.clock = clock;
	}

	@GetMapping
	public DailyDto today() {
		LocalDate date = LocalDate.now(clock.withZone(ZoneOffset.UTC));
		SeedCode code = SeedCode.daily(date);
		return new DailyDto(date.toString(), code.format(), ConfigDto.of(code.config()));
	}
}

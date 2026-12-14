package com.minefloor.system;

import java.time.Clock;
import java.time.Instant;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Saúde da API e hora oficial do servidor. */
@RestController
@RequestMapping("/api")
public class SystemController {

	public record HealthDto(String status, String phase) {
	}

	public record TimeDto(long epochMs, String iso) {
	}

	private final Clock clock;

	public SystemController(Clock clock) {
		this.clock = clock;
	}

	@GetMapping("/health")
	public HealthDto health() {
		return new HealthDto("UP", "A");
	}

	@GetMapping("/time")
	public TimeDto time() {
		Instant now = clock.instant();
		return new TimeDto(now.toEpochMilli(), now.toString());
	}
}

package com.minefloor;

import java.time.Clock;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class MinefloorApplication {

	public static void main(String[] args) {
		SpringApplication.run(MinefloorApplication.class, args);
	}

	/** Relógio oficial em UTC; nos testes é trocado por um relógio fixo. */
	@Bean
	Clock clock() {
		return Clock.systemUTC();
	}
}

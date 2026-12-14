package com.minefloor;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.test.web.servlet.MockMvc;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Sobe o contexto completo da API (sem abrir porta), com relógio fixo. */
@SpringBootTest
@AutoConfigureMockMvc
class ApiEndpointsTest {

	/** 23:30 UTC de 14/12 — no Brasil ainda é 14/12, mas em Tóquio já é 15/12. O diário segue o UTC. */
	static final Instant NOW = Instant.parse("2026-12-14T23:30:00Z");

	@TestConfiguration
	static class FixedClock {

		@Bean
		@Primary
		Clock fixedClock() {
			return Clock.fixed(NOW, ZoneOffset.UTC);
		}
	}

	@Autowired
	MockMvc mvc;

	private JsonNode getJson(String path) throws Exception {
		String body = mvc.perform(get(path)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
		return JsonMapper.builder().build().readTree(body);
	}

	@Test
	void health() throws Exception {
		assertEquals("UP", getJson("/api/health").get("status").asString());
	}

	@Test
	void time() throws Exception {
		JsonNode body = getJson("/api/time");
		assertEquals(NOW.toEpochMilli(), body.get("epochMs").asLong());
		assertEquals("2026-12-14T23:30:00Z", body.get("iso").asString());
	}

	@Test
	void daily() throws Exception {
		JsonNode body = getJson("/api/daily");
		assertEquals("2026-12-14", body.get("date").asString());
		assertEquals("S16x16-D2-CL-d20261214", body.get("seedCode").asString());
		assertEquals(16, body.get("config").get("width").asInt());
		assertEquals(2, body.get("config").get("difficulty").asInt());
		assertEquals("CL", body.get("config").get("mode").asString());
	}

	@Test
	void swaggerDocs() throws Exception {
		mvc.perform(get("/api/docs/openapi")).andExpect(status().isOk());
	}
}

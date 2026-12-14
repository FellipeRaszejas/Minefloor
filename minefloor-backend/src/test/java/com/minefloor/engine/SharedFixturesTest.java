package com.minefloor.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Path;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.TestFactory;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Garante que o motor Java gera exatamente o mesmo que o motor TypeScript.
 * Os vetores ficam em shared/fixtures e são lidos também pelos testes do front.
 */
class SharedFixturesTest {

	private static final Path FIXTURES = Path.of("..", "shared", "fixtures");
	private static final JsonMapper JSON = JsonMapper.builder().build();

	private static JsonNode load(String name) {
		return JSON.readTree(FIXTURES.resolve(name).toFile());
	}

	private static List<Long> longs(JsonNode array) {
		List<Long> out = new ArrayList<>();
		array.forEach(n -> out.add(n.asLong()));
		return out;
	}

	@TestFactory
	Stream<DynamicTest> prng() {
		List<DynamicTest> tests = new ArrayList<>();
		for (JsonNode v : load("prng.json")) {
			String seed = v.get("seed").asString();
			tests.add(DynamicTest.dynamicTest("seed \"" + seed + "\"", () -> {
				List<Long> hashes = new ArrayList<>();
				for (int s = 0; s < 4; s++) {
					hashes.add(Prng.hash32(seed, s));
				}
				assertEquals(longs(v.get("hash32")), hashes, "hash32");

				Prng a = new Prng(seed);
				List<Long> u = new ArrayList<>();
				for (int i = 0; i < 10; i++) {
					u.add(a.nextUint32());
				}
				assertEquals(longs(v.get("uint32")), u, "uint32");

				Prng b = new Prng(seed);
				List<Long> ints = new ArrayList<>();
				for (int i = 0; i < 10; i++) {
					ints.add((long) b.nextInt(1000));
				}
				assertEquals(longs(v.get("int1000")), ints, "int1000");
			}));
		}
		return tests.stream();
	}

	@TestFactory
	Stream<DynamicTest> boards() {
		List<DynamicTest> tests = new ArrayList<>();
		for (JsonNode v : load("boards.json")) {
			String code = v.get("code").asString();
			tests.add(DynamicTest.dynamicTest(code, () -> {
				SeedCode parsed = SeedCode.parse(code).orElseThrow();
				assertEquals(code, parsed.format());
				SeededGenerator.Result r = SeededGenerator.generate(parsed);
				assertEquals(v.get("startCell").asInt(), r.startCell(), "startCell");

				List<Long> mines = new ArrayList<>();
				r.mineCells().forEach(i -> mines.add((long) i));
				assertEquals(longs(v.get("mineCells")), mines, "mineCells");

				long checksum = 0;
				for (int i = 0; i < r.adjacent().length; i++) {
					checksum += (long) (i + 1) * r.adjacent()[i];
				}
				assertEquals(v.get("adjacentChecksum").asLong(), checksum, "adjacentChecksum");

				assertEquals(0, r.mines()[r.startCell()]);
				for (int nb : r.grid().neighbors(r.startCell())) {
					assertEquals(0, r.mines()[nb], "vizinha da célula inicial com bomba");
				}
			}));
		}
		return tests.stream();
	}

	@TestFactory
	Stream<DynamicTest> daily() {
		List<DynamicTest> tests = new ArrayList<>();
		for (JsonNode v : load("daily.json")) {
			String date = v.get("date").asString();
			tests.add(DynamicTest.dynamicTest(date, () -> assertEquals(v.get("code").asString(),
					SeedCode.daily(LocalDate.parse(date)).format())));
		}
		return tests.stream();
	}

	@org.junit.jupiter.api.Test
	void rejectsInvalidCodes() {
		assertTrue(SeedCode.parse("S4x4-D1-CL-a").isEmpty());
		assertTrue(SeedCode.parse("S9x9-D5-CL-a").isEmpty());
		assertTrue(SeedCode.parse("S101x9-D1-CL-a").isEmpty());
		assertTrue(SeedCode.parse("lixo").isEmpty());
	}
}

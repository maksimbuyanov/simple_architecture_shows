import { describe, expect, it } from "vitest";

import { EmptyQueryRegistry } from "../EmptyQueryRegistry";

describe("EmptyQueryRegistry", () => {
	it("не скипает запрос, пока не зарегистрирован ни один пустой", () => {
		const registry = EmptyQueryRegistry.create();

		expect(registry.shouldSkip("4к")).toBe(false);
		expect(registry.shouldSkip("murder")).toBe(false);
	});

	it("скипает тот же запрос после пустого результата (доп 4)", () => {
		const registry = EmptyQueryRegistry.create();

		registry.registerEmpty("4к");

		expect(registry.shouldSkip("4к")).toBe(true);
	});

	it("скипает уточнение пустого запроса (доп 3)", () => {
		const registry = EmptyQueryRegistry.create();

		registry.registerEmpty("4к");

		expect(registry.shouldSkip("4кк")).toBe(true);
		expect(registry.shouldSkip("4ккк")).toBe(true);
	});

	it("скипает возврат удалением к уже пустым запросам цепочки (доп 4)", () => {
		const registry = EmptyQueryRegistry.create();

		// печатали 4к → 4кк → 4ккк, пусто зарегистрировалось только на "4к"
		registry.registerEmpty("4к");

		// удаляем обратно
		expect(registry.shouldSkip("4кк")).toBe(true);
		expect(registry.shouldSkip("4к")).toBe(true);
	});

	it("не скипает укороченный запрос — он может дать результаты", () => {
		const registry = EmptyQueryRegistry.create();

		registry.registerEmpty("4кк");

		expect(registry.shouldSkip("4к")).toBe(false);
		expect(registry.shouldSkip("4")).toBe(false);
	});

	it("не скипает запрос из другой ветки", () => {
		const registry = EmptyQueryRegistry.create();

		registry.registerEmpty("пикапппе");

		expect(registry.shouldSkip("березерево")).toBe(false);
	});

	it("запоминает только последний пустой запрос — ветки затирают друг друга", () => {
		const registry = EmptyQueryRegistry.create();

		registry.registerEmpty("4к");
		registry.registerEmpty("бере");

		expect(registry.shouldSkip("березерево")).toBe(true);
		// осознанный трейдофф: старая ветка забыта
		expect(registry.shouldSkip("4кк")).toBe(false);
	});

	it("clear стирает память о пустой ветке", () => {
		const registry = EmptyQueryRegistry.create();

		registry.registerEmpty("4к");
		expect(registry.shouldSkip("4кк")).toBe(true);

		registry.clear();

		expect(registry.shouldSkip("4кк")).toBe(false);
		expect(registry.shouldSkip("4к")).toBe(false);
	});

	it("нормализует регистр и пробелы по краям", () => {
		const registry = EmptyQueryRegistry.create();

		registry.registerEmpty("  Murder ");

		expect(registry.shouldSkip("murder")).toBe(true);
		expect(registry.shouldSkip("MURDERS")).toBe(true);
		expect(registry.shouldSkip("  murders  ")).toBe(true);
	});

	it("игнорирует пустой запрос при регистрации", () => {
		const registry = EmptyQueryRegistry.create();

		registry.registerEmpty("");
		registry.registerEmpty("   ");

		expect(registry.shouldSkip("a")).toBe(false);
	});

	it("никогда не скипает пустой запрос", () => {
		const registry = EmptyQueryRegistry.create();

		registry.registerEmpty("4к");

		expect(registry.shouldSkip("")).toBe(false);
		expect(registry.shouldSkip("   ")).toBe(false);
	});
});

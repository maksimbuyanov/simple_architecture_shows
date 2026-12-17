import { describe, expect, it } from "vitest";

import { createGenreMap } from "../createGenreMap";

describe("createGenreMap", () => {
	it("создаёт снятые отметки для переданных жанров", () => {
		expect([...createGenreMap(["Drama", "Comedy"]).entries()]).toEqual([
			["Drama", false],
			["Comedy", false],
		]);
	});
});

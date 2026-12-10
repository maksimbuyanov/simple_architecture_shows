// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";

import type { FlagRecord } from "../flags-repository";
import { getFlagRecord, putFlagRecord } from "../flags-repository";

const record: FlagRecord = {
	name: "test.cardStyle",
	values: { authenticated: "poster", guest: "classic" },
};

describe("flagsRepository", () => {
	it("сохраняет и читает значения по аудиториям", async () => {
		await putFlagRecord(record);

		await expect(getFlagRecord(record.name)).resolves.toEqual(record);
	});

	it("возвращает null для неизвестного флага", async () => {
		await expect(getFlagRecord("unknown.flag")).resolves.toBeNull();
	});
});

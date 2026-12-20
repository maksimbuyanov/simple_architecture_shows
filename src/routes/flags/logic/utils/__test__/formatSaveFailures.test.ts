import { describe, expect, it } from "vitest";

import { formatSaveFailures } from "../formatSaveFailures";

describe("formatSaveFailures", () => {
	it("показывает флаг, аудиторию и причину ошибки", () => {
		const message = formatSaveFailures([
			{
				change: {
					name: "shows.cardStyle",
					group: "guest",
					value: "poster",
				},
				error: new Error("boom"),
			},
		]);

		expect(message).toBe("shows.cardStyle (Гости): boom");
	});
});

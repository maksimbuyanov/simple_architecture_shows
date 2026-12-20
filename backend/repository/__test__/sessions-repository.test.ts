// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";

import {
	deleteCurrentSession,
	getCurrentSession,
	putCurrentSession,
	type SessionRecord,
} from "../sessions-repository";

const session: SessionRecord = {
	id: "session-1",
	user: { email: "user@example.com" },
	expiresAt: 1000,
};

beforeEach(async () => {
	await deleteCurrentSession();
});

describe("sessionsRepository", () => {
	it("сохраняет и читает текущую сессию", async () => {
		await putCurrentSession(session);

		await expect(getCurrentSession()).resolves.toEqual(session);
	});

	it("заменяет текущую сессию новой", async () => {
		await putCurrentSession(session);
		const next: SessionRecord = {
			...session,
			id: "session-2",
			user: { email: "other@example.com" },
		};

		await putCurrentSession(next);

		await expect(getCurrentSession()).resolves.toEqual(next);
	});

	it("удаляет сессию", async () => {
		await putCurrentSession(session);

		await deleteCurrentSession();

		await expect(getCurrentSession()).resolves.toBeNull();
	});
});

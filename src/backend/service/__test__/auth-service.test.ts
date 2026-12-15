import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getCurrentSession } from "~/backend/repository/sessions-repository";

import {
	getCurrentUser,
	login,
	logout,
	normalizeEmail,
	resetSession,
	restore,
	SESSION_TTL_MS,
} from "../auth-service";

beforeEach(async () => {
	await resetSession();
});

afterEach(() => {
	vi.useRealTimers();
});

describe("authService", () => {
	it("логин нормализует email и открывает сессию с id", async () => {
		const result = await login({ email: "  User@Example.COM " });

		expect(result.user).toEqual({ email: "user@example.com" });
		expect(result.sessionId).toEqual(expect.any(String));
		expect(result.sessionId.length).toBeGreaterThan(0);
		expect(await getCurrentUser()).toEqual({ email: "user@example.com" });
	});

	it("сохраняет сессию в IndexedDB, чтобы она пережила перезапуск SW", async () => {
		const { sessionId } = await login({ email: "user@example.com" });

		await expect(getCurrentSession()).resolves.toMatchObject({
			id: sessionId,
			user: { email: "user@example.com" },
		});
	});

	it("restore по id активной сессии возвращает пользователя", async () => {
		const { sessionId } = await login({ email: "user@example.com" });

		await expect(restore({ sessionId })).resolves.toEqual({
			email: "user@example.com",
		});
	});

	it("restore с чужим id отвечает UNAUTHORIZED", async () => {
		await login({ email: "user@example.com" });

		await expect(restore({ sessionId: "unknown" })).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
	});

	it("restore после истечения TTL отвечает UNAUTHORIZED и закрывает сессию", async () => {
		vi.useFakeTimers({ toFake: ["Date"] });
		vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
		const { sessionId } = await login({ email: "user@example.com" });

		vi.setSystemTime(new Date(Date.now() + SESSION_TTL_MS + 1));

		await expect(restore({ sessionId })).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
		expect(await getCurrentUser()).toBeNull();
	});

	it("logout закрывает указанную сессию", async () => {
		const { sessionId } = await login({ email: "user@example.com" });

		await logout({ sessionId });

		expect(await getCurrentUser()).toBeNull();
		await expect(restore({ sessionId })).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
	});

	it("logout старым id не закрывает новую сессию", async () => {
		const first = await login({ email: "first@example.com" });
		const second = await login({ email: "second@example.com" });

		await logout({ sessionId: first.sessionId });

		await expect(restore({ sessionId: second.sessionId })).resolves.toEqual({
			email: "second@example.com",
		});
	});

	it("повторный вход заменяет сессию", async () => {
		const first = await login({ email: "first@example.com" });
		const second = await login({ email: "second@example.com" });

		expect(second.sessionId).not.toBe(first.sessionId);
		await expect(restore({ sessionId: first.sessionId })).rejects.toMatchObject(
			{ code: "UNAUTHORIZED" },
		);
	});

	it("отклоняет некорректный email как BAD_REQUEST", async () => {
		await expect(login({ email: "  " })).rejects.toMatchObject({
			code: "BAD_REQUEST",
		});
		await expect(login({ email: "not-an-email" })).rejects.toMatchObject({
			code: "BAD_REQUEST",
		});
		expect(await getCurrentUser()).toBeNull();
	});

	it("normalizeEmail убирает пробелы и приводит к нижнему регистру", () => {
		expect(normalizeEmail("  User@Example.COM ")).toBe("user@example.com");
	});
});

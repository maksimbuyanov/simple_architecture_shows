import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
	ADMIN_EMAIL,
	IS_ADMIN_FLAG,
	SHOWS_CARD_STYLE_FLAG,
	SHOWS_FAVORITES_OPTIMISTIC_FLAG,
} from "~/backend/contract/feature-flags";
import type { FlagRecord } from "~/backend/repository/flags-repository";

import { login, resetSession } from "../auth-service";
import { getFlagSettings, listFlags, setFlag } from "../feature-flags-service";

const { flagsStore } = vi.hoisted(() => ({
	flagsStore: new Map<string, FlagRecord>(),
}));

vi.mock("~/backend/repository/flags-repository", () => ({
	getFlagRecord: vi.fn(async (name: string) => flagsStore.get(name) ?? null),
	putFlagRecord: vi.fn(async (record: FlagRecord) => {
		flagsStore.set(record.name, record);
	}),
}));

const FLAG = SHOWS_CARD_STYLE_FLAG;
const OPTIMISTIC_FLAG = SHOWS_FAVORITES_OPTIMISTIC_FLAG;

beforeEach(async () => {
	flagsStore.clear();
	await resetSession();
});

describe("listFlags", () => {
	it("гостю отдаёт только имя и значение без options", async () => {
		const flags = await listFlags();

		expect(flags).toEqual([
			{ name: FLAG, value: "classic" },
			{ name: OPTIMISTIC_FLAG, value: "off" },
		]);
	});

	it("авторизованному добавляет вычисляемый admin.isAdmin", async () => {
		await login({ email: "user@example.com" });

		const flags = await listFlags();

		expect(flags).toEqual([
			{ name: FLAG, value: "classic" },
			{ name: OPTIMISTIC_FLAG, value: "off" },
			{ name: IS_ADMIN_FLAG, value: false },
		]);
	});

	it("админу admin.isAdmin = true", async () => {
		await login({ email: ADMIN_EMAIL });

		const flags = await listFlags();

		expect(flags).toContainEqual({ name: IS_ADMIN_FLAG, value: true });
	});
});

describe("getFlagSettings", () => {
	it("админ получает options и значения обеих аудиторий", async () => {
		await login({ email: ADMIN_EMAIL });

		const settings = await getFlagSettings();

		expect(settings).toEqual([
			{
				name: FLAG,
				options: ["classic", "poster"],
				values: { authenticated: "classic", guest: "classic" },
			},
			{
				name: OPTIMISTIC_FLAG,
				options: ["off", "on"],
				values: { authenticated: "off", guest: "off" },
			},
		]);
	});

	it("обычному пользователю и гостю недоступны", async () => {
		await login({ email: "user@example.com" });
		await expect(getFlagSettings()).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});

		await resetSession();
		await expect(getFlagSettings()).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
	});
});

describe("setFlag", () => {
	it("меняет значение только для выбранной аудитории", async () => {
		await login({ email: ADMIN_EMAIL });

		const setting = await setFlag({
			name: FLAG,
			value: "poster",
			group: "guest",
		});

		expect(setting.values).toEqual({
			authenticated: "classic",
			guest: "poster",
		});

		await resetSession();
		expect((await listFlags())[0].value).toBe("poster");

		await login({ email: "user@example.com" });
		expect((await listFlags())[0].value).toBe("classic");
	});

	it("переключает авторизованную аудиторию отдельно от гостей", async () => {
		await login({ email: ADMIN_EMAIL });
		await setFlag({ name: FLAG, value: "poster", group: "authenticated" });

		await resetSession();
		await login({ email: "user@example.com" });

		expect((await listFlags())[0].value).toBe("poster");
	});

	it("обычный пользователь получает UNAUTHORIZED", async () => {
		await login({ email: "user@example.com" });

		await expect(
			setFlag({ name: FLAG, value: "poster", group: "guest" }),
		).rejects.toMatchObject({ code: "UNAUTHORIZED" });
	});

	it("гость получает UNAUTHORIZED", async () => {
		await expect(
			setFlag({ name: FLAG, value: "poster", group: "guest" }),
		).rejects.toMatchObject({ code: "UNAUTHORIZED" });
	});

	it("неизвестный флаг — BAD_REQUEST", async () => {
		await login({ email: ADMIN_EMAIL });

		await expect(
			setFlag({ name: "unknown", value: "x", group: "guest" }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});

	it("недопустимое значение — BAD_REQUEST", async () => {
		await login({ email: ADMIN_EMAIL });

		await expect(
			setFlag({ name: FLAG, value: "hacker", group: "guest" }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});

	it("неизвестная группа — BAD_REQUEST", async () => {
		await login({ email: ADMIN_EMAIL });

		await expect(
			setFlag({ name: FLAG, value: "poster", group: "unknown" as never }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});

	it("вычисляемый admin.isAdmin нельзя менять", async () => {
		await login({ email: ADMIN_EMAIL });

		await expect(
			setFlag({ name: IS_ADMIN_FLAG, value: true, group: "authenticated" }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});
});

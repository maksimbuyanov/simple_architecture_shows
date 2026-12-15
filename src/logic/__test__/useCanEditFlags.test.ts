// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import type { FeatureFlag } from "~/backend/contract/entities";
import {
	IS_ADMIN_FLAG,
	SHOWS_FAVORITES_OPTIMISTIC_FLAG,
} from "~/backend/contract/feature-flags";
import { featureFlagStorage } from "~/libs/feature-flags";
import { userStorage } from "~/storages/user";

import { useCanEditFlags } from "../useCanEditFlags";

const adminFlag = (value: boolean): FeatureFlag => ({
	name: IS_ADMIN_FLAG,
	value,
});

beforeEach(() => {
	userStorage.user = null;
	featureFlagStorage.flags = new Map();
});

describe("useCanEditFlags", () => {
	it("без пользователя — false", () => {
		const { result } = renderHook(() => useCanEditFlags());

		expect(result.current).toBe(false);
	});

	it("вычисляемый флаг admin.isAdmin даёт права backend-админу", () => {
		userStorage.user = { email: "administra@tor.ru" };
		featureFlagStorage.flags = new Map([[IS_ADMIN_FLAG, adminFlag(true)]]);

		const { result } = renderHook(() => useCanEditFlags());

		expect(result.current).toBe(true);
	});

	it("без admin.isAdmin прав нет", () => {
		userStorage.user = { email: "user@example.com" };
		featureFlagStorage.flags = new Map([[IS_ADMIN_FLAG, adminFlag(false)]]);

		const { result } = renderHook(() => useCanEditFlags());

		expect(result.current).toBe(false);
	});

	it("реагирует на смену вычисляемого флага", () => {
		userStorage.user = { email: "administra@tor.ru" };
		featureFlagStorage.flags = new Map([[IS_ADMIN_FLAG, adminFlag(false)]]);

		const { result } = renderHook(() => useCanEditFlags());
		expect(result.current).toBe(false);

		act(() => {
			featureFlagStorage.flags = new Map([[IS_ADMIN_FLAG, adminFlag(true)]]);
		});
		expect(result.current).toBe(true);
	});

	it("не перерисовывается при смене чужого флага", () => {
		userStorage.user = { email: "administra@tor.ru" };
		featureFlagStorage.flags = new Map([
			[IS_ADMIN_FLAG, adminFlag(true)],
			[
				SHOWS_FAVORITES_OPTIMISTIC_FLAG,
				{ name: SHOWS_FAVORITES_OPTIMISTIC_FLAG, value: "off" },
			],
		]);
		let renders = 0;
		const { result } = renderHook(() => {
			renders += 1;
			return useCanEditFlags();
		});
		expect(renders).toBe(1);

		act(() => {
			featureFlagStorage.flags = new Map([
				[IS_ADMIN_FLAG, adminFlag(true)],
				[
					SHOWS_FAVORITES_OPTIMISTIC_FLAG,
					{ name: SHOWS_FAVORITES_OPTIMISTIC_FLAG, value: "on" },
				],
			]);
		});

		expect(renders).toBe(1);
		expect(result.current).toBe(true);
	});
});

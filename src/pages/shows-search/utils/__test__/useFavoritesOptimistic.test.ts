// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import type { FeatureFlag } from "~/backend/contract/entities";
import {
	SHOWS_CARD_STYLE_FLAG,
	SHOWS_FAVORITES_OPTIMISTIC_FLAG,
} from "~/backend/contract/feature-flags";
import { featureFlagStorage } from "~/libs/feature-flags";

import { useFavoritesOptimistic } from "../useFavoritesOptimistic";

const optimisticFlag = (value: string): FeatureFlag => ({
	name: SHOWS_FAVORITES_OPTIMISTIC_FLAG,
	value,
});

beforeEach(() => {
	featureFlagStorage.flags = new Map();
});

describe("useFavoritesOptimistic", () => {
	it("по умолчанию выключен", () => {
		const { result } = renderHook(() => useFavoritesOptimistic());

		expect(result.current).toBe(false);
	});

	it("включён при значении on", () => {
		featureFlagStorage.flags = new Map([
			[SHOWS_FAVORITES_OPTIMISTIC_FLAG, optimisticFlag("on")],
		]);

		const { result } = renderHook(() => useFavoritesOptimistic());

		expect(result.current).toBe(true);
	});

	it("выключен при значении off", () => {
		featureFlagStorage.flags = new Map([
			[SHOWS_FAVORITES_OPTIMISTIC_FLAG, optimisticFlag("off")],
		]);

		const { result } = renderHook(() => useFavoritesOptimistic());

		expect(result.current).toBe(false);
	});

	it("реагирует на смену флага", () => {
		featureFlagStorage.flags = new Map([
			[SHOWS_FAVORITES_OPTIMISTIC_FLAG, optimisticFlag("off")],
		]);

		const { result } = renderHook(() => useFavoritesOptimistic());
		expect(result.current).toBe(false);

		act(() => {
			featureFlagStorage.flags = new Map([
				[SHOWS_FAVORITES_OPTIMISTIC_FLAG, optimisticFlag("on")],
			]);
		});
		expect(result.current).toBe(true);
	});

	it("не перерисовывается при смене чужого флага", () => {
		featureFlagStorage.flags = new Map([
			[SHOWS_FAVORITES_OPTIMISTIC_FLAG, optimisticFlag("off")],
			[
				SHOWS_CARD_STYLE_FLAG,
				{ name: SHOWS_CARD_STYLE_FLAG, value: "classic" },
			],
		]);
		let renders = 0;
		const { result } = renderHook(() => {
			renders += 1;
			return useFavoritesOptimistic();
		});
		expect(renders).toBe(1);

		act(() => {
			featureFlagStorage.flags = new Map([
				[SHOWS_FAVORITES_OPTIMISTIC_FLAG, optimisticFlag("off")],
				[
					SHOWS_CARD_STYLE_FLAG,
					{ name: SHOWS_CARD_STYLE_FLAG, value: "poster" },
				],
			]);
		});

		expect(renders).toBe(1);
		expect(result.current).toBe(false);
	});
});

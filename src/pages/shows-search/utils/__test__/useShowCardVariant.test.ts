// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import type { FeatureFlag } from "~/backend/contract/entities";
import {
	SHOWS_CARD_STYLE_FLAG,
	SHOWS_FAVORITES_OPTIMISTIC_FLAG,
} from "~/backend/contract/feature-flags";
import { featureFlagStorage } from "~/libs/feature-flags";

import { useShowCardVariant } from "../useShowCardVariant";

const flag = (name: string, value: string): FeatureFlag => ({ name, value });

beforeEach(() => {
	featureFlagStorage.flags = new Map();
});

describe("useShowCardVariant", () => {
	it("по умолчанию возвращает classic", () => {
		const { result } = renderHook(() => useShowCardVariant());

		expect(result.current).toBe("classic");
	});

	it("возвращает poster при значении poster", () => {
		featureFlagStorage.flags = new Map([
			[SHOWS_CARD_STYLE_FLAG, flag(SHOWS_CARD_STYLE_FLAG, "poster")],
		]);

		const { result } = renderHook(() => useShowCardVariant());

		expect(result.current).toBe("poster");
	});

	it("перерисовывается при смене своего флага", () => {
		featureFlagStorage.flags = new Map([
			[SHOWS_CARD_STYLE_FLAG, flag(SHOWS_CARD_STYLE_FLAG, "classic")],
		]);

		const { result } = renderHook(() => useShowCardVariant());
		expect(result.current).toBe("classic");

		act(() => {
			featureFlagStorage.flags = new Map([
				[SHOWS_CARD_STYLE_FLAG, flag(SHOWS_CARD_STYLE_FLAG, "poster")],
			]);
		});

		expect(result.current).toBe("poster");
	});

	it("не перерисовывается при смене чужого флага", () => {
		featureFlagStorage.flags = new Map([
			[SHOWS_CARD_STYLE_FLAG, flag(SHOWS_CARD_STYLE_FLAG, "classic")],
			[
				SHOWS_FAVORITES_OPTIMISTIC_FLAG,
				flag(SHOWS_FAVORITES_OPTIMISTIC_FLAG, "off"),
			],
		]);
		let renders = 0;
		const { result } = renderHook(() => {
			renders += 1;
			return useShowCardVariant();
		});
		expect(renders).toBe(1);

		act(() => {
			featureFlagStorage.flags = new Map([
				[SHOWS_CARD_STYLE_FLAG, flag(SHOWS_CARD_STYLE_FLAG, "classic")],
				[
					SHOWS_FAVORITES_OPTIMISTIC_FLAG,
					flag(SHOWS_FAVORITES_OPTIMISTIC_FLAG, "on"),
				],
			]);
		});

		expect(renders).toBe(1);
		expect(result.current).toBe("classic");
	});
});

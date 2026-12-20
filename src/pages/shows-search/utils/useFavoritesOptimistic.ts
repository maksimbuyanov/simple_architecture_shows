import { SHOWS_FAVORITES_OPTIMISTIC_FLAG } from "~/libs/backend-client";
import { featureFlagStorage } from "~/libs/feature-flags";

/**
 * Включён ли оптимистичный режим избранного из фича-флага
 * `shows.favoritesOptimistic`.
 */
export const useFavoritesOptimistic = (): boolean => {
	const value = featureFlagStorage.useFlagValue(
		SHOWS_FAVORITES_OPTIMISTIC_FLAG,
	);
	return value === "on";
};

import { SHOWS_CARD_STYLE_FLAG } from "~/backend/contract/feature-flags";
import { featureFlagStorage } from "~/libs/feature-flags";

export type ShowCardVariant = "classic" | "poster";

/** Вариант карточек из фича-флага `shows.cardStyle` */
export const useShowCardVariant = (): ShowCardVariant => {
	const value = featureFlagStorage.useFlagValue(SHOWS_CARD_STYLE_FLAG);
	return value === "poster" ? "poster" : "classic";
};

import { SHOWS_CARD_STYLE_FLAG } from "~/backend/contract/feature-flags";
import { featureFlagStorage } from "~/libs/feature-flags";

export type ShowCardVariant = "classic" | "poster";

/** Вариант карточек из фича-флага `shows.cardStyle` */
export const useShowCardVariant = (): ShowCardVariant => {
	const flags = featureFlagStorage.useFlags();
	return flags.get(SHOWS_CARD_STYLE_FLAG)?.value === "poster"
		? "poster"
		: "classic";
};

import { useShowCardPresentation } from "~/pages/shows-search/utils/useShowCardPresentation";

import type { ShowCardProps } from "../types";

export function usePresenter({ show }: ShowCardProps) {
	return {
		...useShowCardPresentation(show),
		status: show.status,
	};
}

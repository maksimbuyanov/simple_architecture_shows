import { useShowCardPresentation } from "~/routes/shows-search/utils/useShowCardPresentation";

import type { FavoriteCardProps } from "../types";

export function usePresenter({ show }: FavoriteCardProps) {
	return useShowCardPresentation(show);
}

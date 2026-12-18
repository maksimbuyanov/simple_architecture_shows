import { useShowCardPresentation } from "~/pages/shows-search/utils/useShowCardPresentation";

import type { FavoriteCardProps } from "../types";

export function usePresenter({ show }: FavoriteCardProps) {
	return useShowCardPresentation(show);
}

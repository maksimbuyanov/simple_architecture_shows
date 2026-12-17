import { useShowCardPresentation } from "~/pages/shows-search/logic/useShowCardPresentation";

import type { FavoriteCardProps } from "../types";

export function usePresenter({ show }: FavoriteCardProps) {
	return useShowCardPresentation(show);
}

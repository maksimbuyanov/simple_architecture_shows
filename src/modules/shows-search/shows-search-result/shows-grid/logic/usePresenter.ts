import { stripHtml } from "~/shared/utils/html";

import type { ShowsGridProps } from "../types";

export function usePresenter({ shows }: ShowsGridProps) {
	const cards = shows.map((show) => ({
		id: show.id,
		name: show.name,
		image: show.image?.medium,
		rating: show.rating.average,
		year: show.premiered?.slice(0, 4) ?? "—",
		status: show.status,
		summary: stripHtml(show.summary) || "Описание отсутствует",
	}));

	return { cards };
}

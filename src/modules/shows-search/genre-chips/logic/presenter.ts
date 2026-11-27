import type { GenreChipsProps } from "../types";

export function presenter({
	genres,
	onSelect,
}: Omit<GenreChipsProps, "onAll">) {
	const isEmpty = genres.size === 0;
	const isSelectedAll = [...genres.values()].every((state) => !state);
	const chips = [...genres.entries()].map(([genre, state]) => ({
		genre,
		state,
		onToggle: () => onSelect(genre, !state),
	}));

	return { isEmpty, isSelectedAll, chips };
}

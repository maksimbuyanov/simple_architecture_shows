import { useCallback, useState } from "react";
import { EmptyResultError } from "~/core/EmptyQueryRegistry";
import { searchShows, type TvmazeShow } from "~/shared/api/tvmaze";
import { useDebounceSearch } from "~/shared/utils/useDebounceSearch";

export const usePresenter = () => {
	const [showsList, setShowsList] = useState<TvmazeShow[]>([]);
	const [genreMap, setGenreMap] = useState<Map<string, boolean>>(new Map());
	const [filteredGenre, setFilteredGenre] = useState<TvmazeShow[]>([]);

	const fetchShowsList = useCallback(
		async (value: string, signal?: AbortSignal) => {
			const result = await searchShows(value, signal);
			setShowsList(result);
			const actualGenreMap = new Map<string, boolean>();
			result.forEach((show) => {
				show.genres.forEach((genre) => {
					actualGenreMap.set(genre, false);
				});
			});
			setGenreMap(actualGenreMap);
			setFilteredGenre(result);
			// Сигнал дебаунсу: выдача пустая — запомни этот запрос
			if (result.length === 0) {
				throw new EmptyResultError();
			}
		},
		[],
	);

	const { searchInput, onChangeSearchInput, requestState } =
		useDebounceSearch(fetchShowsList);

	const onUpdateGenreMap = (genre: string, state: boolean) => {
		const updatedGenreMap = new Map<string, boolean>(genreMap.entries());
		updatedGenreMap.set(genre, state);
		setGenreMap(updatedGenreMap);

		let hasFilter = false;
		for (const value of updatedGenreMap.values()) {
			if (value) {
				hasFilter = true;
				break;
			}
		}

		if (hasFilter) {
			setFilteredGenre(
				showsList.filter((show) => {
					return show.genres.some(
						(genre) => updatedGenreMap.get(genre) === true,
					);
				}),
			);
		} else {
			setFilteredGenre(showsList);
		}
	};

	const onResetGenreFilter = () => {
		setGenreMap((map) => {
			const allFalsyMap = new Map<string, boolean>();
			for (const key of map.keys()) {
				allFalsyMap.set(key, false);
			}
			return allFalsyMap;
		});
		setFilteredGenre(showsList);
	};
	const hasFilter = new Set([...genreMap.values()].filter(Boolean)).size > 0;

	return {
		searchInput,
		requestState,
		showsList: filteredGenre,
		onChangeSearchInput,
		genreMap,
		onUpdateGenreMap,
		onResetGenreFilter,
		allShowsLength: showsList.length,
		filteredShowsLength: filteredGenre.length,
		hasFilter,
	};
};

import { Container, Stack, Text, Title } from "@mantine/core";
import { GenreChips } from "./genre-chips";
import { SearchBar } from "./search-bar";
import { ShowsSearchResult } from "./shows-search-result";
import { usePresenter } from "./usePresenter";

export function ShowsSearchPage() {
	const {
		searchInput,
		onChangeSearchInput,
		showsList,
		requestState,
		updateGenreMap,
		genreMap,
		resetGenreFilter,
		filteredShowsLength,
		allShowsLength,
		hasFilter,
	} = usePresenter();

	return (
		<Container size="lg" py="xl">
			<Stack gap="lg">
				<Title order={1}>TV Shows Explorer</Title>

				<SearchBar
					value={searchInput}
					onChange={onChangeSearchInput}
					loading={requestState === "loading"}
				/>

				<GenreChips
					genres={genreMap}
					onSelect={updateGenreMap}
					onAll={resetGenreFilter}
				/>

				<Text size="sm" c="dimmed">
					Найдено: {filteredShowsLength}
					{hasFilter && ` (из ${allShowsLength})`}
				</Text>

				<ShowsSearchResult status={requestState} requestResult={showsList} />
			</Stack>
		</Container>
	);
}

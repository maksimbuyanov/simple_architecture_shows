import { Container, Stack, Text, Title } from "@mantine/core";
import { GenreChips } from "./genre-chips";
import { SearchBar } from "./search-bar";
import { ShowsSearchResult } from "./shows-search-result";
import { usePresenter } from "./logic/usePresenter";

export function ShowsSearchPage() {
	const {
		searchInput,
		onChangeSearchInput,
		showsList,
		requestState,
		onUpdateGenreMap,
		genreMap,
		onResetGenreFilter,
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
					onSelect={onUpdateGenreMap}
					onAll={onResetGenreFilter}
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

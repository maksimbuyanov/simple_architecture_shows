import { Container, Stack, Text, Title } from "@mantine/core";

import { GenreChips } from "./genre-chips";
import { usePresenter } from "./logic/usePresenter";
import { SearchBar } from "./search-bar";
import { ShowsSearchResult } from "./shows-search-result";

export function ShowsSearchPage() {
	const {
		searchInput,
		onChangeSearchInput,
		status,
		pageResult,
		genreMap,
		onUpdateGenreMap,
		onResetGenreFilter,
		onPageChange,
	} = usePresenter();

	return (
		<Container size="lg" py="xl">
			<Stack gap="lg">
				<Title order={1}>TV Shows Explorer</Title>

				<SearchBar
					value={searchInput}
					onChange={onChangeSearchInput}
					loading={status === "loading"}
				/>

				<GenreChips
					genres={genreMap}
					onSelect={onUpdateGenreMap}
					onAll={onResetGenreFilter}
				/>

				{pageResult?.totalItems != null && (
					<Text size="sm" c="dimmed">
						Найдено: {pageResult.totalItems}
					</Text>
				)}

				<ShowsSearchResult
					status={status}
					pageResult={pageResult}
					onPageChange={onPageChange}
				/>
			</Stack>
		</Container>
	);
}

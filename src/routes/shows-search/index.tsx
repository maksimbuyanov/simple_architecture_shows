import { Container, Group, Stack, Text, Title } from "~/libs/ui";

import { FavoritesButton } from "./favorites-button";
import { FavoritesDataListener } from "./favorites-data-listener";
import { GenreChips } from "./genre-chips";
import { usePresenter } from "./logic/usePresenter";
import { SearchBar } from "./search-bar";
import { ShowsSearchResult } from "./shows-search-result";
import { UserMenu } from "./user-menu";

export function ShowsSearchPage() {
	const { searchInput, onChangeSearchInput, pageResult, onPageChange } =
		usePresenter();

	return (
		<Container size="lg" py="xl">
			<FavoritesDataListener />
			<Stack gap="lg">
				<Group justify="space-between">
					<Title order={1}>TV Shows Explorer</Title>
					<Group gap="sm">
						<UserMenu />
						<FavoritesButton />
					</Group>
				</Group>

				<SearchBar value={searchInput} onChange={onChangeSearchInput} />

				<GenreChips />

				{pageResult?.totalItems != null && (
					<Text size="sm" c="dimmed">
						Найдено: {pageResult.totalItems}
					</Text>
				)}

				<ShowsSearchResult
					pageResult={pageResult}
					onPageChange={onPageChange}
				/>
			</Stack>
		</Container>
	);
}

import {
	Alert,
	Center,
	Container,
	Loader,
	Pagination,
	Stack,
	Text,
	Title,
} from "@mantine/core";
import { useSyncExternalStore } from "react";
import { GenreChips } from "./components/GenreChips";
import { SearchBar } from "./components/SearchBar";
import { ShowsGrid } from "./components/ShowsGrid";
import { showsSearchService } from "./ShowsSearch.service";

export function ShowsSearchPage() {
	const snapshot = useSyncExternalStore(
		showsSearchService.subscribe,
		showsSearchService.getSnapshot,
	);

	return (
		<Container size="lg" py="xl">
			<Stack gap="lg">
				<Title order={1}>TV Shows Explorer</Title>

				<SearchBar
					onChange={showsSearchService.setQuery}
					loading={snapshot.status === "loading"}
				/>

				<GenreChips
					genres={snapshot.genres}
					selected={snapshot.selectedGenre}
					onSelect={showsSearchService.selectGenre}
				/>

				{snapshot.status === "loading" && (
					<Center py="xl">
						<Loader />
					</Center>
				)}

				{snapshot.status === "error" && (
					<Alert color="red" title="Ошибка загрузки">
						{snapshot.error}
					</Alert>
				)}

				{snapshot.status === "success" && snapshot.filteredCount === 0 && (
					<Text c="dimmed" ta="center" py="xl">
						Ничего не найдено
					</Text>
				)}

				{snapshot.status === "success" && snapshot.filteredCount > 0 && (
					<>
						<Text size="sm" c="dimmed">
							Найдено: {snapshot.filteredCount}
							{snapshot.selectedGenre && ` (из ${snapshot.totalCount})`}
						</Text>
						<ShowsGrid shows={snapshot.pagedShows} />
						{snapshot.totalPages > 1 && (
							<Center>
								<Pagination
									total={snapshot.totalPages}
									value={snapshot.page}
									onChange={showsSearchService.setPage}
								/>
							</Center>
						)}
					</>
				)}
			</Stack>
		</Container>
	);
}

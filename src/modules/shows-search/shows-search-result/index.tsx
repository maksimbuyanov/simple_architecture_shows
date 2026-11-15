import { Alert, Center, Loader, Pagination, Text } from "@mantine/core";
import { ShowsGrid } from "./shows-grid";
import type { ShowsSearchResultProps } from "./types";
import { usePresenter } from "./logic/usePresenter";

export const ShowsSearchResult = (props: ShowsSearchResultProps) => {
	const {
		list,
		onNextPage,
		onPrevPage,
		pageNumber,
		status,
		totalPages,
		onPageChange,
	} = usePresenter(props);

	if (status === "loading") {
		return (
			<Center py="xl">
				<Loader />
			</Center>
		);
	}

	if (status === "error") {
		return (
			<Alert color="red" title="Ошибка загрузки">
				Ошибка
			</Alert>
		);
	}

	if (status === "success" && list.length === 0) {
		return (
			<Text c="dimmed" ta="center" py="xl">
				Ничего не найдено
			</Text>
		);
	}

	return (
		<>
			<ShowsGrid shows={list} />
			{totalPages > 1 && (
				<Center>
					<Pagination
						total={totalPages}
						value={pageNumber}
						onNextPage={onNextPage}
						onPreviousPage={onPrevPage}
						onChange={onPageChange}
					/>
				</Center>
			)}
		</>
	);
};

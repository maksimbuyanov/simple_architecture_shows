import { Alert, Center, Loader, Pagination, Text } from "@mantine/core";
import type { TvmazeShow } from "~/shared/api/tvmaze";
import { ShowsGrid } from "./shows-grid/index.tsx";
import { usePresenter } from "./usePresenter";

export const ShowsSearchResult = (props: {
	status: string;
	requestResult: TvmazeShow[];
}) => {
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

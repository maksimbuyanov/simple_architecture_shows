import { Center, Drawer, Loader, SimpleGrid, Text } from "~/libs/ui";
import { PosterCardStyles } from "~/routes/shows-search/components/poster-card-styles";

import { FavoriteCard } from "./favorite-card";
import { usePresenter } from "./logic/usePresenter";
import type { FavoritesListProps } from "./types";

const COLUMNS = {
	classic: { base: 1, sm: 2 },
	poster: { base: 2, sm: 3, lg: 4 },
};

export function FavoritesList(props: FavoritesListProps) {
	const { shows, variant } = usePresenter();

	return (
		<Drawer
			opened={props.opened}
			onClose={props.onClose}
			title="Избранное"
			position="right"
			size="xl"
		>
			{props.loading && (
				<Center py="xl">
					<Loader />
				</Center>
			)}
			{!props.loading && shows.length === 0 && (
				<Text c="dimmed" ta="center" py="xl">
					Пока пусто — отметьте шоу звёздочкой в каталоге
				</Text>
			)}
			{!props.loading && shows.length > 0 && (
				<>
					{variant === "poster" && <PosterCardStyles />}
					<SimpleGrid cols={COLUMNS[variant]}>
						{shows.map((show) => (
							<FavoriteCard key={show.id} show={show} />
						))}
					</SimpleGrid>
				</>
			)}
		</Drawer>
	);
}

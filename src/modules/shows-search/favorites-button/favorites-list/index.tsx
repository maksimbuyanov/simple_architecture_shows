import { Center, Drawer, Loader, SimpleGrid, Text } from "@mantine/core";

import { FavoriteCard } from "./favorite-card";
import { usePresenter } from "./logic/usePresenter";
import type { FavoritesListProps } from "./types";

export function FavoritesList(props: FavoritesListProps) {
	const { items } = usePresenter();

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
			{!props.loading && items.length === 0 && (
				<Text c="dimmed" ta="center" py="xl">
					Пока пусто — отметьте шоу звёздочкой в каталоге
				</Text>
			)}
			{!props.loading && items.length > 0 && (
				<SimpleGrid cols={{ base: 1, sm: 2 }}>
					{items.map(({ id, ...card }) => (
						<FavoriteCard key={id} {...card} />
					))}
				</SimpleGrid>
			)}
		</Drawer>
	);
}

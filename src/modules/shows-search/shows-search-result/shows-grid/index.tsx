import { SimpleGrid } from "@mantine/core";

import { ShowCard } from "./show-card";
import type { ShowsGridProps } from "./types";

export function ShowsGrid({ shows }: ShowsGridProps) {
	return (
		<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
			{shows.map((show) => (
				<ShowCard key={show.id} show={show} />
			))}
		</SimpleGrid>
	);
}

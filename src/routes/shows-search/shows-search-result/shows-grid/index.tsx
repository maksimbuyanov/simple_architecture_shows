import { SimpleGrid } from "~/libs/ui";
import { PosterCardStyles } from "~/routes/shows-search/components/poster-card-styles";

import { usePresenter } from "./logic/usePresenter";
import { ShowCard } from "./show-card";
import type { ShowsGridProps } from "./types";

const COLUMNS = {
	classic: { base: 1, sm: 2, lg: 3 },
	poster: { base: 2, sm: 3, lg: 4 },
};

export function ShowsGrid({ shows }: ShowsGridProps) {
	const { variant } = usePresenter();

	return (
		<>
			{variant === "poster" && <PosterCardStyles />}
			<SimpleGrid cols={COLUMNS[variant]}>
				{shows.map((show) => (
					<ShowCard key={show.id} show={show} />
				))}
			</SimpleGrid>
		</>
	);
}

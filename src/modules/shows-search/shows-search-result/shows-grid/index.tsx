import {
	ActionIcon,
	Badge,
	Box,
	Card,
	Group,
	Image,
	SimpleGrid,
	Text,
	Title,
	Tooltip,
} from "@mantine/core";

import { usePresenter } from "./logic/usePresenter";
import type { ShowsGridProps } from "./types";

export function ShowsGrid(props: ShowsGridProps) {
	const { cards } = usePresenter(props);

	return (
		<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
			{cards.map((card) => (
				<Card key={card.id} shadow="sm" padding="md" radius="md" withBorder>
					<Card.Section style={{ position: "relative" }}>
						<Image
							src={card.image}
							height={220}
							alt={card.name}
							fallbackSrc="https://placehold.co/400x220?text=No+image"
						/>
						<Tooltip
							label="Войдите, чтобы управлять избранным"
							disabled={card.canToggleFavorite}
							withArrow
						>
							<Box style={{ position: "absolute", top: 8, right: 8 }}>
								<ActionIcon
									variant={card.isFavorite ? "filled" : "light"}
									color="yellow"
									size="lg"
									radius="xl"
									disabled={card.isPending || !card.canToggleFavorite}
									aria-label={
										card.isFavorite ? "Убрать из избранного" : "В избранное"
									}
									onClick={card.onToggle}
								>
									{card.isFavorite ? "★" : "☆"}
								</ActionIcon>
							</Box>
						</Tooltip>
					</Card.Section>
					<Group justify="space-between" mt="sm">
						<Title order={4} lineClamp={1}>
							{card.name}
						</Title>
						{card.rating !== null && (
							<Badge color="yellow" variant="light">
								★ {card.rating}
							</Badge>
						)}
					</Group>
					<Text size="xs" c="dimmed" mt={4}>
						{card.year} · {card.status}
					</Text>
					<Text size="sm" mt="xs" lineClamp={3}>
						{card.summary}
					</Text>
				</Card>
			))}
		</SimpleGrid>
	);
}

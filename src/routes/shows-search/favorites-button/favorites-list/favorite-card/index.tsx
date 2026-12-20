import { ActionIcon, Card, Group, Image, Text, Title } from "~/libs/ui";
import { PosterCard } from "~/routes/shows-search/components/poster-card";

import { usePresenter } from "./logic/usePresenter";
import type { FavoriteCardProps } from "./types";

export function FavoriteCard(props: FavoriteCardProps) {
	const {
		variant,
		name,
		image,
		summary,
		rating,
		year,
		isFavorite,
		isPending,
		canToggleFavorite,
		onToggle,
	} = usePresenter(props);

	if (variant === "poster") {
		return (
			<PosterCard
				name={name}
				image={image}
				summary={summary}
				isFavorite={isFavorite}
				isPending={isPending}
				canToggleFavorite={canToggleFavorite}
				onToggle={onToggle}
			/>
		);
	}

	return (
		<Card shadow="sm" padding="md" radius="md" withBorder>
			<Card.Section style={{ position: "relative" }}>
				<Image
					src={image}
					height={160}
					alt={name}
					fallbackSrc="https://placehold.co/400x160?text=No+image"
				/>
				<ActionIcon
					variant={isFavorite ? "filled" : "light"}
					color="yellow"
					radius="xl"
					disabled={isPending || !canToggleFavorite}
					aria-label={isFavorite ? "Убрать из избранного" : "В избранное"}
					onClick={onToggle}
					style={{ position: "absolute", top: 8, right: 8 }}
				>
					{isFavorite ? "★" : "☆"}
				</ActionIcon>
			</Card.Section>
			<Group justify="space-between" mt="sm">
				<Title order={5} lineClamp={1}>
					{name}
				</Title>
				{rating !== null && (
					<Text size="sm" c="dimmed">
						★ {rating}
					</Text>
				)}
			</Group>
			<Text size="xs" c="dimmed" mt={4}>
				{year}
			</Text>
		</Card>
	);
}

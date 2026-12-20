import {
	ActionIcon,
	Badge,
	Box,
	Card,
	Group,
	Image,
	Text,
	Title,
	Tooltip,
} from "~/libs/ui";
import { PosterCard } from "~/routes/shows-search/components/poster-card";

import { usePresenter } from "./logic/usePresenter";
import type { ShowCardProps } from "./types";

export function ShowCard(props: ShowCardProps) {
	const {
		variant,
		name,
		image,
		rating,
		year,
		status,
		summary,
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
					height={220}
					alt={name}
					fallbackSrc="https://placehold.co/400x220?text=No+image"
				/>
				<Tooltip
					label="Войдите, чтобы управлять избранным"
					disabled={canToggleFavorite}
					withArrow
				>
					<Box style={{ position: "absolute", top: 8, right: 8 }}>
						<ActionIcon
							variant={isFavorite ? "filled" : "light"}
							color="yellow"
							size="lg"
							radius="xl"
							disabled={isPending || !canToggleFavorite}
							aria-label={isFavorite ? "Убрать из избранного" : "В избранное"}
							onClick={onToggle}
						>
							{isFavorite ? "★" : "☆"}
						</ActionIcon>
					</Box>
				</Tooltip>
			</Card.Section>
			<Group justify="space-between" mt="sm">
				<Title order={4} lineClamp={1}>
					{name}
				</Title>
				{rating !== null && (
					<Badge color="yellow" variant="light">
						★ {rating}
					</Badge>
				)}
			</Group>
			<Text size="xs" c="dimmed" mt={4}>
				{year} · {status}
			</Text>
			<Text size="sm" mt="xs" lineClamp={3}>
				{summary}
			</Text>
		</Card>
	);
}

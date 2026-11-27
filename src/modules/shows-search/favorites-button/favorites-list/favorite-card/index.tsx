import { ActionIcon, Card, Group, Image, Text, Title } from "@mantine/core";

import type { FavoriteCardProps } from "./types";

export function FavoriteCard({
	name,
	image,
	rating,
	year,
	isPending,
	onToggle,
}: FavoriteCardProps) {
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
					variant="filled"
					color="yellow"
					radius="xl"
					disabled={isPending}
					aria-label="Убрать из избранного"
					onClick={onToggle}
					style={{ position: "absolute", top: 8, right: 8 }}
				>
					★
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

import {
	Badge,
	Card,
	Group,
	Image,
	SimpleGrid,
	Text,
	Title,
} from "@mantine/core";
import type { TvmazeShow } from "~/shared/api/tvmaze";
import { presenter } from "./logic/presenter";

export function ShowsGrid({ shows }: { shows: TvmazeShow[] }) {
	const { cards } = presenter({ shows });

	return (
		<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
			{cards.map((card) => (
				<Card key={card.id} shadow="sm" padding="md" radius="md" withBorder>
					<Card.Section>
						<Image
							src={card.image}
							height={220}
							alt={card.name}
							fallbackSrc="https://placehold.co/400x220?text=No+image"
						/>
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

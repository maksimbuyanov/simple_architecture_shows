import {
	Badge,
	Card,
	Group,
	Image,
	SimpleGrid,
	Text,
	Title,
} from "@mantine/core";
import type { TvmazeShow } from "../../../shared/api/tvmaze";

function stripHtml(html: string | null): string {
	if (!html) {
		return "";
	}
	return html.replace(/<[^>]*>/g, "");
}

export function ShowsGrid({ shows }: { shows: TvmazeShow[] }) {
	return (
		<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
			{shows.map((show) => (
				<Card key={show.id} shadow="sm" padding="md" radius="md" withBorder>
					<Card.Section>
						<Image
							src={show.image?.medium}
							height={220}
							alt={show.name}
							fallbackSrc="https://placehold.co/400x220?text=No+image"
						/>
					</Card.Section>
					<Group justify="space-between" mt="sm">
						<Title order={4} lineClamp={1}>
							{show.name}
						</Title>
						{show.rating.average !== null && (
							<Badge color="yellow" variant="light">
								★ {show.rating.average}
							</Badge>
						)}
					</Group>
					<Text size="xs" c="dimmed" mt={4}>
						{show.premiered?.slice(0, 4) ?? "—"} · {show.status}
					</Text>
					<Text size="sm" mt="xs" lineClamp={3}>
						{stripHtml(show.summary) || "Описание отсутствует"}
					</Text>
				</Card>
			))}
		</SimpleGrid>
	);
}

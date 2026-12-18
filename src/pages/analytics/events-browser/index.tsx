import { Badge, Center, Group, Loader, Paper, Stack, Text } from "~/libs/ui";

import { EventsFilters } from "./events-filters";
import { usePresenter } from "./logic/usePresenter";

export function EventsBrowser() {
	const controls = usePresenter();
	const { events, loading, emptyText } = controls;

	return (
		<Stack gap="md">
			<EventsFilters controls={controls} />

			{loading ? (
				<Center py="md">
					<Loader />
				</Center>
			) : events.length === 0 ? (
				<Text size="sm" c="dimmed">
					{emptyText}
				</Text>
			) : (
				<Stack gap="xs">
					{events.map((event) => (
						<Paper
							key={event.id}
							withBorder
							p="sm"
							style={
								event.isMain
									? {
											borderLeft: "4px solid var(--mantine-color-teal-6)",
										}
									: undefined
							}
						>
							<Stack gap={4}>
								<Group justify="space-between" gap="xs">
									<Group gap="xs">
										<Text fw={500}>{event.label}</Text>
										{event.isMain && (
											<Badge size="xs" color="teal" variant="light">
												основное
											</Badge>
										)}
									</Group>
									<Text size="xs" c="dimmed">
										{event.time}
									</Text>
								</Group>
								<Text size="xs" c="dimmed">
									{event.user} · {event.browser} · {event.tab}
								</Text>
								{event.data && <Text size="sm">{event.data}</Text>}
							</Stack>
						</Paper>
					))}
				</Stack>
			)}
		</Stack>
	);
}

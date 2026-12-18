import {
	Badge,
	Button,
	Center,
	Group,
	Loader,
	Paper,
	Stack,
	Table,
	Text,
	Title,
} from "~/libs/ui";

import { HistoryFilters } from "./history-filters";
import type { UserHistoryProps } from "./types";

export function UserHistory({
	userLabel,
	loading,
	events,
	stats,
	filters,
	emptyText,
	onBack,
}: UserHistoryProps) {
	return (
		<Stack gap="md">
			<Group justify="space-between">
				<Title order={2} size="h4">
					История: {userLabel}
				</Title>
				<Button variant="default" size="xs" onClick={onBack}>
					← К списку
				</Button>
			</Group>

			<Paper withBorder p="md">
				<Stack gap="xs">
					<Title order={3} size="h5">
						Основные действия
					</Title>
					<Table>
						<Table.Thead>
							<Table.Tr>
								<Table.Th>Действие</Table.Th>
								<Table.Th>Количество</Table.Th>
							</Table.Tr>
						</Table.Thead>
						<Table.Tbody>
							{stats.map((stat) => (
								<Table.Tr key={stat.action}>
									<Table.Td>{stat.label}</Table.Td>
									<Table.Td>{stat.count}</Table.Td>
								</Table.Tr>
							))}
						</Table.Tbody>
					</Table>
				</Stack>
			</Paper>

			<HistoryFilters filters={filters} />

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
								{event.data && <Text size="sm">{event.data}</Text>}
								<Text size="xs" c="dimmed">
									{event.tab}
								</Text>
							</Stack>
						</Paper>
					))}
				</Stack>
			)}
		</Stack>
	);
}

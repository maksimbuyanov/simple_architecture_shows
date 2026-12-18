import { Center, Loader, Paper, Stack, Table, Text, Title } from "~/libs/ui";

import type { AnalyticsDashboardProps } from "./types";

export function AnalyticsDashboard({ loading, rows }: AnalyticsDashboardProps) {
	return (
		<Paper withBorder p="md">
			<Stack gap="xs">
				<Title order={2} size="h5">
					Сводка по основным действиям
				</Title>
				<Text size="xs" c="dimmed">
					Количество за последние 24 часа и среднее в день за последние 7 суток.
				</Text>
				{loading ? (
					<Center py="sm">
						<Loader size="sm" />
					</Center>
				) : (
					<Table>
						<Table.Thead>
							<Table.Tr>
								<Table.Th>Действие</Table.Th>
								<Table.Th>За 24 часа</Table.Th>
								<Table.Th>В среднем в день (7 дн.)</Table.Th>
							</Table.Tr>
						</Table.Thead>
						<Table.Tbody>
							{rows.map((row) => (
								<Table.Tr key={row.action}>
									<Table.Td>{row.label}</Table.Td>
									<Table.Td>{row.last24h}</Table.Td>
									<Table.Td>{row.weeklyDailyAverage}</Table.Td>
								</Table.Tr>
							))}
						</Table.Tbody>
					</Table>
				)}
			</Stack>
		</Paper>
	);
}

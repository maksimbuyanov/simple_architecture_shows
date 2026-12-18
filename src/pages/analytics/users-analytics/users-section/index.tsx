import { Button, Stack, Table, Text, Title } from "~/libs/ui";

import type { UsersSectionProps } from "./types";

export function UsersSection({
	title,
	users,
	emptyText,
	onSelectUser,
}: UsersSectionProps) {
	return (
		<Stack gap="xs">
			<Title order={2} size="h4">
				{title}
			</Title>
			{users.length === 0 ? (
				<Text size="sm" c="dimmed">
					{emptyText}
				</Text>
			) : (
				<Table>
					<Table.Thead>
						<Table.Tr>
							<Table.Th>Пользователь</Table.Th>
							<Table.Th>Событий</Table.Th>
							<Table.Th>Сессий</Table.Th>
							<Table.Th>Последняя активность</Table.Th>
						</Table.Tr>
					</Table.Thead>
					<Table.Tbody>
						{users.map((user) => (
							<Table.Tr key={user.groupKey}>
								<Table.Td>
									<Button
										variant="subtle"
										size="xs"
										onClick={() => onSelectUser(user.groupKey)}
									>
										{user.label}
									</Button>
								</Table.Td>
								<Table.Td>{user.eventCount}</Table.Td>
								<Table.Td>{user.sessionCount}</Table.Td>
								<Table.Td>{user.lastActivityAt}</Table.Td>
							</Table.Tr>
						))}
					</Table.Tbody>
				</Table>
			)}
		</Stack>
	);
}

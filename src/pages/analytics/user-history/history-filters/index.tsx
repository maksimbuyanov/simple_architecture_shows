import {
	Button,
	Checkbox,
	Group,
	Paper,
	Stack,
	Text,
	TextInput,
	Title,
} from "~/libs/ui";

import type { HistoryFiltersProps } from "./types";

export function HistoryFilters({ filters }: HistoryFiltersProps) {
	const {
		fromTime,
		toTime,
		actionOptions,
		hasActiveFilters,
		onChangeFromTime,
		onChangeToTime,
		onResetFilters,
	} = filters;

	return (
		<Paper withBorder p="md">
			<Stack gap="sm">
				<Title order={3} size="h5">
					Фильтры истории
				</Title>
				<Group grow>
					<TextInput
						type="datetime-local"
						label="От"
						value={fromTime}
						onChange={(event) => onChangeFromTime(event.currentTarget.value)}
					/>
					<TextInput
						type="datetime-local"
						label="До"
						value={toTime}
						onChange={(event) => onChangeToTime(event.currentTarget.value)}
					/>
				</Group>
				<Stack gap="xs">
					<Text size="sm" fw={500}>
						Действия
					</Text>
					{actionOptions.length === 0 ? (
						<Text size="sm" c="dimmed">
							Нет событий для фильтра
						</Text>
					) : (
						<Stack gap={4}>
							{actionOptions.map((option) => (
								<Checkbox
									key={option.action}
									label={option.label}
									checked={option.checked}
									onChange={option.onToggle}
								/>
							))}
						</Stack>
					)}
				</Stack>
				{hasActiveFilters && (
					<Group justify="flex-end">
						<Button variant="default" size="xs" onClick={onResetFilters}>
							Сбросить фильтры
						</Button>
					</Group>
				)}
			</Stack>
		</Paper>
	);
}

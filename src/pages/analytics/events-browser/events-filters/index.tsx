import {
	Button,
	Group,
	Paper,
	Select,
	Stack,
	TextInput,
	Title,
} from "~/libs/ui";

import type { EventsFiltersProps } from "./types";

export function EventsFilters({ controls }: EventsFiltersProps) {
	return (
		<Paper withBorder p="md">
			<Stack gap="sm">
				<Title order={3} size="h5">
					Фильтры событий
				</Title>
				<Group grow>
					<Select
						label="Действие"
						data={controls.actionOptions}
						value={controls.action}
						onChange={controls.onChangeAction}
						allowDeselect={false}
						searchable
					/>
					<Select
						label="Пользователь"
						data={controls.userOptions}
						value={controls.userId}
						onChange={controls.onChangeUser}
						allowDeselect={false}
						searchable
					/>
				</Group>
				<Group grow>
					<TextInput
						label="Браузер (browserId)"
						value={controls.browserId}
						onChange={(event) =>
							controls.onChangeBrowserId(event.currentTarget.value)
						}
					/>
					<TextInput
						label="Вкладка (tabId)"
						value={controls.tabId}
						onChange={(event) =>
							controls.onChangeTabId(event.currentTarget.value)
						}
					/>
				</Group>
				<Group grow>
					<TextInput
						type="datetime-local"
						label="От"
						value={controls.fromTime}
						onChange={(event) =>
							controls.onChangeFromTime(event.currentTarget.value)
						}
					/>
					<TextInput
						type="datetime-local"
						label="До"
						value={controls.toTime}
						onChange={(event) =>
							controls.onChangeToTime(event.currentTarget.value)
						}
					/>
				</Group>
				<Group justify="space-between" align="flex-end">
					<Select
						label="Сортировка"
						data={controls.orderOptions}
						value={controls.order}
						onChange={controls.onChangeOrder}
						allowDeselect={false}
					/>
					{controls.hasActiveFilters && (
						<Button
							variant="default"
							size="xs"
							onClick={controls.onResetFilters}
						>
							Сбросить фильтры
						</Button>
					)}
				</Group>
			</Stack>
		</Paper>
	);
}

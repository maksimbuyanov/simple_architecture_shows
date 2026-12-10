import { Link } from "react-router";

import {
	Alert,
	Button,
	Center,
	Container,
	Group,
	Loader,
	Select,
	Stack,
	Table,
	Text,
	Title,
} from "~/libs/ui";

import { usePresenter } from "./logic/usePresenter";

export function FlagsPage() {
	const {
		canManage,
		groups,
		flags,
		loading,
		saving,
		isDirty,
		onChangeFlag,
		onSave,
		onReset,
	} = usePresenter();

	if (!canManage) {
		return (
			<Center mih="60vh" px="md">
				<Stack align="center" gap="md">
					<Alert color="red" title="Нет доступа">
						Управлять флагами может только administra@tor.ru. Войдите под этим
						email.
					</Alert>
					<Button component={Link} to="/" variant="default">
						← К каталогу
					</Button>
				</Stack>
			</Center>
		);
	}

	return (
		<Container size="md" py="xl">
			<Stack gap="lg">
				<Group justify="space-between">
					<Title order={1}>Фича-флаги</Title>
					<Button component={Link} to="/" variant="subtle" size="sm">
						← К каталогу
					</Button>
				</Group>
				<Text size="sm" c="dimmed">
					Измените значения и нажмите «Сохранить». Изменения уйдут всем
					пользователям выбранной аудитории.
				</Text>
				{loading ? (
					<Center py="xl">
						<Loader />
					</Center>
				) : (
					<>
						<Table>
							<Table.Thead>
								<Table.Tr>
									<Table.Th>Флаг</Table.Th>
									{groups.map((group) => (
										<Table.Th key={group.group}>{group.label}</Table.Th>
									))}
								</Table.Tr>
							</Table.Thead>
							<Table.Tbody>
								{flags.map((flag) => (
									<Table.Tr key={flag.name}>
										<Table.Td>{flag.name}</Table.Td>
										{groups.map((group) => (
											<Table.Td key={group.group}>
												<Select
													data={flag.options}
													value={flag.values[group.group]}
													allowDeselect={false}
													disabled={saving}
													onChange={(value) =>
														onChangeFlag(flag.name, group.group, value)
													}
												/>
											</Table.Td>
										))}
									</Table.Tr>
								))}
							</Table.Tbody>
						</Table>
						<Group justify="flex-end">
							<Button
								variant="default"
								onClick={onReset}
								disabled={!isDirty || saving}
							>
								Сбросить
							</Button>
							<Button onClick={onSave} loading={saving} disabled={!isDirty}>
								Сохранить
							</Button>
						</Group>
					</>
				)}
			</Stack>
		</Container>
	);
}

import { Chip, Group } from "@mantine/core";

export function GenreChips({
	genres,
	onSelect,
	onAll,
}: {
	genres: Map<string, boolean>;
	onSelect: (genre: string, state: boolean) => void;
	onAll: VoidFunction;
}) {
	if (genres.size === 0) {
		return null;
	}

	const isSelectedAll = [...genres.values()].every((value) => value === false);

	return (
		<Group gap="xs">
			<Chip checked={isSelectedAll} onChange={onAll}>
				Все
			</Chip>
			{[...genres.entries()].map(([genre, state]) => (
				<Chip
					key={genre}
					checked={state}
					onChange={() => onSelect(genre, !state)}
				>
					{genre}
				</Chip>
			))}
		</Group>
	);
}

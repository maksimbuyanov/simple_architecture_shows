import { Chip, Group } from "@mantine/core";
import type { GenreChipsProps } from "./types";

export function GenreChips({ genres, onSelect, onAll }: GenreChipsProps) {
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

import { Chip, Group } from "@mantine/core";

import { presenter } from "./logic/presenter";
import type { GenreChipsProps } from "./types";

export function GenreChips({ genres, onSelect, onAll }: GenreChipsProps) {
	const { isEmpty, isSelectedAll, chips } = presenter({ genres, onSelect });

	if (isEmpty) {
		return null;
	}

	return (
		<Group gap="xs">
			<Chip checked={isSelectedAll} onChange={onAll}>
				Все
			</Chip>
			{chips.map(({ genre, state, onToggle }) => (
				<Chip key={genre} checked={state} onChange={onToggle}>
					{genre}
				</Chip>
			))}
		</Group>
	);
}

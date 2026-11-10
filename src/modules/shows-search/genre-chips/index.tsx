import { Chip, Group } from "@mantine/core";

export function GenreChips({
	genres,
	selected,
	onSelect,
}: {
	genres: string[];
	selected: string | null;
	onSelect: (genre: string | null) => void;
}) {
	if (genres.length === 0) {
		return null;
	}

	return (
		<Group gap="xs">
			<Chip checked={selected === null} onChange={() => onSelect(null)}>
				Все
			</Chip>
			{genres.map((genre) => (
				<Chip
					key={genre}
					checked={selected === genre}
					onChange={() => onSelect(genre)}
				>
					{genre}
				</Chip>
			))}
		</Group>
	);
}

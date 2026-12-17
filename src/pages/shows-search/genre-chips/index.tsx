import { Chip, Group } from "~/libs/ui";

import { usePresenter } from "./logic/usePresenter";

export function GenreChips() {
	const { isEmpty, isSelectedAll, chips, onAll } = usePresenter();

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

import { CloseButton, TextInput } from "@mantine/core";

import { usePresenter } from "./logic/usePresenter";
import type { SearchBarProps } from "./types";

export function SearchBar(props: SearchBarProps) {
	const { onChange, loading, value, onReset } = usePresenter(props);

	return (
		<TextInput
			size="lg"
			placeholder="Поиск сериалов…"
			value={value}
			onChange={onChange}
			loading={loading}
			rightSection={value ? <CloseButton onClick={onReset} /> : null}
		/>
	);
}

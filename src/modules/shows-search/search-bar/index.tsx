import { CloseButton, TextInput } from "@mantine/core";
import type { SearchBarProps } from "./types";
import { usePresenter } from "./usePresenter";

export function SearchBar(props: SearchBarProps) {
	const { onChange, loading, value, reset } = usePresenter(props);

	return (
		<TextInput
			size="lg"
			placeholder="Поиск сериалов…"
			value={value}
			onChange={onChange}
			loading={loading}
			rightSection={value ? <CloseButton onClick={reset} /> : null}
		/>
	);
}

import { CloseButton, TextInput } from "@mantine/core";
import { usePresenter } from "./usePresenter.ts";

export function SearchBar(props: {
	value: string;
	onChange: (value: string) => void;
	loading: boolean;
}) {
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

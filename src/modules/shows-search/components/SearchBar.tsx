import { CloseButton, TextInput } from "@mantine/core";
import { useState } from "react";

export function SearchBar({
	onChange,
	loading,
}: {
	onChange: (value: string) => void;
	loading: boolean;
}) {
	const [value, setValue] = useState("");

	return (
		<TextInput
			size="lg"
			placeholder="Поиск сериалов…"
			value={value}
			onChange={(event) => {
				setValue(event.currentTarget.value);
				onChange(event.currentTarget.value);
			}}
			rightSection={
				value ? (
					<CloseButton
						onClick={() => {
							setValue("");
							onChange("");
						}}
					/>
				) : loading ? undefined : null
			}
		/>
	);
}

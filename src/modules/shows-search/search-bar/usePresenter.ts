import type { ChangeEvent } from "react";

export const usePresenter = ({
	loading,
	onChange,
	value,
}: {
	value?: string;
	onChange: (value: string) => void;
	loading: boolean;
}) => {
	return {
		value: value ?? "",
		onChange: (e: ChangeEvent<HTMLInputElement>) => {
			onChange(e.currentTarget.value);
		},
		reset: () => {
			onChange("");
		},
		loading,
	};
};

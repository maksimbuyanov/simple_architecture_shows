import type { ChangeEvent } from "react";

import type { SearchBarProps } from "../types";

export const usePresenter = ({ loading, onChange, value }: SearchBarProps) => {
	return {
		value: value ?? "",
		onChange: (e: ChangeEvent<HTMLInputElement>) => {
			onChange(e.currentTarget.value);
		},
		onReset: () => {
			onChange("");
		},
		loading,
	};
};

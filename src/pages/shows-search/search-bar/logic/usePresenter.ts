import type { ChangeEvent } from "react";

import { searchStorage } from "~/pages/shows-search/storages/shows";

import type { SearchBarProps } from "../types";

export const usePresenter = ({ onChange, value }: SearchBarProps) => {
	const status = searchStorage.useStatus();

	return {
		value: value ?? "",
		onChange: (e: ChangeEvent<HTMLInputElement>) => {
			onChange(e.currentTarget.value);
		},
		onReset: () => {
			onChange("");
		},
		loading: status === "loading",
	};
};

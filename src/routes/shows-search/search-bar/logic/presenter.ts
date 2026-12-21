import type { ChangeEvent } from "react";

import { track } from "~/libs/analytics";
import { searchStorage } from "~/routes/shows-search/storages/shows";

import type { SearchBarProps } from "../types";

export const usePresenter = ({ onChange, value }: SearchBarProps) => {
	const status = searchStorage.useStatus();
	const currentValue = value ?? "";

	const trackIfCleared = (next: string) => {
		if (currentValue.trim().length > 0 && next.trim().length === 0) {
			track("searchCleared");
		}
	};

	return {
		value: currentValue,
		onChange: (e: ChangeEvent<HTMLInputElement>) => {
			const next = e.currentTarget.value;
			trackIfCleared(next);
			onChange(next);
		},
		onReset: () => {
			trackIfCleared("");
			onChange("");
		},
		loading: status === "loading",
	};
};

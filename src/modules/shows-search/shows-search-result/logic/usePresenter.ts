import { useLocalPagination } from "~/shared/utils/useLocalPagination";
import type { ShowsSearchResultProps } from "../types";

export const usePresenter = ({
	requestResult,
	status,
}: ShowsSearchResultProps) => {
	const pagination = useLocalPagination(requestResult);
	return {
		status,
		...pagination,
	};
};

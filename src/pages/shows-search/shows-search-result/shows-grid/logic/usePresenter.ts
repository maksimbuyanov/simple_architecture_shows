import { useShowCardVariant } from "~/pages/shows-search/utils/useShowCardVariant";

export const usePresenter = () => {
	const variant = useShowCardVariant();
	return { variant };
};

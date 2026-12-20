import { useShowCardVariant } from "~/routes/shows-search/utils/useShowCardVariant";

export const usePresenter = () => {
	const variant = useShowCardVariant();
	return { variant };
};

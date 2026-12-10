import { useShowCardVariant } from "~/modules/shows-search/logic/useShowCardVariant";

export const usePresenter = () => {
	const variant = useShowCardVariant();
	return { variant };
};

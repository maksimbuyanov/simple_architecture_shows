import { useShowCardVariant } from "~/pages/shows-search/logic/useShowCardVariant";

export const usePresenter = () => {
	const variant = useShowCardVariant();
	return { variant };
};

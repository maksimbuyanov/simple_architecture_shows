import { useAppData } from "./useAppData";
import { useUnauthorizedHandler } from "./useUnauthorizedHandler";

/** Композиция сквозных сценариев приложения */
export const usePresenter = () => {
	useUnauthorizedHandler();
	useAppData();
};

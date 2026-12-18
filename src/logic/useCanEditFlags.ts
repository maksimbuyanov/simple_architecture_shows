import { useIsAdmin } from "./useIsAdmin";

/** Доступ к странице флагов — только backend-администратору */
export const useCanEditFlags = (): boolean => useIsAdmin();

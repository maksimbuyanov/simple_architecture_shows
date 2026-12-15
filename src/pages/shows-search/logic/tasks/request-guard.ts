import { RequestGuard } from "~/utils/request-guard/request-guard";

/** Общий guard поиска: поиск, пагинация и жанры отменяют друг друга */
export const searchRequestGuard = RequestGuard.create();

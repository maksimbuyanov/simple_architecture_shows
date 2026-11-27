import { RequestGuard } from "~/core/RequestGuard";

/** Общий guard поиска: поиск, пагинация и жанры отменяют друг друга */
export const searchRequestGuard = RequestGuard.create();

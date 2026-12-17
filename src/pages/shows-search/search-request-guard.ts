import { RequestGuard } from "~/utils/request-guard/request-guard";

/**
 * Общий guard поиска: поиск, пагинация и жанры отменяют друг друга.
 * Кандидат на отказ — задача со звёздочкой в docs/homework/homework-4.md.
 */
export const searchRequestGuard = RequestGuard.create();

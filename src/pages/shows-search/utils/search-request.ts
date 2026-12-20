import { createLatestRequest } from "~/utils/createLatestRequest";

/**
 * Отдельная группа отмены для выдачи каталога: поиск, пагинация и жанры
 * обновляют один и тот же результат и поэтому отменяют друг друга.
 * Для параллельных сущностей нужна своя группа через createLatestRequest.
 */
export const beginSearchRequest = createLatestRequest();

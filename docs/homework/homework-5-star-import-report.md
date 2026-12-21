# Проверка импортов страниц

После переноса импортов контракта в backend-client осталось три нарушения import-paths. Прямых зависимостей страниц от backend и соседних страниц нет.

## Импорты из родительского уровня · 3

| Файл и строка | Сейчас | Целевой путь |
| --- | --- | --- |
| [analytics/events-browser/events-filters/types.ts:1](../../src/routes/analytics/events-browser/events-filters/types.ts#L1) | `../utils/types` | `~/routes/analytics/events-browser/utils/types` |
| [analytics/users-analytics/user-history/types.ts:1](../../src/routes/analytics/users-analytics/user-history/types.ts#L1) | `../utils/types` | `~/routes/analytics/users-analytics/utils/types` |
| [analytics/users-analytics/users-section/types.ts:1](../../src/routes/analytics/users-analytics/users-section/types.ts#L1) | `../utils/types` | `~/routes/analytics/users-analytics/utils/types` |

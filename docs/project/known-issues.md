# Известные проблемы

Раздел для проблем, которые нужно разобрать отдельно. Статус «открыта» —
исправление ещё не делалось, «решена» — исправление в коде и проверено.

## 1. Поиск: TVmaze отдавал только 10 результатов — решена

**Статус:** решена (2026-12-10).
**Записано:** 2026-12-05.
**Приоритет:** средний — это не падение, а несоответствие ожиданиям UX.

### Симптом

При поиске по строке на экране ровно **10 карточек**, пагинации нет.
Без поискового запроса каталог листается на много страниц, пагинация работает.

### Причина

TVmaze `/search/shows?q=` жёстко ограничен 10 результатами и не поддерживает
пагинацию. Проверено curl 2026-12-05: `q=dark`, `q=and`, `q=love`, `q=the`,
`q=star`, `q=a`, `q=game` дают ровно 10 записей, а `&page=2`, `&limit=50`,
`&pageSize=50` игнорируются. Это подтверждают официальные треды TVmaze:
[API pagination](https://www.tvmaze.com/threads/4352/api-pagination#1) и
[Why is the search endpoint limited to 10 results](https://www.tvmaze.com/threads/4861/why-is-the-searchshowsq-query-endpoint-limited-to-10-results#1).

Ограничение было не в `paginateKnown` и не в UI: при `PAGE_SIZE = 12` и
`totalItems = 10` получалось `totalPages = 1`, `hasNext = false`, поэтому
компонент `Pagination` не рендерился.

### Решение

Поиск переведён с `/search/shows` на индекс каталога с фильтром по названию:
`GET /shows?q=<query>` отдаёт все совпадения, Service Worker кэширует их
(`tvmaze:shows-by-name:<query>`) и режет на страницы по 12 через
`paginateKnown`. Каталог без запроса по-прежнему листается через
`browseMode` (`/shows?page=N`).

- `src/backend/tvmaze/client.ts` — `searchShows` вызывает `/shows?q=`.
- `src/backend/service/shows-service.ts` — `loadSearch`/`searchMode`, ключ кэша
  `tvmaze:shows-by-name:<query>`.
- `src/backend/service/paginate.ts` — `paginateKnown` без изменений.
- `src/modules/shows-search/shows-search-result/**` — пагинация по `totalPages`.
- Тесты: `src/backend/tvmaze/__test__/client.test.ts`,
  `src/backend/service/__test__/shows-service.test.ts`.

Проверено вручную: поиск отдаёт полную выдачу, пагинация появляется,
а список жанров строится по всей выдаче, а не по первым 10 шоу.

### Как проверить

1. DevTools → Application → Service Workers → Inspect; в консоли воркера:
   ```js
   const data = await (await fetch("https://api.tvmaze.com/shows?q=girls")).json();
   data.length; // > 10
   data.slice(0, 5).map((show) => show.name);
   ```
2. В приложении поискать `girls`: появляется счётчик «Найдено: N», пагинация
   и по 12 карточек на страницу.
3. Если проверяешь сразу после смены запроса — очистить IndexedDB `cache`
   (TTL 5 минут) или подождать.

### Ограничения и что осталось

- `/shows?q=` не описан в [документации TVmaze](https://www.tvmaze.com/api#show-index):
  эндпоинт заявлен как индекс каталога по `page`. Фильтрация по `q` работает
  фактически, но может измениться. Если сломается — вернуться к вариантам:
  честная подсказка про 10 результатов или локальный индекс каталога.
- Порядок выдачи — по id каталога, а не по релевантности. При необходимости
  сортировать локально (например, сначала `startsWith`, затем `includes`).
- Кириллица (`андр`) по-прежнему может давать 0: TVmaze ищет по оригинальным
  названиям, русские варианты не индексируются. Это отдельный вопрос, не про
  пагинацию.
- Старый `/search/shows` в коде больше не используется.

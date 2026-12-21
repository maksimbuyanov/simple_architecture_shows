# Как настроить линтер

[defaults.json](defaults.json) поставляется вместе с плагином. Для своего проекта создайте **simple-architecture.json в каталоге, из которого запускаете проверку**. Укажите только отличия. Поиска вверх по дереву нет. Нужен обычный JSON без комментариев.

Каждое указанное поле целиком заменяет значение по умолчанию. Например, `"pageFolders": ["screens"]` оставит только `screens/`. Для поддержки обеих папок укажите `["routes", "screens"]`. Неизвестный ключ, неподходящий тип или некорректное регулярное выражение завершают команду с кодом 2.

## Исходники и входы

| Поле | По умолчанию | Как применять |
| --- | --- | --- |
| `source` | `"src"` | Папка внутри проекта. Для `"client/src"` алиас указывает на `client/src/`, а аргумент команды выглядит как `client/src/routes/catalog`. |
| `alias` | `"~"` | Один префикс без слеша. Значение `"@"` превращает `@/libs/api` в путь от корня исходников. Алиасы сборщика автоматически не читаются. |
| `pageFolders` | `["routes"]` | Список имён каталогов экранов в корне и modules. Внутри flow шаги всегда в `routes/`. Имя `pages` и имена других слоёв зарезервированы. |
| `view` | `"index.tsx"` | Имя UI-входа App, route, component и UI-примитива. Допустимы расширения tsx, jsx, ts и js. |
| `entry` | `"index.ts"` | Входы feature, lib, flow, устройств router и папок функций. Расширение js переключает также main на js/jsx, presenter и types на js. |

Например, для JavaScript-приложения с `client/main.jsx`, `client/app/index.jsx`, `client/screens/login/index.jsx` и `client/libs/api/index.js` подойдёт такой файл.

```json
{
  "source": "client",
  "alias": "@",
  "pageFolders": ["screens"],
  "view": "index.jsx",
  "entry": "index.js",
  "uiImports": ["react", "react-dom"]
}
```

## Пакеты

| Поле | По умолчанию | Пример |
| --- | --- | --- |
| `globalImports` | `[]` | `["date-fns"]` разрешает прямой импорт пакета и подпутей во всех слоях. |
| `uiImports` | `[]` | `["react", "react-dom"]` разрешает, например, `react-dom/client`. Запрет UI в tasks, обычных utils, storages и core сохраняется. |

Указывайте полное имя пакета, включая scope, например `@vendor/ui`. Оно охватывает `@vendor/ui/button`, но не `@vendor/ui-extra`. Повторять `uiImports` в `globalImports` не требуется. Один лишь `globalImports` не помечает пакет как UI. Прочие пакеты подключайте в libs. Линтер не проверяет установку пакетов.

## Имена

`filePattern` и `folderPattern` независимы. По умолчанию оба равны `"kebab-case"`. Для файла проверяется имя без расширения, для `index.module.css` проверяется `index`. Стандартные входы определяются своими настройками. Лимит 120 строк не меняется.

| Значение | Пример |
| --- | --- |
| `"kebab-case"` | `save-filters.ts` |
| `"camelCase"` | `saveFilters.ts` |
| `"snake_case"` | `save_filters.ts` |
| `"^[a-zA-Z][a-zA-Z0-9-]*$"` | `SaveFilters.ts` или `save-filters.ts` |

Своя строка передаётся в `new RegExp` без флагов. Укажите якоря для полного совпадения. Обратный слеш в JSON удваивается. Пример для файлов в camelCase и папок в kebab-case — `{"filePattern":"camelCase"}`.

## Исключения для libs

`libraryExports` по умолчанию равно `[]`. Указывайте точные пути от `source` без алиаса, расширения и index. Разрешение на один вход не открывает его соседей. Публичные UI-примитивы `libs/ui-kit/button` доступны автоматически.

`librarySources` по умолчанию равно `{}`. Ключ — путь к lib, значение — массив внешних каталогов относительно **папки исходников**. Это разрешение на относительный импорт из конкретной lib. Внешние файлы не сканируются.

```json
{
  "libraryExports": ["libs/backend-client/types"],
  "librarySources": {
    "libs/backend-client": ["../backend/contract"]
  }
}
```

При `source: "src"` файл `src/libs/backend-client/types.ts` может реэкспортировать типы из `../../../backend/contract/types`. Продуктовый код получает их через `~/libs/backend-client/types`. Путь `../backend/contract-old` и прямой доступ другой lib к контракту останутся закрыты.

[Полный пример](example.json) · [Команды](README.md) · [Загрузка настроек](engine/config.js)

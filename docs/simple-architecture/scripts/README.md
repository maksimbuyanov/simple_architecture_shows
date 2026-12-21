# Проверка Simple Architecture

Скопируйте комплект в `docs/simple-architecture`. Нужен Node.js 22.20 или новее. Из корня приложения выполните `npm install --prefix docs/simple-architecture`. В [архиве плагина](plugin/README.md) парсер уже есть.

## Команды для package.json

Добавьте нужные строки в существующий раздел `scripts` корневого package.json. Все команды запускаются из папки приложения.

```json
{
  "scripts": {
    "arch": "node docs/simple-architecture/scripts/check.js",
    "arch:json": "npm run --silent arch -- --json",
    "arch:graph": "npm run --silent arch -- --graph reports/graph.json",
    "arch:log": "npm run --silent arch -- --output reports/arch.log",
    "arch:ci": "npm run --silent arch -- --json --output reports/arch.json --graph reports/graph.json",
    "arch:test": "npm test --prefix docs/simple-architecture"
  }
}
```

| Команда | Результат |
| --- | --- |
| `npm run arch` | Весь проект |
| `npm run arch -- src/routes/auth` | Замечания для одного route |
| `npm run arch -- src/routes/auth/index.tsx` | Замечания для одного файла |
| `npm run arch -- --output reports/arch.log` | Текст в терминале и файле |
| `npm run arch -- src/app --json --output reports/app.json --graph reports/graph.json` | Отчёт для App и полный граф |
| `npm run arch -- --help` | Справка |

Можно выполнить `node docs/simple-architecture/scripts/check.js` с теми же аргументами без разделителя npm `--`. Для чистого JSON в терминале используйте `npm run --silent arch -- --json`.

## Отчёт

```text
src/routes/catalog/index.tsx:8 — Перенесите вызов task в logic/presenter.ts.
  docs/simple-architecture/scripts/components/README.md
```

Первая строка содержит путь, номер строки и рекомендацию. Вторая ведёт к описанию проверки. В JSON у каждого замечания есть `rule`, `file`, `line`, `message`, `doc`. Путь `doc` отсчитывается от корня комплекта. В `coverage` указан размер области каждой проверки. Один файл может учитываться несколько раз.

- Код 0 означает, что замечаний нет.
- Код 1 означает, что найдены нарушения.
- Код 2 означает неполную проверку, например ошибку разбора, конфига или записи. Ошибки разбора выводятся для всего проекта.

`--output путь` сохраняет копию полного отчёта, включая замечания из stderr. Формат задаёт `--json`, расширение файла на него не влияет. `--graph путь` отдельно сохраняет граф в JSON. Папки создаются автоматически, существующие файлы отчётов перезаписываются. Используйте разные пути вне исходников. Относительные пути отсчитываются от текущего каталога.

## Граф

При проверке одного файла сканер всё равно читает весь проект. В графе остаются все `directories` и `files`. Для каждого файла указаны слой `layer`, роль `role`, область `scope`, владелец UI `owner`, результат разбора `parsed` и входящие связи `importedBy`. Например, для `routes/catalog/index.tsx` в `importedBy` может быть `src/app/router.ts`.

В `imports` видны исходный путь `spec`, строка, вид импорта, имена до и после переименования, признак `typeOnly` и найденный файл `target`. Поле `resolution` различает `local`, внешний пакет `package`, выход за исходники `outside`, ненайденный файл `unresolved` и вычисляемый путь `dynamic`. Только для `local` есть точный путь к файлу. Граф не содержит текст исходников или AST.

## Настройка и покрытие

По умолчанию достаточно исходников с [целевой структурой](../structure.ts). Если проект использует другой алиас или UI-фреймворк, создайте `simple-architecture.json` рядом с корневым package.json.

```json
{
  "alias": "@",
  "uiImports": ["react", "react-dom"]
}
```

[Все настройки с примерами](configuration.md) · [Пример JSON](example.json) · [Значения по умолчанию](defaults.json) · [Границы автоматической проверки](coverage.md)

- Структуру проекта проверяют [structure](structure/README.md), [main](main/README.md), [app](app/README.md) и [libs](libs/README.md).
- Доступ проверяют [access](access/README.md), [routes](routes/README.md), [components](components/README.md) и [features](features/README.md).
- Поведение проверяют [logic](logic/README.md), [tasks](tasks/README.md), [storages](storages/README.md) и [utils](utils/README.md).
- Общие правила описаны в [imports](imports/README.md) и [naming](naming/README.md). [Расширения](../addons/README.md) подключаются автоматически.

[Как устроен обход файлов](engine/README.md) · [Сборка плагина](plugin/README.md)

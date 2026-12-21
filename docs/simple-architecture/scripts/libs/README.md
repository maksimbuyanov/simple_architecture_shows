# libs

Снаружи доступен публичный вход lib. Внутренние импорты указывают относительный путь до файла. Core не импортирует UI и adapters. UI Kit размещается в `libs/ui-kit/`. Разрешены `~/libs/ui-kit` и прямой вход UI-примитива, например `~/libs/ui-kit/button`. Внутренние файлы остаются закрыты.

Проверяются циклы импортов значений внутри libs. Core не может подключать UI Kit и цепочки своих utils с зависимостями от UI, adapters или core. Состав папок проверяет [structure](../structure/README.md).

## Нарушение

Task импортирует `~/libs/shows-api/core/request`.

## Исправление

Экспортировать `search` из `libs/shows-api/index.ts`. В task использовать `import { search } from "~/libs/shows-api"`.

## Дополнительные входы и внешние исходники

`libraryExports` открывает дополнительный путь к типам, а `librarySources` разрешает конкретной lib читать внешний контракт.

```json
{
	"libraryExports": ["libs/backend-client/types"],
	"librarySources": {
		"libs/backend-client": ["../backend/contract"]
	}
}
```

Публичный путь к типам — `~/libs/backend-client/types`. Напрямую читать файлы из `backend/contract` по относительному пути может только `backend-client`. Скрипт не сканирует этот внешний каталог.

[Подробнее о правиле](../../src/libs/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)

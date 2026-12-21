# src/app/providers

Провайдеры контекста приложения. Каждый файл подключает и настраивает одну зависимость для дерева UI.

## Может импортировать

1. Публичные API libs, разрешённые UI-пакеты и настройки App.

## Кто использует

1. `app/index.tsx` или другой provider внутри App. Потомки получают значения через API контекста.

## Запрещено

1. Загрузка бизнес-данных через tasks и storages.
2. Прямой импорт файлов из `app/providers` в routes и features.

## Пример

`app/providers/theme.tsx` подключает `ThemeProvider` из `~/libs/ui-kit`. В `app/index.tsx` он доступен через `./providers/theme`.

[App](../README.md)

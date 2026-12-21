# src/routes/page-name/styles.css

Локальные стили component. Имя файла зависит от инструмента сборки, например `styles.css` или `index.module.css`.

## Может импортировать

1. Собственные правила оформления и общие токены UI Kit через его публичный API.

## Кто использует

1. Собственный `index.tsx`. Глобальные стили подключает App.

## Запрещено

1. Зависимость от внутренних классов соседнего component или другого route.

## Пример

В `routes/catalog/index.tsx` подключение выглядит как `import "./styles.css"`.

[View](index.md) · [App](../../app/README.md)

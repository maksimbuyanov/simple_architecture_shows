# structure

Проверяет [схему](../../structure.ts) по файлам и каталогам, включая пустые папки. В корне обязательны main, app и libs. В App нужны UI-вход, CSS и router или пара версий router. В корневой components не должно остаться UI. Проверяются состав layers, плоские storages и providers, входы папок функций, состав feature, lib, module и flow.

Проверка спускается по прямым дочерним components и вложенным components/ на любую глубину. Рядом с View допустимы types, стили, приватная logic и общие ресурсы. Если есть logic, в ней нужен presenter. Входы коллекций дополнительно проверяют [routes](../routes/README.md), [features](../features/README.md), [components](../components/README.md) и [libs](../libs/README.md).

## Пример

В `routes/catalog/card/logic/tasks/load.ts` есть действие, но у card нет своего входа. Добавьте `card/index.tsx` и `card/logic/presenter.ts`. Если действие нужно только родителю, перенесите его в `catalog/logic/tasks/`.

[Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)

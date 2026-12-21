# logic · Приватная логика

Проверяет путь presenter.ts, доступ в logic, зависимости от View и имена обработчиков в явно возвращаемых объектах. Учитывает функции и локальные переменные с функциями. Динамические имена проверяйте вручную.

- Допустимо — `pages/a/index.tsx → ./logic/presenter`.
- Нарушение — `pages/a/card/index.tsx → ../logic/presenter`.

[Описание слоя](../../src/pages/component/logic/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)

# main · Запуск

Отслеживает дублирование точки запуска и прямой доступ main к слоям за пределами app и libs.

- Допустимо — `main.ts → ./app`.
- Нарушение — `main.ts → ./pages/search`.

[Описание слоя](../../src/main.ts.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)

# byDevice · Версии интерфейса

Если у страницы, компонента или app/router есть папка mobile или desktop, проверяет оба входа и прямые импорты между версиями. Адаптивность стилей и независимость сборок проверяйте вручную.

- Допустимо — `pages/map/mobile/index.tsx → ~/pages/map/components/pin`.
- Нарушение — `pages/map/mobile/index.tsx → ../desktop`.

[Описание слоя](../README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../../../scripts/README.md)

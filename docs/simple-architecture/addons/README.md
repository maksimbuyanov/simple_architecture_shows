# Дополнения к Simple Architecture

[Основа](../README.md) · [Сочетание типов](structure.ts) · [Параметры запуска](../scripts/README.md)

Подключайте только то, что описывает структуру конкретного приложения. По умолчанию список дополнений пуст. Команда из корня проекта включает их на один запуск.

```sh
node docs/simple-architecture/scripts/check.js --addons=modules,flows,byDevice
```

| Когда нужно                                       | Документация                             | Типы                                | Проверка                               |
| ------------------------------------------------- | ---------------------------------------- | ----------------------------------- | -------------------------------------- |
| Независимые возможности относятся к одному домену | [modules](modules/src/modules/README.md) | [WithModules](modules/structure.ts) | [modules](modules/scripts/README.md)   |
| Несколько экранов ведут к одному результату       | [flows](flows/src/flows/README.md)       | [WithFlows](flows/structure.ts)     | [flows](flows/scripts/README.md)       |
| Различия между устройствами меняют композицию     | [byDevice](byDevice/README.md)           | [DevicePage](byDevice/structure.ts) | [byDevice](byDevice/scripts/README.md) |

## Пример сочетания

```text
src/modules/auth/flows/sign-up/
  index.ts
  routes/
    enter-details/
      index.tsx
      desktop/index.tsx
      mobile/index.tsx
    confirm-email/index.tsx
  storages/draft.ts
```

Модуль владеет авторизацией. Регистрация хранит черновик до завершения сценария. Различия устройств затрагивают только первый шаг. Выбор папки делайте по этим трём вопросам независимо. [Исполняемый пример](../scripts/engine/combined.test.js) проверяет и корректную композицию, и нарушения границ.

Типы подключаются явно. Для приложения только со сценариями достаточно пересечения `Src & WithFlows`. Для линтера укажите `"addons": ["flows"]` в конфигурации. Порядок перечисления не влияет на результат.

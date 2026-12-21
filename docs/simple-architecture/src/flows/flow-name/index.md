# src/flows/flow-name/index.ts

Публичная точка входа flow. Определяет последовательность и адреса шагов.

## Может импортировать

1. Корневые components собственных [routes](routes/README.md) по папке и API навигации.

## Кто использует

1. Router приложения. Для flow внутри module используется полный путь с именем module.

## Запрещено

1. Импорт приватных файлов шагов и маршрутов другого flow.
2. Экспорт внутренних tasks или storages для использования за пределами flow.

## Пример

```ts
import { Confirm } from "./routes/confirm"
import { Email } from "./routes/email"

export const verifyEmail = [
  { path: "email", component: Email },
  { path: "confirm", component: Confirm },
]
```

[Flow](../README.md)

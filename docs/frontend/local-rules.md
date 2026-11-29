# Соглашения Stackwright

Используй [импортированные правила](rules.md) и строгий TypeScript.
Для компонентов с запросами отделяй Container от View, когда это упрощает
экран. Структуру страниц и Redux можно сверять с `~/projects/ms-leads`.
Стили компонентов хранятся в `*.module.scss`, общие стили — в `*.scss`.
Дизайн-токены находятся в `frontend/src/theme.scss`.

## Redux

- Стор и типизированные хуки находятся в `frontend/src/store/index.ts`.
- Каждый слайс находится в `frontend/src/store/slices/<slice>/index.tsx`.
- Для каждого API-запроса создавай отдельный файл
  `frontend/src/store/slices/<slice>/api/<request>.ts` с `createAsyncThunk`.
  Например, проверка платформы находится в `welcomeSlice/api/platformStatus.ts`.
- Очерёдность вызовов и ожидание результатов определяет вызывающий код.
  Именованные селекторы сопровождай коротким пояснением, как соседние.

## Инструменты и запуск

ESLint и Prettier перенесены из [Randosky/Palia](https://github.com/Randosky/Palia),
локальная версия конфигураций зафиксирована коммитом
`4177ca19b689be6cb5232aa0d5f587e890425253`. В ignore Prettier добавлен
`yarn.lock`. Менеджер пакетов — Yarn, версия указана в `packageManager`.
Проверь `lint`, `format:check`, `typecheck` и `build`.
Для TypeScript и IDE ставь зависимости в `frontend/` командой
`yarn --cwd frontend install --frozen-lockfile` из корня репозитория.

Rails обслуживает страницу и JSON API на одном origin. В development HTML
от Rails подключает клиентские модули Vite, в production Rails отдаёт сборку
из `backend/public/frontend/`. Запрашивай API относительными путями.
Передавай токен Rails в заголовке `X-CSRF-Token` для изменяющих запросов.

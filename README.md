# Stackwright

Платформа для перехода от Frontend-разработки к Fullstack-инженерии.
Ученик изучает связи между технологиями и применяет их в своём проекте TaskFlow,
от консольного приложения на Ruby до развёрнутого веб-сервиса.

## Локальный запуск

Нужны Docker Engine или Docker Desktop и Docker Compose v2.

```bash
test -f .env || cp .env.example .env
docker compose up --build --wait
```

Интерфейс и API открываются через Rails на [localhost:3000](http://localhost:3000).
Vite обслуживает модули и HMR в development. Для работы редактора и получения
типов React установите зависимости в `frontend/`.

```bash
corepack enable
yarn --cwd frontend install --frozen-lockfile
yarn --cwd frontend typecheck
```

Обычная регистрация создаёт аккаунт ученика. После первого входа можно
открыть каталог, а после публикации материалов — изучать темы и сохранять
прогресс, заметки и закладки. Пустой каталог наполняется через раздел
администратора. Создание администратора описано в
[руководстве по разработке](docs/devops/local-development.md).

- [Разработка, LAN и проверки](docs/devops/local-development.md)
- [Локальная production-сборка](docs/devops/production.md)
- [Архитектура и версии](ARCHITECTURE.md)
- [План развития](TODO.md) и [история изменений](CHANGELOG.md)

Требования хранятся в [v0.1](требования-1.md), [v0.2](требования-2.md) и
[v0.3](требования-3.md). Новые уточнения имеют приоритет.

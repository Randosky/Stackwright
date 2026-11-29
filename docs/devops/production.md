# Локальная production-сборка

Скопируйте `.env.example` в `.env`, если файла ещё нет. Сгенерируйте отдельно
пароль PostgreSQL командой `openssl rand -hex 32` и ключ Rails командой
`openssl rand -hex 64`. Запишите результаты в
`STACKWRIGHT_PROD_DB_PASSWORD` и `STACKWRIGHT_SECRET_KEY_BASE` в `.env`.

```bash
docker compose -f compose.production.yaml up --build --wait
```

По умолчанию Rails обслуживает UI и API на `http://127.0.0.1:3000`.
Для доверенной LAN используется `STACKWRIGHT_BIND_IP`, при необходимости
переопределяется `STACKWRIGHT_PROD_PORT`. Для локального DNS-имени добавьте его
в `STACKWRIGHT_ALLOWED_HOSTS`.

Vite собирает клиент при сборке Docker-образа. Docker копирует результат
в `backend/public/frontend/` внутри Rails-образа, по абсолютному пути
`/rails/public/frontend/`. Rails обслуживает эти ресурсы. Разделы Changelog
и To-do читают встроенные в образ копии документов через API администратора.

Чтобы собрать те же ресурсы непосредственно в `backend/public/frontend/`
локального репозитория, выполните `yarn --cwd frontend build:rails`.

Для [создания администратора](local-development.md#первый-администратор)
используйте ту же задачу с командой `docker compose -f compose.production.yaml exec`.
Production использует собственный именованный volume PostgreSQL.
Команда `docker compose -f compose.production.yaml down` останавливает сервисы
с сохранением volume.

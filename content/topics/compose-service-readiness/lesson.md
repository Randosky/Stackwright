## Старт зависимости

Имя сервиса `db` разрешается внутри общей сети Compose. Внутри Rails-контейнера `localhost` — адрес самого Rails-контейнера. Даже когда контейнер базы запущен, PostgreSQL может ещё инициализировать данные.

```yaml
services:
  db:
    image: postgres:18
    # Здесь опущена передача POSTGRES_PASSWORD.
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1"]
      interval: 5s
      timeout: 3s
      retries: 10
  backend:
    build: ./backend
    depends_on:
      db:
        condition: service_healthy
```

В этом фрагменте Compose v2 ожидает успешную проверку БД перед стартом backend. `pg_isready` проверяет доступность сервера PostgreSQL; Rails всё равно проверяет свои подключения и готовит схему отдельно.

## Практика

В учебном TaskFlow сравни первый старт с краткой формой зависимости и с `service_healthy`. Критерий — по `docker compose ps` и `docker compose logs db backend` определяешь, где именно остановился запуск.

Для проверки открой материал [Первый запуск нестабилен](/explore/lab/lab-db-startup).

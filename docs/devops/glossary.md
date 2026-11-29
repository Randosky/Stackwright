# Глоссарий DevOps

- **Development Compose**. Контейнеры Vite, Rails и PostgreSQL с кодом для
  локальной разработки и обновлением при изменениях.
- **Production Compose**. Контейнер Rails с собранным UI и отдельный PostgreSQL.
- **LAN bind**. IP-адрес интерфейса хоста, на котором Docker публикует HTTP-порт.
- **Yarn**. Менеджер пакетов образа frontend. Версия задаётся `packageManager`
  в `frontend/package.json`, установка в образе — `yarn install --frozen-lockfile`.

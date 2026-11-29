# Архитектура

`backend/` содержит Rails API, сессии, модели Active Record и операции
публикации контента. `frontend/` содержит React, Redux и SCSS Modules.
PostgreSQL запускается отдельным сервисом с именованным volume.

Rails обслуживает HTML и API в обоих режимах. В development HTML подключает
Vite для JS, SCSS и HMR. API запрашивается с origin Rails. В production
Vite собирает HTML и хешированные ресурсы в `backend/public/frontend/`
внутри образа. Rails отдаёт стартовый HTML и поддерживаемые клиентские URL,
файлы из `/frontend/assets/` и JSON API.

- `GET /up` подтверждает запуск Rails.
- `GET /api/status` проверяет реальный запрос к PostgreSQL. Возвращает
  `200 {"status":"ready"}` или `503 {"status":"unavailable"}`.
- `GET /api/session` возвращает аккаунт и CSRF-токен. Rails запоминает
  идентификатор серверного сеанса в зашифрованном cookie. Выход удаляет сеанс.
- Регистрация создаёт ученика. Сервер проверяет права на административные
  маршруты, включая Changelog и To-do.
- Ученический API возвращает только опубликованные редакции. Заметки,
  закладки и прогресс извлекаются в пределах аккаунта.

Подробнее о [раздаче клиента и редакциях](decisions/0002-rails-entry-and-learning-revisions.md).

## Версии

- [Ruby 3.4.13](https://www.ruby-lang.org/en/news/2026/11/18/ruby-3-4-13-released/),
  [Rails 8.1.4.1](https://rubyonrails.org/2026/11/4/Rails-8.0.5.2-and-8.1.4.1-have-been-released)
  и Bundler 2.6.9.
- [PostgreSQL 18.7](https://www.postgresql.org/support/versioning/).
- Node.js 24.21.0, React 19.3.1, TypeScript 5.9.3 и [Vite 8](https://vite.dev/blog/announcing-vite8.html).
  Точные зависимости зафиксированы в `frontend/yarn.lock`
  и `backend/Gemfile.lock`.

Development и production используют отдельные Compose-проекты и volumes.

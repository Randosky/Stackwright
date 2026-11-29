# Архитектура Stackwright

Stackwright — модульный монолит с Rails, PostgreSQL и клиентом на React.
Полная схема запуска и границы ответственности описаны в
[обзоре архитектуры](docs/architecture/overview.md).
Обоснование раздельных сервисов разработки и единого HTTP-входа в production
зафиксировано в [ADR 0001](docs/architecture/decisions/0001-application-runtime.md).

Актуальные решения о Rails как точке входа и публикации контента приведены
в [ADR 0002](docs/architecture/decisions/0002-rails-entry-and-learning-revisions.md).

# Content as Code

PostgreSQL хранит материал, который читает работающее приложение. Каталог `content/` хранит тот же материал в Git. Это не два независимых источника: перенос явный.

## Команды

```bash
docker compose exec backend bin/rails content:validate
docker compose exec backend bin/rails content:import
docker compose exec backend bin/rails content:export
docker compose exec backend bin/rails content:diff
```

`content:import` требует `STACKWRIGHT_ADMIN_EMAIL` существующего администратора. В интерфейсе импорт идёт от вошедшего администратора и автору черновика записывает его.

Импорт создаёт или обновляет черновик. Ученик не видит его до публикации. Повторный импорт неизменившегося файла не создаёт новую редакцию. Если черновик правили в панели и контрольные суммы разошлись, импорт останавливается и откатывает весь набор.

`content:diff` печатает отличия и завершается с ошибкой, если они есть. Состояния: `new`, `update`, `unchanged`, `conflict`, `database_only`.

`content:export` пишет черновик, а если его нет — последнюю опубликованную редакцию. Личные заметки, прогресс и сеансы не экспортируются. Удаление файла не удаляет и не архивирует запись в базе.

## Файлы

```text
content/manifest.yaml
content/directions/<slug>.yaml
content/topics/<slug>/metadata.yaml
content/topics/<slug>/lesson.md
content/topics/<slug>/sources.yaml
content/roadmaps/<slug>.yaml
content/projects/taskflow/overview.md
content/projects/taskflow/milestones/<slug>.yaml
```

Необязательные файлы темы: `prerequisites.yaml`, `exercises.yaml`, `quiz.yaml`, `review.yaml`. Slug каталога темы совпадает с `metadata.yaml`.

Контрольная сумма — SHA-256 канонического JSON. В неё не входят номер редакции, даты, автор и `based_on_checksum`. Если в файле указан `checksum` и он не сходится с пересчётом, проверка не проходит.

В контейнере каталог смонтирован в `/rails/content`. Запись не выходит за этот корень, симлинки не читаются, YAML загружается через `YAML.safe_load`.

Практикум хранится в `content/explore/<slug>.yaml`. Форматы описаны в
[руководстве по практикуму](explore.md). Команда `bin/rails content:publish`
явно публикует проверенные импортированные черновики.

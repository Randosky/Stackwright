# Разработка

Из корня проекта запустите `docker compose up --build --wait` и откройте
`http://127.0.0.1:3000`. Rails отдаёт HTML и API с одного origin. HTML
подключает React-модули и HMR через Vite на порту 5173. Rails перезагружает код
из `backend/`, Vite обновляет клиент при изменении файлов `frontend/src/`.
После изменения зависимостей пересоберите соответствующий образ.

Для работы редактора включите Corepack и установите зависимости Yarn
из корня репозитория: `corepack enable && yarn --cwd frontend install --frozen-lockfile`.
Версия Yarn закреплена в `frontend/package.json`.

## Доступ из LAN

Установите `STACKWRIGHT_BIND_IP` в `.env` равным LAN-адресу компьютера,
например `192.168.1.42`. Для доступа через локальные DNS-имена перечислите
их в `STACKWRIGHT_ALLOWED_HOSTS` через запятую. Разрешите порты Rails и Vite
только доверенной локальной сети. После перезапуска откройте
`http://192.168.1.42:3000` с устройства в той же сети.

Для изменения порта страницы задайте `STACKWRIGHT_RAILS_PORT`.
`STACKWRIGHT_VITE_PORT` задаёт порт ресурсов и HMR. В старом `.env` этот
порт можно задавать переменной `STACKWRIGHT_DEV_PORT`.

## Команды

```bash
docker compose ps
docker compose logs -f backend
docker compose exec backend bin/rails console
docker compose exec backend bin/rails db:migrate
docker compose exec backend env RAILS_ENV=test bin/rails db:prepare
docker compose exec backend bin/rails test
docker compose exec backend bundle exec rubocop
docker compose exec backend bin/rails content:validate
docker compose exec backend bin/rails content:diff
docker compose exec frontend yarn lint
docker compose exec frontend yarn format:check
docker compose exec frontend yarn build
```

Если на Linux файлы принадлежат пользователю с UID/GID, отличными от 1000,
укажите свои значения в `STACKWRIGHT_UID` и `STACKWRIGHT_GID`.
`docker compose down` останавливает сервисы и сохраняет PostgreSQL volume.

## Первый администратор

Публичная регистрация создаёт аккаунт ученика. Создайте администратора
в терминале после запуска приложения. Команда считывает пароль без отображения
и запускается в отдельной оболочке, где значения переменных доступны только
до её завершения.

```bash
(
  read -rp 'Email администратора: ' STACKWRIGHT_ADMIN_EMAIL
  read -rsp 'Пароль администратора: ' STACKWRIGHT_ADMIN_PASSWORD
  printf '\n'
  export STACKWRIGHT_ADMIN_EMAIL STACKWRIGHT_ADMIN_PASSWORD
  docker compose exec -e STACKWRIGHT_ADMIN_EMAIL -e STACKWRIGHT_ADMIN_PASSWORD backend bin/rails stackwright:admin
)
```

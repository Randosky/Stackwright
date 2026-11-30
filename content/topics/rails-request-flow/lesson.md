## Граница HTTP

Маршрут связывает метод и путь с действием. Контроллер определяет ответ, а работа с хранилищем остаётся в модели или операции. Для первого локального прототипа TaskFlow достаточно вернуть пустой массив. Контракт результата получится проверить до появления базы.

## Минимальный пример для Rails 8.1

```ruby
# config/routes.rb
Rails.application.routes.draw do
  resources :tasks, only: :index
end

# app/controllers/tasks_controller.rb
class TasksController < ApplicationController
  def index
    render json: []
  end
end
```

Выполни `bin/rails routes -g tasks`, затем `curl -i http://127.0.0.1:3000/tasks`. В рабочем многопользовательском TaskFlow список должен быть ограничен задачами текущего аккаунта.

## Практика

Подтверди существование одного GET-маршрута и тела `[]`, проверь код ответа и Content-Type. Добавь request-тест, который останется полезным после подключения данных.

Для проверки открой материал [Путь запроса HTTP](/explore/simulation/http-lifecycle).

require "test_helper"

class LearningCatalogTest < ActionDispatch::IntegrationTest
  PASSWORD = "stackwright-test-password"
  SOURCES = %w[https://example.org/one https://example.org/two https://example.org/three].freeze

  setup do
    admin = User.create!(name: "Администратор", email: "admin@example.com", password: PASSWORD, role: :admin)
    student = User.create!(name: "Ученик", email: "student@example.com", password: PASSWORD)
    @admin = signed_in_as(admin)
    @student = signed_in_as(student)

    submit(@admin, :post, "/api/admin/directions", params: { direction: { title: "Основы" } })
    assert_equal 201, @admin.response.status, @admin.response.body
    @direction_id = @admin.response.parsed_body.fetch("id")
  end

  test "ученик видит только утверждённую версию, прогресс сохраняется при публикации следующей" do
    topic_id = create_topic("Синтаксис", sources: [])
    @student.get "/api/topics/#{topic_id}"
    assert_equal 404, @student.response.status

    submit(@admin, :post, "/api/admin/topics/#{topic_id}/publish")
    assert_equal 422, @admin.response.status
    assert_match(/от 3 до 10/, @admin.response.parsed_body.fetch("error"))

    save_topic(topic_id, "Синтаксис", SOURCES)
    publish_topic(topic_id)

    assert_difference "ProgressEvent.count", 1 do
      submit(@student, :patch, "/api/topics/#{topic_id}/learning_state", params: {
        state: { status: "in_progress", theory_completed: true, note: "Личная заметка", bookmarked: true }
      })
    end
    assert_equal 200, @student.response.status
    assert_equal "Личная заметка", @student.response.parsed_body.fetch("note")

    @admin.get "/api/learning_states"
    assert_equal [], @admin.response.parsed_body

    save_topic(topic_id, "Обновлённый синтаксис", SOURCES)
    @student.get "/api/topics/#{topic_id}"
    assert_equal "Синтаксис", @student.response.parsed_body.fetch("title")
    publish_topic(topic_id)

    @student.get "/api/topics/#{topic_id}"
    assert_equal [ "Обновлённый синтаксис", 2 ], @student.response.parsed_body.values_at("title", "number")

    @student.get "/api/learning_states"
    state = @student.response.parsed_body.first
    assert_equal [ topic_id, "in_progress", true, true ],
      state.values_at("topicId", "status", "theoryCompleted", "bookmarked")
    assert_equal "Личная заметка", state.fetch("note")
    assert_equal 1, ProgressEvent.last.topic_revision.number
  end

  test "публикует карту с одной темой без зависимостей" do
    topic_id = create_topic("Начало")
    publish_topic(topic_id)

    submit(@admin, :post, "/api/admin/roadmaps", params: {
      direction_id: @direction_id, roadmap: { title: "Первые шаги", topic_ids: [ topic_id ], edges: [] }
    })
    assert_equal 201, @admin.response.status
    roadmap_id = @admin.response.parsed_body.fetch("id")

    submit(@admin, :post, "/api/admin/roadmaps/#{roadmap_id}/publish")
    assert_equal 200, @admin.response.status
    assert_empty @admin.response.parsed_body.fetch("edges")
  end

  test "публикация карты отклоняет обязательный цикл и оставляет черновик закрытым" do
    first = create_topic("Первая тема")
    second = create_topic("Вторая тема")
    publish_topic(first)
    publish_topic(second)
    edges = [
      { from: first, to: second, kind: "required" },
      { from: second, to: first, kind: "required" }
    ]
    roadmap = { title: "Маршрут", topic_ids: [ first, second ], edges: edges }

    submit(@admin, :post, "/api/admin/roadmaps", params: { direction_id: @direction_id, roadmap: roadmap })
    assert_equal 201, @admin.response.status
    roadmap_id = @admin.response.parsed_body.fetch("id")

    submit(@admin, :post, "/api/admin/roadmaps/#{roadmap_id}/publish")
    assert_equal 422, @admin.response.status
    assert_match(/образуют цикл/, @admin.response.parsed_body.fetch("error"))
    @student.get "/api/catalog/#{roadmap_id}"
    assert_equal 404, @student.response.status

    roadmap[:edges] = [ edges.first ]
    submit(@admin, :patch, "/api/admin/roadmaps/#{roadmap_id}", params: { roadmap: roadmap })
    assert_equal 200, @admin.response.status
    submit(@admin, :post, "/api/admin/roadmaps/#{roadmap_id}/publish")
    assert_equal 200, @admin.response.status

    @student.get "/api/catalog/#{roadmap_id}"
    assert_equal 200, @student.response.status
    result = @student.response.parsed_body
    assert_equal [ first, second ], result.fetch("topicIds")
    assert_equal [ edges.first.stringify_keys ], result.fetch("edges")
    assert_equal %w[fundamentals fundamentals], result.fetch("topics").pluck("level")

    @student.get "/api/catalog"
    assert_equal [ roadmap_id ], @student.response.parsed_body.fetch("roadmaps").pluck("id")
  end

  test "отклонённый прогресс не создаёт запись и не попадает в историю" do
    topic_id = create_topic("Практика")
    publish_topic(topic_id)

    assert_no_difference [ "TopicLearningState.count", "ProgressEvent.count" ] do
      submit(@student, :patch, "/api/topics/#{topic_id}/learning_state", params: { state: { status: "invalid" } })
    end
    assert_equal 422, @student.response.status
    @student.get "/api/learning_states"
    assert_equal [], @student.response.parsed_body
  end

  private
    def submit(client, method, path, params: {})
      client.get "/api/session"
      assert_equal 200, client.response.status
      headers = { "X-CSRF-Token" => client.response.parsed_body.fetch("csrfToken") }
      client.public_send(method, path, params: params, headers: headers, as: :json)
    end

    def signed_in_as(user)
      client = open_session
      submit(client, :post, "/api/session", params: { account: { email: user.email, password: PASSWORD } })
      assert_equal 200, client.response.status
      client
    end

    def create_topic(title, sources: SOURCES)
      submit(@admin, :post, "/api/admin/topics", params: {
        direction_id: @direction_id,
        topic: { title: title, level: "fundamentals", body: "Учебный материал", sources: sources }
      })
      assert_equal 201, @admin.response.status
      @admin.response.parsed_body.fetch("id")
    end

    def save_topic(id, title, sources)
      submit(@admin, :patch, "/api/admin/topics/#{id}", params: {
        topic: { title: title, level: "fundamentals", body: "Учебный материал", sources: sources }
      })
      assert_equal 200, @admin.response.status
    end

    def publish_topic(id)
      submit(@admin, :post, "/api/admin/topics/#{id}/publish")
      assert_equal 200, @admin.response.status
    end
end

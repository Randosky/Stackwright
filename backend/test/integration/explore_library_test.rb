require "test_helper"
require "fileutils"

class ExploreLibraryTest < ActionDispatch::IntegrationTest
  PASSWORD = "stackwright-test-password"
  SOURCES = %w[https://example.org/a https://example.org/b https://example.org/c].freeze

  setup do
    @root = Pathname(Dir.mktmpdir("stackwright-explore"))
    @root.join("manifest.yaml").write("format: 1\n")
    @root.join("explore").mkpath
    @admin = User.create!(name: "Администратор", email: "admin@example.com", password: PASSWORD, role: :admin)
    @learner = User.create!(name: "Ученик", email: "learner@example.com", password: PASSWORD)
    @client = signed_in_as(@learner)
  end

  teardown do
    FileUtils.remove_entry(@root)
  end

  test "материал появляется после публикации и переиздаётся под тем же идентификатором" do
    first = entry("event-loop", related: [ "task-queue" ])
    second = entry("task-queue")
    write_entry(first)
    write_entry(second)

    get "/api/explore"
    assert_response :unauthorized
    get "/api/explore/search", params: { q: "прежний" }
    assert_response :unauthorized

    Content::Importer.call(author: @admin, root: @root)
    assert_equal "unchanged", diff_state("event-loop")
    assert_empty items("/api/explore")
    assert_empty items("/api/explore/search", q: "прежний")

    assert_equal 2, Content::Publisher.call
    library = items("/api/explore")
    assert_equal [ "event-loop", "task-queue" ].sort, library.pluck("slug").sort
    event = library.find { |item| item["slug"] == "event-loop" }
    assert_equal first.fetch("related"), event.fetch("related")
    assert_equal SOURCES, event.dig("data", "sources")
    assert_equal library.pluck("slug").sort, items("/api/explore/search", q: "Англ").pluck("slug").sort

    revision = ExploreItem.find_by!(slug: "event-loop").published_revision
    write_entry(first.merge("body" => "Обновлённое объяснение", "based_on_checksum" => revision.checksum))
    assert_equal "update", diff_state("event-loop")
    Content::Importer.call(author: @admin, root: @root)
    assert_equal "Прежний текст", items("/api/explore").find { |item| item["slug"] == "event-loop" }.fetch("body")

    assert_equal 1, Content::Publisher.call
    assert_equal [ "task-queue" ], items("/api/explore/search", q: "прежний").pluck("slug")

    Content::Exporter.call(root: @root, only: { "explore" => [ "event-loop" ] })
    assert_not @root.join("directions").exist?
    assert_empty Content::Validator.new(Content::Package.load(@root)).errors
    assert_no_difference "ExploreRevision.count" do
      Content::Importer.call(author: @admin, root: @root)
    end
  end

  test "неверный переход симулятора блокирует импорт и ссылка на черновик не публикуется" do
    valid_term = entry("task-queue")
    write_entry(valid_term)
    write_entry(entry("event-loop").merge(
      "kind" => "simulation",
      "data" => {
        "initial" => "start",
        "states" => [ {
          "id" => "start", "title" => "Начало", "detail" => "Стек вызовов пуст.", "values" => {},
          "actions" => [ { "label" => "Дальше", "target" => "missing" } ]
        } ]
      }
    ))
    error = assert_raises(Content::ImportError) { Content::Importer.call(author: @admin, root: @root) }
    assert_match(/схеме simulation/, error.message)
    assert_empty ExploreItem.all

    write_entry(entry("event-loop"))
    Content::Importer.call(author: @admin, root: @root)
    ExploreItem.find_by!(slug: "event-loop").draft_revision.update!(related: [ "missing" ])

    error = assert_raises(Content::ImportError) { Content::Publisher.call }
    assert_match(/нельзя опубликовать ссылку/, error.message)
    assert_empty ExploreRevision.published
  end

  test "поиск выдаёт опубликованную тему, задания, свои заметки и закладки" do
    direction = LearningDirection.create!(title: "Backend")
    topic = direction.topics.create!(slug: "ruby-queues")
    SaveDraftOperation.call(topic, @admin, {
      title: "Очередь Ruby", body: "Работаем с задачами", level: "fundamentals",
      sources: SOURCES.map { |source| { "url" => source } },
      exercises: [ { "id" => "inspect", "title" => "Inspect queue", "goal" => "Найти обработчик", "reference" => "secret-answer" } ]
    })
    PublishRevisionOperation.call(topic)
    draft = direction.topics.create!(slug: "draft-topic")
    SaveDraftOperation.call(draft, @admin, { title: "draft-marker", level: "fundamentals" })
    @learner.topic_learning_states.create!(topic:, note: "Мой личный memomarker", bookmarked: true, status: "in_progress")

    other = User.create!(name: "Другой", email: "other@example.com", password: PASSWORD)
    other_client = signed_in_as(other)

    assert_empty items("/api/explore/search", q: "draft-marker")
    assert_empty items("/api/explore/search", q: "secret-answer")
    assert_empty items("/api/explore/search", q: "%")
    assert_equal [ "topic", "bookmark" ], items("/api/explore/search", q: "ruby").pluck("kind")
    assert_equal [ "topic" ], items("/api/explore/search", client: other_client, q: "ruby").pluck("kind")

    note = items("/api/explore/search", q: "memomarker").sole
    assert_equal "note", note.fetch("kind")
    assert_match(/memomarker/, note.dig("data", "match"))
    assert_equal "in_progress", note.dig("data", "status")
    assert_empty items("/api/explore/search", client: other_client, q: "memomarker")

    exercise = items("/api/explore/search", q: "Inspect").sole
    assert_equal "exercise", exercise.fetch("kind")
    assert_equal "/topics/#{topic.id}#exercise-inspect", exercise.dig("data", "href")
  end

  private
    def signed_in_as(user)
      client = open_session
      client.get "/api/session"
      token = client.response.parsed_body.fetch("csrfToken")
      client.post "/api/session", params: { account: { email: user.email, password: PASSWORD } },
        headers: { "X-CSRF-Token" => token }, as: :json
      assert_equal 200, client.response.status
      client
    end

    def items(path, client: @client, **params)
      client.get path, params: params
      assert_equal 200, client.response.status
      client.response.parsed_body.fetch("items")
    end

    def entry(slug, related: [])
      {
        "slug" => slug, "kind" => "term", "title" => slug, "summary" => "Краткая аннотация",
        "body" => "Прежний текст", "related" => related,
        "data" => { "aliases" => [ "Английское понятие" ], "sources" => SOURCES }
      }
    end

    def write_entry(attributes)
      @root.join("explore/#{attributes.fetch('slug')}.yaml").write(YAML.dump(attributes))
    end

    def diff_state(slug)
      entries = Content::Diff.call(root: @root).fetch(:entries)
      entries.find { |item| item[:slug] == slug }.fetch(:state)
    end
end

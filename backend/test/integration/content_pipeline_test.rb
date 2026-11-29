require "test_helper"
require "fileutils"

class ContentPipelineTest < ActionDispatch::IntegrationTest
  PASSWORD = "stackwright-test-password"

  setup do
    @root = Pathname(Dir.mktmpdir("stackwright-content"))
    FileUtils.cp_r(Content::Root.path.children, @root)
    @admin_user = User.create!(name: "Администратор", email: "admin@example.com", password: PASSWORD, role: :admin)
    @student = signed_in_as(User.create!(name: "Ученик", email: "student@example.com", password: PASSWORD))
    @admin = signed_in_as(@admin_user)
  end

  teardown do
    FileUtils.rm_rf(@root)
  end

  test "файлы учебного контента проходят проверку" do
    errors = Content::Validator.new(Content::Package.load(Content::Root.path)).errors

    assert_empty errors, errors.join("\n")
  end

  test "импорт создаёт черновик, публикация сохраняет прогресс, повторный импорт не плодит редакции" do
    Content::Importer.call(author: @admin_user, root: @root)
    topic = Topic.find_by!(slug: "http-messages")
    @student.get "/api/topics/#{topic.id}"
    assert_equal 404, @student.response.status

    assert_difference "TopicRevision.count", 0 do
      Content::Importer.call(author: @admin_user, root: @root)
    end

    Content::Publisher.call
    @student.get "/api/topics/#{topic.id}"
    assert_equal 200, @student.response.status
    body = @student.response.parsed_body
    exercise = body.fetch("exercises").first
    assert_equal 0, exercise.fetch("openedLevel")
    assert_nil exercise.fetch("reference")
    assert_equal 3, body.fetch("questions").size
    assert_not body.fetch("questions").first.key?("answer")

    submit(@student, :post, "/api/topics/#{topic.id}/exercises/#{exercise.fetch('id')}/hints")
    assert_equal 1, @student.response.parsed_body.fetch("openedLevel")
    assert_nil @student.response.parsed_body.fetch("reference")

    submit(@student, :post, "/api/topics/#{topic.id}/assessments", params: {
      answers: { "status-line" => "status-line", "safe-method" => "get", "missing-task" => "404" }
    })
    assert_equal [ 3, 3 ], @student.response.parsed_body.values_at("autoCorrect", "autoTotal")

    submit(@student, :post, "/api/topics/#{topic.id}/review", params: { review: { rating: "forgot" } })
    assert_equal 0, @student.response.parsed_body.fetch("successCount")
    assert_equal 1, @student.response.parsed_body.fetch("failureCount")

    published = topic.revisions.published.order(:number).last
    assert_no_difference "TopicRevision.count" do
      Content::Importer.call(author: @admin_user, root: @root)
    end
    assert_equal published.id, topic.revisions.published.order(:number).last.id
  end

  test "правка черновика в панели конфликтует с файлом и не затирает его" do
    Content::Importer.call(author: @admin_user, root: @root)
    topic = Topic.find_by!(slug: "http-messages")
    draft = topic.draft_revision
    draft.update!(title: "Черновик администратора", origin: "panel")

    error = assert_raises(Content::ImportError) { Content::Importer.call(author: @admin_user, root: @root) }
    assert_match(/конфликт/, error.message)
    assert_equal "Черновик администратора", topic.reload.draft_revision.title
  end

  test "ученик видит маршрут, контрольную точку и рекомендацию без чужих данных" do
    Content::Importer.call(author: @admin_user, root: @root)
    Content::Publisher.call
    topic = Topic.find_by!(slug: "http-messages")

    @student.get "/api/paths/fullstack"
    slug, topic_ids = @student.response.parsed_body.values_at("slug", "topicIds")
    assert_equal [ "fullstack", topic.id ], [ slug, topic_ids.first ]

    @student.get "/api/projects/taskflow"
    milestone = @student.response.parsed_body.fetch("milestones").first
    assert_equal "http-service", milestone.fetch("slug")
    assert_nil milestone.fetch("reference")

    submit(@student, :patch, "/api/topics/#{topic.id}/learning_state", params: {
      state: { status: "mastered", theory_completed: true, practice_completed: true }
    })
    @student.get "/api/recommendations"
    codes = @student.response.parsed_body.fetch("items").pluck("code")
    assert_includes codes, "milestone"

    @admin.get "/api/recommendations"
    assert_not_includes @admin.response.parsed_body.fetch("items").pluck("code"), "milestone"
  end

  private
    def submit(client, method, path, params: {})
      client.get "/api/session"
      headers = { "X-CSRF-Token" => client.response.parsed_body.fetch("csrfToken") }
      client.public_send(method, path, params:, headers:, as: :json)
    end

    def signed_in_as(user)
      client = open_session
      submit(client, :post, "/api/session", params: { account: { email: user.email, password: PASSWORD } })
      assert_equal 200, client.response.status
      client
    end
end

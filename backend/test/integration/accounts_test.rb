require "test_helper"

class AccountsTest < ActionDispatch::IntegrationTest
  PASSWORD = "stackwright-test-password"

  setup do
    @original_forgery_protection = ApplicationController.allow_forgery_protection
    ApplicationController.allow_forgery_protection = true
  end

  teardown do
    ApplicationController.allow_forgery_protection = @original_forgery_protection
  end

  test "регистрация требует CSRF, сохраняет роль ученика и меняет токен сеанса" do
    registration = {
      account: { name: "Ученик", email: " Learner@example.com ", password: PASSWORD, role: "admin" }
    }

    get "/admin/changelog"
    assert_redirected_to "/login"

    post "/api/register", params: registration, as: :json
    assert_response :bad_request
    assert_equal 0, User.count

    get "/api/session"
    assert_response :ok
    assert_nil response.parsed_body.fetch("user")
    anonymous_token = response.parsed_body.fetch("csrfToken")

    assert_difference "AccountSession.count", 1 do
      post "/api/register", params: registration, headers: csrf_headers(anonymous_token), as: :json
    end
    assert_response :created
    authenticated = response.parsed_body
    assert_equal "learner@example.com", authenticated.dig("user", "email")
    assert_equal "student", authenticated.dig("user", "role")
    refute_equal anonymous_token, authenticated.fetch("csrfToken")
    assert User.last.authenticate(PASSWORD)

    patch "/api/profile", params: { profile: { name: "Новое имя", theme: "dark" } },
      headers: csrf_headers("invalid"), as: :json
    assert_response :bad_request
    assert_equal "Ученик", User.last.name

    patch "/api/profile", params: { profile: { name: "Новое имя", theme: "dark", role: "admin" } },
      headers: csrf_headers(authenticated.fetch("csrfToken")), as: :json
    assert_response :ok
    assert_equal "Новое имя", response.parsed_body.fetch("name")
    assert_equal "dark", response.parsed_body.fetch("theme")
    assert_equal "student", response.parsed_body.fetch("role")

    get "/api/admin/catalog"
    assert_response :forbidden
    get "/api/admin/documents/changelog"
    assert_response :forbidden
    get "/admin/changelog"
    assert_response :forbidden
  end

  test "выход аннулирует серверный сеанс и ранее выданную cookie" do
    user = User.create!(name: "Ученик", email: "learner@example.com", password: PASSWORD)

    get "/api/session"
    post "/api/session", params: { account: { email: user.email, password: PASSWORD } },
      headers: csrf_headers(response.parsed_body.fetch("csrfToken")), as: :json
    assert_response :ok
    cookie_key = Rails.application.config.session_options.fetch(:key)
    previous_cookie = cookies[cookie_key]
    assert previous_cookie.present?

    assert_difference "AccountSession.count", -1 do
      delete "/api/session", headers: csrf_headers(response.parsed_body.fetch("csrfToken")), as: :json
    end
    assert_response :ok
    assert_nil response.parsed_body.fetch("user")
    get "/api/catalog"
    assert_response :unauthorized

    replay = open_session
    replay.cookies[cookie_key] = previous_cookie
    replay.get "/api/session"
    assert_nil replay.response.parsed_body.fetch("user")
  end

  private
    def csrf_headers(token)
      { "X-CSRF-Token" => token, "Origin" => "http://www.example.com" }
    end
end

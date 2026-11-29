require "test_helper"
require "minitest/mock"

class StatusTest < ActionDispatch::IntegrationTest
  test "возвращает готовность при доступной PostgreSQL" do
    get "/api/status"

    assert_response :ok
    assert_equal({ "status" => "ready" }, response.parsed_body)
  end

  test "возвращает 503 при недоступной PostgreSQL" do
    unavailable = -> { raise ActiveRecord::ConnectionNotEstablished }

    ActiveRecord::Base.stub(:with_connection, unavailable) do
      get "/api/status"
    end

    assert_response :service_unavailable
    assert_equal({ "status" => "unavailable" }, response.parsed_body)
  end
end

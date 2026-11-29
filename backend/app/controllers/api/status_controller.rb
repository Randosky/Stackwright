module Api
  class StatusController < ApplicationController
    def show
      ActiveRecord::Base.with_connection do |connection|
        connection.select_value("SELECT 1")
      end
      render json: { status: "ready" }
    rescue ActiveRecord::ConnectionNotEstablished, ActiveRecord::StatementInvalid
      render json: { status: "unavailable" }, status: :service_unavailable
    end
  end
end

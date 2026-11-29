module Api
  module Admin
    class BaseController < Api::BaseController
      before_action :require_admin

      private
        def require_admin
          render json: { error: "Доступно администраторам" }, status: :forbidden unless current_user&.admin?
        end
    end
  end
end

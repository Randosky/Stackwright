module Api
  class BaseController < ApplicationController
    prepend_before_action :prevent_caching
    before_action :require_account

    rescue_from ActiveRecord::RecordNotFound, with: :record_not_found
    rescue_from ActiveRecord::RecordInvalid, with: :validation_failed
    rescue_from ActiveRecord::RecordNotUnique, with: :duplicate_record
    rescue_from ActionController::ParameterMissing, ActionController::InvalidAuthenticityToken, with: :invalid_request

    private
      def require_account
        render json: { error: "Войдите в аккаунт" }, status: :unauthorized unless current_user
      end

      def prevent_caching
        no_store
      end

      def record_not_found
        render json: { error: "Запись не найдена" }, status: :not_found
      end

      def validation_failed(exception)
        render json: { error: exception.record.errors.full_messages.join(". ") }, status: :unprocessable_content
      end

      def duplicate_record
        render json: { error: "Запись с такими данными уже существует" }, status: :conflict
      end

      def invalid_request
        render json: { error: "Не удалось подтвердить запрос. Обновите страницу и попробуйте снова." }, status: :bad_request
      end

      def user_payload(user)
        return unless user

        user.as_json(only: [ :id, :email, :name, :role, :theme ])
      end
  end
end

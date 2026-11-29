class ApplicationController < ActionController::Base
  protect_from_forgery with: :exception

  private
    def current_account_session
      return @current_account_session if defined?(@current_account_session)

      id = session[:account_session_id]
      @current_account_session = AccountSession.active.includes(:user).find_by(id: id) if id
    end

    def current_user
      current_account_session&.user
    end
end

module Api
  class SessionsController < BaseController
    skip_before_action :require_account, only: [ :show, :create, :register ]
    rate_limit to: Rails.env.test? ? 1_000 : 15, within: 3.minutes, only: [ :create, :register ], with: -> {
      render json: { error: "Слишком много попыток. Попробуйте позже." }, status: :too_many_requests
    }

    def show
      render_session(current_user)
    end

    def register
      record = User.transaction do
        user = User.create!(params.expect(account: [ :name, :email, :password ]))
        create_account_session(user)
      end

      establish_session(record)
      render_session(record.user, status: :created)
    end

    def create
      credentials = params.expect(account: [ :email, :password ])
      user = User.authenticate_by(email: credentials[:email], password: credentials[:password])
      return render json: { error: "Проверьте почту и пароль" }, status: :unauthorized unless user

      record = AccountSession.transaction { create_account_session(user) }
      establish_session(record)
      render_session(user)
    end

    def destroy
      current_account_session.destroy!
      reset_session
      render_session(nil)
    end

    private
      def create_account_session(user)
        current_account_session&.destroy!
        user.account_sessions.create!(expires_at: AccountSession::LIFETIME.from_now)
      end

      def establish_session(record)
        reset_session
        session[:account_session_id] = record.id
      end

      def render_session(user, status: :ok)
        render json: { user: user_payload(user), csrfToken: form_authenticity_token }, status: status
      end
  end
end

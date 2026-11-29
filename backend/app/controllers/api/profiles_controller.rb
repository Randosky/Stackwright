module Api
  class ProfilesController < BaseController
    def update
      current_user.update!(params.expect(profile: [ :name, :theme ]))
      render json: user_payload(current_user)
    end
  end
end

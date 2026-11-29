module Api
  class RecommendationsController < BaseController
    def show
      render json: { items: LearningRecommendations.call(current_user) }
    end
  end
end

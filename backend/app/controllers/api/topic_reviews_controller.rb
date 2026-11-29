module Api
  class TopicReviewsController < BaseController
    def create
      revision = Topic.find(params[:topic_id]).published_revision || raise(ActiveRecord::RecordNotFound)
      rating = params.expect(review: [ :rating ]).fetch(:rating)
      schedule = ReviewRecorder.call(current_user, revision, rating, on: Date.current)
      render json: LearningSerializer.review(schedule)
    rescue ArgumentError => error
      render json: { error: error.message }, status: :unprocessable_content
    end
  end
end

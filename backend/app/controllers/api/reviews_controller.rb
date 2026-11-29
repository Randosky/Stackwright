module Api
  class ReviewsController < BaseController
    def index
      due = []
      later = []
      current_user.topic_review_schedules.includes(:topic).find_each do |schedule|
        revision = schedule.topic.published_revision
        next unless revision

        bucket = schedule.next_review_on <= Date.current ? due : later
        bucket << {
          topicId: schedule.topic_id, title: revision.title, nextReviewOn: schedule.next_review_on,
          lastRating: schedule.last_rating,
          prompts: Array(revision.review_prompts).map { |prompt| LearningSerializer.prompt_payload(prompt) }
        }
      end
      render json: { due:, later: }
    end
  end
end

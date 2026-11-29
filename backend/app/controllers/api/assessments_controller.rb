module Api
  class AssessmentsController < BaseController
    def index
      topic = Topic.find(params[:topic_id])
      attempts = current_user.assessment_attempts.where(topic:).order(created_at: :desc)
      render json: attempts.map { |attempt|
        { autoCorrect: attempt.auto_correct, autoTotal: attempt.auto_total, createdAt: attempt.created_at }
      }
    end

    def create
      revision = Topic.find(params[:topic_id]).published_revision || raise(ActiveRecord::RecordNotFound)
      answers = params.require(:answers).permit!.to_h
      result = AssessmentGrader.call(revision.questions, answers)
      current_user.assessment_attempts.create!(
        topic: revision.topic, topic_revision: revision, answers:, auto_correct: result[:auto_correct], auto_total: result[:auto_total]
      )
      render json: {
        autoCorrect: result[:auto_correct], autoTotal: result[:auto_total],
        items: result[:items].map { |item| item.transform_keys { |key| key.to_s.camelize(:lower) } }
      }
    end
  end
end

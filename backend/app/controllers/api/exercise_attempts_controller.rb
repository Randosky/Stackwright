module Api
  class ExerciseAttemptsController < BaseController
    def create
      revision, exercise = published_exercise
      latest = latest_attempt(revision, exercise)
      level = latest&.hint_level.to_i
      if level >= 6
        render json: { error: "Эталонное решение уже открыто" }, status: :unprocessable_content
        return
      end

      attempt = current_user.exercise_attempts.create!(
        topic: revision.topic, topic_revision: revision, exercise_id: exercise["id"], hint_level: level + 1,
        acceptance_checks: latest&.acceptance_checks || {}
      )
      render json: LearningSerializer.exercise_payload(exercise, attempt.hint_level, attempt.acceptance_checks)
    end

    def update
      revision, exercise = published_exercise
      latest = latest_attempt(revision, exercise)
      checks = (latest&.acceptance_checks || {}).merge(allowed_checks(exercise))
      attempt = current_user.exercise_attempts.create!(
        topic: revision.topic, topic_revision: revision, exercise_id: exercise["id"],
        hint_level: latest&.hint_level.to_i, acceptance_checks: checks
      )
      render json: LearningSerializer.exercise_payload(exercise, attempt.hint_level, attempt.acceptance_checks)
    end

    private
      def published_exercise
        topic = Topic.find(params[:topic_id])
        revision = topic.published_revision || raise(ActiveRecord::RecordNotFound)
        exercise = Array(revision.exercises).map(&:stringify_keys).find { |item| item["id"] == params[:exercise_id] }
        raise ActiveRecord::RecordNotFound unless exercise

        [ revision, exercise ]
      end

      def latest_attempt(revision, exercise)
        current_user.exercise_attempts.where(topic_id: revision.topic_id, exercise_id: exercise["id"]).order(id: :desc).first
      end

      def allowed_checks(exercise)
        allowed = Array(exercise["acceptance"]).filter_map { |item| item.stringify_keys["id"] }
        source = params.fetch(:checks, {})
        allowed.index_with { |id| ActiveModel::Type::Boolean.new.cast(source[id]) }.compact
      end
  end
end

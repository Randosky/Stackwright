module Api
  class MilestoneProgressesController < BaseController
    def update
      milestone, revision = published_milestone
      progress = current_user.milestone_progresses.find_or_initialize_by(milestone:)
      progress.update!(progress_attributes(revision).merge(milestone_revision: revision))
      render json: LearningSerializer.milestone(revision, current_user)
    end

    def hint
      milestone, revision = published_milestone
      progress = current_user.milestone_progresses.find_or_initialize_by(milestone:)
      if progress.hint_level >= 6
        render json: { error: "Эталонное решение уже открыто" }, status: :unprocessable_content
        return
      end

      progress.update!(hint_level: progress.hint_level + 1, milestone_revision: revision, status: progress.status.presence || "not_started")
      render json: LearningSerializer.milestone(revision, current_user)
    end

    private
      def published_milestone
        milestone = Milestone.find_by!(slug: params[:milestone_slug] || params[:slug])
        revision = milestone.published_revision || raise(ActiveRecord::RecordNotFound)
        [ milestone, revision ]
      end

      def progress_attributes(revision)
        source = params.expect(progress: [ :status, :git_url, :git_ref ]).to_h
        return source unless params[:progress].key?(:checklist_checks)

        source.merge(checklist_checks: checklist_checks(revision))
      end

      def checklist_checks(revision)
        allowed = Array(revision.checklist).filter_map { |item| item.stringify_keys["id"] }
        source = params.dig(:progress, :checklist_checks) || {}
        allowed.index_with { |id| ActiveModel::Type::Boolean.new.cast(source[id]) }.compact
      end
  end
end

class UpdateLearningStateOperation
  PROGRESS_FIELDS = %w[status theory_completed practice_completed].freeze

  def self.call(user, revision, attributes)
    TopicLearningState.transaction do
      state = user.topic_learning_states.create_or_find_by!(topic: revision.topic)

      state.with_lock do
        state.assign_attributes(attributes)
        progress_changed = (state.changes.keys & PROGRESS_FIELDS).any?
        if progress_changed
          state.topic_revision = revision
          state.review_requested_revision = nil
        end
        state.save!
        if progress_changed
          state.progress_events.create!(state.attributes.slice(*PROGRESS_FIELDS).merge(topic_revision: revision))
        end
      end

      state
    end
  end
end

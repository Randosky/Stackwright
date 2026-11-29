class PublishRevisionOperation
  def self.call(record)
    record.with_lock do
      revision = record.draft_revision || raise(ActiveRecord::RecordNotFound)
      revision.published_at = Time.current
      revision.save!(context: :publish)
      request_review(revision)
      revision
    end
  end

  def self.request_review(revision)
    return unless revision.is_a?(TopicRevision)
    return unless %w[substantial technology_version requirements].include?(revision.significance)

    TopicLearningState.where(topic_id: revision.topic_id).find_each do |state|
      state.update!(review_requested_revision: revision)
    end
  end

  private_class_method :request_review
end

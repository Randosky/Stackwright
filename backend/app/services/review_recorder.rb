class ReviewRecorder
  def self.call(user, revision, rating, on:)
    schedule = user.topic_review_schedules.find_or_initialize_by(topic: revision.topic)
    step = SpacedRepetition.advance(
      interval: schedule.interval_days,
      success_count: schedule.success_count,
      failure_count: schedule.failure_count,
      rating: rating
    )
    TopicReviewSchedule.transaction do
      schedule.update!(
        last_reviewed_on: on,
        next_review_on: on + step[:interval],
        interval_days: step[:interval],
        success_count: step[:success_count],
        failure_count: step[:failure_count],
        last_rating: step[:rating],
        algorithm: SpacedRepetition::ALGORITHM
      )
      schedule.topic_review_events.create!(
        topic_revision: revision,
        rating: rating,
        interval_days_after: step[:interval],
        next_review_on: schedule.next_review_on
      )
    end
    schedule
  end
end

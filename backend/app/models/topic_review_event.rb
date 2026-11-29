class TopicReviewEvent < ApplicationRecord
  belongs_to :topic_review_schedule
  belongs_to :topic_revision

  validates :rating, inclusion: { in: SpacedRepetition::RATINGS }
end

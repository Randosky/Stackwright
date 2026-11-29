class TopicReviewSchedule < ApplicationRecord
  belongs_to :user
  belongs_to :topic
  has_many :topic_review_events, dependent: :destroy

  validates :algorithm, presence: true
  validates :interval_days, :success_count, :failure_count, numericality: { greater_than_or_equal_to: 0 }
  validates :last_rating, inclusion: { in: SpacedRepetition::RATINGS }, allow_nil: true
end

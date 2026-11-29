class TopicLearningState < ApplicationRecord
  STATUSES = %w[not_started in_progress theory_completed practice_completed mastered needs_review].freeze

  belongs_to :user
  belongs_to :topic
  belongs_to :topic_revision, optional: true
  belongs_to :review_requested_revision, class_name: "TopicRevision", optional: true
  has_many :progress_events, dependent: :destroy

  validates :status, inclusion: { in: STATUSES }
  validates :note, exclusion: { in: [ nil ] }, length: { maximum: 20_000 }
  validates :bookmarked, :theory_completed, :practice_completed, inclusion: { in: [ true, false ] }
end

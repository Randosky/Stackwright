class ExerciseAttempt < ApplicationRecord
  belongs_to :user
  belongs_to :topic
  belongs_to :topic_revision

  validates :exercise_id, presence: true
  validates :hint_level, inclusion: { in: 0..6 }
end

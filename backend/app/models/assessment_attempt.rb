class AssessmentAttempt < ApplicationRecord
  belongs_to :user
  belongs_to :topic
  belongs_to :topic_revision
end

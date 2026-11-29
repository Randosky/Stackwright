class Topic < ApplicationRecord
  belongs_to :learning_direction
  has_many :revisions, class_name: "TopicRevision"
  has_many :exercise_attempts
  has_many :assessment_attempts

  validates :slug, presence: true, format: { with: Slug::FORMAT }, uniqueness: true

  def published_revision
    revisions.published.order(number: :desc).first
  end

  def draft_revision
    revisions.draft.first
  end
end

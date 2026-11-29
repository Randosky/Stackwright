class Milestone < ApplicationRecord
  has_many :revisions, class_name: "MilestoneRevision"
  has_many :milestone_progresses

  validates :slug, presence: true, format: { with: Slug::FORMAT }, uniqueness: true

  def published_revision
    revisions.published.order(number: :desc).first
  end

  def draft_revision
    revisions.draft.first
  end
end

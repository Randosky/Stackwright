class MilestoneProgress < ApplicationRecord
  STATUSES = %w[not_started in_progress done].freeze

  belongs_to :user
  belongs_to :milestone
  belongs_to :milestone_revision, optional: true

  validates :status, inclusion: { in: STATUSES }
  validates :hint_level, inclusion: { in: 0..6 }
  validates :git_url, format: { with: %r{\Ahttps?://} }, allow_blank: true
  validates :git_ref, length: { maximum: 200 }
end

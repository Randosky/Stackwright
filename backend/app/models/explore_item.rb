class ExploreItem < ApplicationRecord
  has_many :revisions, class_name: "ExploreRevision"

  validates :slug, presence: true, format: { with: Slug::FORMAT }, length: { maximum: 120 }, uniqueness: true

  def published_revision
    revisions.published.order(number: :desc).first
  end

  def draft_revision
    revisions.draft.first
  end
end

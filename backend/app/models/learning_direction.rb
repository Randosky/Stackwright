class LearningDirection < ApplicationRecord
  has_many :topics
  has_many :roadmaps

  before_validation :ensure_slug, :assign_checksum

  validates :title, presence: true, length: { maximum: 120 }
  validates :description, exclusion: { in: [ nil ] }, length: { maximum: 2000 }
  validates :slug, presence: true, format: { with: Slug::FORMAT }, uniqueness: true

  private
    def ensure_slug
      self.slug = Slug.unique(self.class, title) if slug.blank?
    end

    def assign_checksum
      self.checksum = Content::Checksum.direction(slug:, title:, description:)
    end
end

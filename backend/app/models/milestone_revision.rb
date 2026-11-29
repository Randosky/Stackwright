class MilestoneRevision < ApplicationRecord
  include RevisionMetadata

  belongs_to :milestone
  belongs_to :author, class_name: "User"

  scope :published, -> { where.not(published_at: nil) }
  scope :draft, -> { where(published_at: nil) }

  before_validation :assign_checksum

  validates :title, presence: true, length: { maximum: 120 }
  validates :description, :requirements, :testing_notes, :reference, exclusion: { in: [ nil ] }
  validate :structured_fields
  validates :title, presence: true, on: :publish

  private
    def assign_checksum
      slugs = Topic.where(id: topic_ids).pluck(:id, :slug).to_h
      self.checksum = Content::Checksum.milestone(
        "slug" => milestone.slug,
        "title" => title,
        "description" => description,
        "topic_slugs" => Array(topic_ids).map { |id| slugs[id] },
        "knowledge" => knowledge,
        "requirements" => requirements,
        "acceptance" => acceptance,
        "testing_notes" => testing_notes,
        "checklist" => checklist,
        "hints" => hints,
        "reference" => reference,
        "source_urls" => source_urls,
        "change_summary" => change_summary,
        "significance" => significance
      )
    end

    def structured_fields
      %i[topic_ids knowledge acceptance checklist hints source_urls].each do |field|
        errors.add(field, :invalid) unless self[field].is_a?(Array)
      end
    end
end

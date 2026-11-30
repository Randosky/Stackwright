class ExploreRevision < ApplicationRecord
  CONTENT_FIELDS = %w[kind title summary body related data].freeze
  SEARCH_DOCUMENT = "to_tsvector('simple'::regconfig, title || ' ' || summary || ' ' || body || ' ' || data::text)".freeze

  belongs_to :explore_item
  belongs_to :author, class_name: "User"

  scope :published, -> { where.not(published_at: nil) }
  scope :draft, -> { where(published_at: nil) }
  scope :latest_published, -> {
    published.where(id: published.select("DISTINCT ON (explore_item_id) id").order(:explore_item_id, number: :desc))
  }

  before_validation :assign_checksum

  validates :origin, inclusion: { in: RevisionMetadata::ORIGINS }
  validates :checksum, presence: true
  validate :valid_content

  def content_payload
    attributes.slice(*CONTENT_FIELDS).merge("slug" => explore_item.slug)
  end

  private
    def assign_checksum
      self.checksum = Content::Checksum.hex(content_payload)
    end

    def valid_content
      Content::ExploreValidator.new(content_payload).errors.each { |message| errors.add(:base, message) }
    end
end

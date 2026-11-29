class TopicRevision < ApplicationRecord
  include RevisionMetadata

  LEVELS = %w[fundamentals practical internals engineering].freeze

  belongs_to :topic
  belongs_to :author, class_name: "User"

  scope :published, -> { where.not(published_at: nil) }
  scope :draft, -> { where(published_at: nil) }
  scope :latest_by_topic, -> {
    published.select("DISTINCT ON (topic_id) topic_revisions.*").reorder(:topic_id, number: :desc)
  }

  before_validation :assign_checksum

  validates :title, presence: true, length: { maximum: 120 }
  validates :level, inclusion: { in: LEVELS }
  validates :body, exclusion: { in: [ nil ] }, length: { maximum: 100_000 }
  validate :structured_fields
  validates :body, presence: true, on: :publish
  validate :valid_sources, on: :publish
  validate :valid_questions, on: :publish

  private
    def assign_checksum
      self.checksum = Content::Checksum.topic(
        slug: topic.slug, direction: topic.learning_direction.slug, title:, level:, body:, sources:,
        prerequisites:, exercises:, questions:, review_prompts:
      )
    end

    def structured_fields
      %i[sources prerequisites exercises questions review_prompts].each do |field|
        errors.add(field, :invalid) unless self[field].is_a?(Array)
      end
    end

    def valid_sources
      urls = HttpSource.urls(sources)
      return if urls.length.between?(3, 10) && urls.uniq.size == urls.size && urls.all? { |url| HttpSource.valid?(url) }

      errors.add(:sources, "укажите от 3 до 10 уникальных ссылок HTTP(S)")
    end

    def valid_questions
      return if questions.blank?
      return if questions.all? { |item| item.is_a?(Hash) && item["id"].present? && item["kind"].present? }

      errors.add(:questions, "укажите идентификатор и тип каждого вопроса")
    end
end

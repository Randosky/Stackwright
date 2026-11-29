module RevisionMetadata
  extend ActiveSupport::Concern

  ORIGINS = %w[panel import].freeze
  SIGNIFICANCES = %w[typo clarification examples addition substantial technology_version requirements].freeze

  included do
    validates :origin, inclusion: { in: ORIGINS }
    validates :significance, inclusion: { in: SIGNIFICANCES }, allow_nil: true
    validates :change_summary, exclusion: { in: [ nil ] }, length: { maximum: 2_000 }
    validates :checksum, presence: true
  end
end

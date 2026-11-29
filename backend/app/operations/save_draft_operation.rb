class SaveDraftOperation
  COPY_FIELDS = %w[
    title level body sources prerequisites exercises questions review_prompts description topic_ids edges
    knowledge requirements acceptance testing_notes checklist hints reference source_urls
  ].freeze

  def self.call(record, author, attributes)
    attributes = attributes.with_indifferent_access
    record.with_lock do
      revision = record.draft_revision || build_revision(record)
      preserve_sources(revision, attributes)
      revision.origin = "panel" unless attributes.key?(:origin)
      revision.update!(attributes.merge(author: author))
      revision
    end
  end

  def self.build_revision(record)
    previous = record.revisions.published.order(number: :desc).first
    revision = record.revisions.build(number: record.revisions.maximum(:number).to_i + 1)
    copy_fields(revision, previous)
    revision.base_checksum = previous&.checksum
    revision
  end

  def self.copy_fields(revision, previous)
    return unless previous

    revision.assign_attributes(previous.attributes.slice(*(COPY_FIELDS & revision.attribute_names)))
  end

  def self.preserve_sources(revision, attributes)
    incoming = attributes[:sources]
    return unless incoming.is_a?(Array) && incoming.all?(String)

    current = revision.sources
    return unless current.is_a?(Array) && current.all?(Hash)
    return unless current.filter_map { |item| item["url"] } == incoming

    attributes[:sources] = current
  end

  private_class_method :build_revision, :copy_fields, :preserve_sources
end

module Content
  class Publisher
    ORDER = [ Topic, Roadmap, Milestone, ExploreItem ].freeze

    def self.call
      count = 0
      ApplicationRecord.transaction do
        ORDER.each do |klass|
          klass.find_each do |record|
            draft = record.draft_revision
            next unless draft&.origin == "import"

            PublishRevisionOperation.call(record)
            count += 1
          end
        end
        validate_explore_links!
      end
      count
    end

    def self.validate_explore_links!
      published = ExploreRevision.latest_published.joins(:explore_item).pluck("explore_items.slug", :related).to_h
      problems = published.flat_map do |slug, related|
        (related - published.keys).map { |target| "#{slug}: нельзя опубликовать ссылку на #{target}" }
      end
      raise ImportError, problems.join("\n") if problems.any?
    end

    private_class_method :validate_explore_links!
  end
end

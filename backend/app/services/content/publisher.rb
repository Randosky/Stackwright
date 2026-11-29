module Content
  class Publisher
    ORDER = [ Topic, Roadmap, Milestone ].freeze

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
      end
      count
    end
  end
end

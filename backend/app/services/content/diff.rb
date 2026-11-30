module Content
  class Diff
    def self.call(root: Content::Root.path)
      package = Package.load(root)
      {
        entries: direction_entries(package) + topic_entries(package) + roadmap_entries(package) +
          milestone_entries(package) + explore_entries(package)
      }
    end

    def self.direction_entries(package)
      known = package.directions.map(&:slug)
      entries = package.directions.map { |record| entry("direction", record.slug, direction_state(record)) }
      entries + database_only("direction", known, LearningDirection.pluck(:slug))
    end

    def self.topic_entries(package)
      known = package.topics.map(&:slug)
      entries = package.topics.map { |record| entry("topic", record.slug, topic_state(record)) }
      entries + database_only("topic", known, Topic.pluck(:slug))
    end

    def self.roadmap_entries(package)
      known = package.roadmaps.map(&:slug)
      entries = package.roadmaps.map { |record| entry("roadmap", record.slug, roadmap_state(record)) }
      entries + database_only("roadmap", known, Roadmap.pluck(:slug))
    end

    def self.milestone_entries(package)
      known = package.milestones.map(&:slug)
      entries = package.milestones.map { |record| entry("milestone", record.slug, milestone_state(record)) }
      entries + database_only("milestone", known, Milestone.pluck(:slug))
    end

    def self.explore_entries(package)
      known = package.explore.map(&:slug)
      records = ExploreItem.where(slug: known).index_by(&:slug)
      entries = package.explore.map do |item|
        record = records[item.slug]
        state = record ? classify(record, item.content_checksum, item.based_on_checksum) : "new"
        entry("explore", item.slug, state)
      end
      entries + database_only("explore", known, ExploreItem.pluck(:slug))
    end

    def self.entry(kind, slug, state)
      { kind:, slug:, state:, fields: state == "unchanged" ? [] : [ "содержимое" ] }
    end

    def self.database_only(kind, known, slugs)
      (slugs - known).map { |slug| entry(kind, slug, "database_only") }
    end

    def self.direction_state(record)
      direction = LearningDirection.find_by(slug: record.slug)
      return "new" unless direction

      actual = Content::Checksum.direction(slug: record.slug, title: record.title, description: record.description)
      return "unchanged" if direction.checksum == actual
      return "conflict" if direction.checksum.present? && record.based_on_checksum != direction.checksum

      "update"
    end

    def self.topic_state(record)
      topic = Topic.find_by(slug: record.slug)
      return "new" unless topic

      file_checksum = Content::Checksum.topic(
        slug: record.slug, direction: record.direction, title: record.title, level: record.level, body: record.body,
        sources: record.sources, prerequisites: record.prerequisites, exercises: record.exercises,
        questions: record.questions, review_prompts: record.review_prompts
      )
      classify(topic, file_checksum, record.based_on_checksum)
    end

    def self.roadmap_state(record)
      roadmap = Roadmap.find_by(slug: record.slug)
      return "new" unless roadmap

      file_checksum = Content::Checksum.roadmap(
        slug: record.slug, direction: record.direction, title: record.title, description: record.description,
        topics: record.topics, edges: record.edges
      )
      classify(roadmap, file_checksum, record.based_on_checksum)
    end

    def self.milestone_state(record)
      milestone = Milestone.find_by(slug: record.slug)
      return "new" unless milestone

      payload = record.to_h.except(:checksum, :based_on_checksum).transform_keys(&:to_s)
      classify(milestone, Content::Checksum.milestone(payload), record.based_on_checksum)
    end

    def self.classify(record, file_checksum, based_on)
      published = record.revisions.published.order(number: :desc).first
      draft = record.draft_revision
      return "unchanged" if draft&.checksum == file_checksum
      return "unchanged" if draft.nil? && published&.checksum == file_checksum
      return "conflict" if draft&.origin == "panel" && draft.checksum != file_checksum
      return "conflict" if published && published.checksum != file_checksum && based_on != published.checksum

      "update"
    end

    private_class_method :direction_entries, :topic_entries, :roadmap_entries, :milestone_entries, :explore_entries, :entry,
      :database_only, :direction_state, :topic_state, :roadmap_state, :milestone_state, :classify
  end
end

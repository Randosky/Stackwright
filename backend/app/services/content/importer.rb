module Content
  class Importer
    def self.call(author:, root: Content::Root.path, force: [], only: {})
      new(author:, root:, force:, only:).call
    end

    def initialize(author:, root:, force:, only:)
      @author = author
      @root = root
      @force = force
      @only = only.stringify_keys
    end

    def call
      package = Package.load(root)
      problems = Validator.new(package).errors
      raise ImportError, problems.join("\n") if problems.any?

      conflicts = []
      ApplicationRecord.transaction do
        import_directions(package, conflicts)
        import_topics(package, conflicts)
        import_roadmaps(package, conflicts)
        import_milestones(package, conflicts)
        import_explore(package, conflicts)
        raise ImportError.new("Импорт остановлен из-за конфликта редакций", conflicts:) if conflicts.any?
      end
      package
    end

    private
      attr_reader :author, :root, :force, :only

      def selected?(kind, slug)
        only.empty? || Array(only[kind]).include?(slug)
      end

      def forced?(kind, slug)
        force.include?("#{kind}:#{slug}")
      end

      def import_directions(package, conflicts)
        package.directions.each do |record|
          next unless selected?("direction", record.slug)

          direction = LearningDirection.find_or_initialize_by(slug: record.slug)
          actual = Content::Checksum.direction(slug: record.slug, title: record.title, description: record.description)
          next if direction.persisted? && direction.checksum == actual

          if direction.persisted? && direction.checksum.present? && record.based_on_checksum != direction.checksum
            conflicts << { kind: "direction", slug: record.slug }
            next
          end

          direction.update!(title: record.title, description: record.description, slug: record.slug)
        end
      end

      def import_topics(package, conflicts)
        package.topics.each do |record|
          next unless selected?("topic", record.slug)

          topic = Topic.find_by(slug: record.slug) || create_topic(record)
          guard_direction(topic, record, conflicts) || apply_topic(topic, record, conflicts)
        end
      end

      def import_roadmaps(package, conflicts)
        package.roadmaps.each do |record|
          next unless selected?("roadmap", record.slug)

          roadmap = Roadmap.find_by(slug: record.slug) || create_roadmap(record)
          next if guard_direction(roadmap, record, conflicts)

          attributes = {
            title: record.title, description: record.description, topic_ids: topic_ids(record.topics),
            edges: numeric_edges(record.edges), origin: "import", change_summary: record.change_summary,
            significance: record.significance, base_checksum: record.based_on_checksum
          }
          apply_revision(roadmap, attributes, conflicts, "roadmap", record.slug) { roadmap_checksum(roadmap, attributes) }
        end
      end

      def import_milestones(package, conflicts)
        package.milestones.each do |record|
          next unless selected?("milestone", record.slug)

          milestone = Milestone.find_or_create_by!(slug: record.slug)
          attributes = milestone_attributes(record)
          apply_revision(milestone, attributes, conflicts, "milestone", record.slug) do
            Content::Checksum.milestone(milestone_payload(record))
          end
        end
      end

      def import_explore(package, conflicts)
        package.explore.each do |record|
          next unless selected?("explore", record.slug)

          item = ExploreItem.find_or_create_by!(slug: record.slug)
          attributes = record.content_payload.except("slug").symbolize_keys.merge(
            origin: "import", base_checksum: record.based_on_checksum
          )
          apply_revision(item, attributes, conflicts, "explore", record.slug) { record.content_checksum }
        end
      end

      def apply_topic(topic, record, conflicts)
        attributes = {
          title: record.title, level: record.level, body: record.body, sources: record.sources.map(&:stringify_keys),
          prerequisites: record.prerequisites, exercises: record.exercises, questions: record.questions,
          review_prompts: record.review_prompts, origin: "import", change_summary: record.change_summary,
          significance: record.significance, base_checksum: record.based_on_checksum
        }
        apply_revision(topic, attributes, conflicts, "topic", record.slug) { topic_checksum(topic, record) }
      end

      def apply_revision(record, attributes, conflicts, kind, slug)
        file_checksum = yield
        published = record.revisions.published.order(number: :desc).first
        draft = record.draft_revision
        return if draft&.checksum == file_checksum
        return if draft.nil? && published&.checksum == file_checksum

        if conflict?(draft, published, attributes[:base_checksum], file_checksum, kind, slug)
          conflicts << { kind:, slug: }
          return
        end

        SaveDraftOperation.call(record, author, attributes)
      end

      def conflict?(draft, published, based_on, file_checksum, kind, slug)
        return false if forced?(kind, slug)

        panel_diverged = draft&.origin == "panel" && draft.checksum != file_checksum
        published_diverged = published && published.checksum != file_checksum && based_on != published.checksum
        panel_diverged || published_diverged
      end

      def create_topic(record)
        direction = LearningDirection.find_by!(slug: record.direction)
        direction.topics.create!(slug: record.slug)
      end

      def create_roadmap(record)
        direction = LearningDirection.find_by!(slug: record.direction)
        direction.roadmaps.create!(slug: record.slug)
      end

      def guard_direction(record, data, conflicts)
        return false if record.learning_direction.slug == data.direction

        conflicts << { kind: record.is_a?(Topic) ? "topic" : "roadmap", slug: data.slug }
        true
      end

      def topic_ids(slugs)
        found = Topic.where(slug: slugs).pluck(:slug, :id).to_h
        slugs.map { |slug| found.fetch(slug) }
      end

      def numeric_edges(edges)
        ids = topic_ids(edges.flat_map { |edge| [ edge["from"], edge["to"] ] }.uniq)
        slugs = Topic.where(id: ids).pluck(:slug, :id).to_h
        edges.map { |edge| { "from" => slugs.fetch(edge["from"]), "to" => slugs.fetch(edge["to"]), "kind" => edge["kind"] } }
      end

      def topic_checksum(topic, record)
        Content::Checksum.topic(
          slug: topic.slug, direction: topic.learning_direction.slug, title: record.title, level: record.level,
          body: record.body, sources: record.sources, prerequisites: record.prerequisites, exercises: record.exercises,
          questions: record.questions, review_prompts: record.review_prompts
        )
      end

      def roadmap_checksum(roadmap, attributes)
        slugs = Topic.where(id: attributes[:topic_ids]).pluck(:id, :slug).to_h
        Content::Checksum.roadmap(
          slug: roadmap.slug, direction: roadmap.learning_direction.slug, title: attributes[:title],
          description: attributes[:description], topics: attributes[:topic_ids].map { |id| slugs[id] },
          edges: attributes[:edges].map { |edge| { "from" => slugs[edge["from"]], "to" => slugs[edge["to"]], "kind" => edge["kind"] } }
        )
      end

      def milestone_attributes(record)
        {
          title: record.title, description: record.description, topic_ids: topic_ids(record.topic_slugs),
          knowledge: record.knowledge, requirements: record.requirements, acceptance: record.acceptance,
          testing_notes: record.testing_notes, checklist: record.checklist, hints: record.hints,
          reference: record.reference, source_urls: record.source_urls, origin: "import",
          change_summary: record.change_summary, significance: record.significance, base_checksum: record.based_on_checksum
        }
      end

      def milestone_payload(record)
        record.to_h.except(:checksum, :based_on_checksum).transform_keys(&:to_s)
      end
  end
end

module Content
  class Exporter
    def self.call(root: Content::Root.path, only: {})
      new(root, only.stringify_keys).call
    end

    def initialize(root, only)
      @root = Pathname(root)
      @only = only
    end

    def call
      root.mkpath
      write_yaml("manifest.yaml", { "format" => 1 }) unless only.any?
      export_directions
      export_topics
      export_roadmaps
      export_milestones
      export_explore
      root
    end

    private
      attr_reader :root, :only

      def selected?(kind, slug)
        only.empty? || Array(only[kind]).include?(slug)
      end

      def export_directions
        LearningDirection.find_each do |direction|
          next unless selected?("direction", direction.slug)

          write_yaml("directions/#{direction.slug}.yaml", {
            "slug" => direction.slug,
            "title" => direction.title,
            "description" => direction.description,
            "checksum" => direction.checksum,
            "based_on_checksum" => direction.checksum
          })
        end
      end

      def export_topics
        Topic.includes(:learning_direction, :revisions).find_each do |topic|
          revision = topic.draft_revision || topic.published_revision
          next unless revision && selected?("topic", topic.slug)

          folder = "topics/#{topic.slug}"
          write_yaml("#{folder}/metadata.yaml", topic_metadata(topic, revision))
          write_text("#{folder}/lesson.md", revision.body)
          write_yaml("#{folder}/sources.yaml", revision.sources)
          write_yaml("#{folder}/prerequisites.yaml", revision.prerequisites)
          write_yaml("#{folder}/exercises.yaml", revision.exercises)
          write_yaml("#{folder}/quiz.yaml", revision.questions)
          write_yaml("#{folder}/review.yaml", revision.review_prompts)
        end
      end

      def export_roadmaps
        Roadmap.includes(:learning_direction, :revisions).find_each do |roadmap|
          revision = roadmap.draft_revision || roadmap.published_revision
          next unless revision && selected?("roadmap", roadmap.slug)

          slugs = Topic.where(id: revision.topic_ids).pluck(:id, :slug).to_h
          write_yaml("roadmaps/#{roadmap.slug}.yaml", {
            "slug" => roadmap.slug,
            "direction" => roadmap.learning_direction.slug,
            "title" => revision.title,
            "description" => revision.description,
            "topics" => revision.topic_ids.map { |id| slugs[id] },
            "edges" => revision.edges.map { |edge|
              { "from" => slugs[edge["from"]], "to" => slugs[edge["to"]], "kind" => edge["kind"] }
            },
            "change_summary" => revision.change_summary,
            "significance" => revision.significance,
            "checksum" => revision.checksum,
            "based_on_checksum" => revision.base_checksum
          })
        end
      end

      def export_milestones
        Milestone.includes(:revisions).find_each do |milestone|
          revision = milestone.draft_revision || milestone.published_revision
          next unless revision && selected?("milestone", milestone.slug)

          slugs = Topic.where(id: revision.topic_ids).pluck(:id, :slug).to_h
          write_yaml("projects/taskflow/milestones/#{milestone.slug}.yaml", {
            "slug" => milestone.slug,
            "title" => revision.title,
            "description" => revision.description,
            "topic_slugs" => revision.topic_ids.map { |id| slugs[id] },
            "knowledge" => revision.knowledge,
            "requirements" => revision.requirements,
            "acceptance" => revision.acceptance,
            "testing_notes" => revision.testing_notes,
            "checklist" => revision.checklist,
            "hints" => revision.hints,
            "reference" => revision.reference,
            "source_urls" => revision.source_urls,
            "change_summary" => revision.change_summary,
            "significance" => revision.significance,
            "checksum" => revision.checksum,
            "based_on_checksum" => revision.base_checksum
          })
        end
      end

      def export_explore
        ExploreItem.find_each do |item|
          next unless selected?("explore", item.slug)

          revision = item.draft_revision || item.published_revision
          next unless revision

          based_on = item.published_revision&.checksum || revision.base_checksum
          write_yaml("explore/#{item.slug}.yaml", revision.content_payload.merge(
            "checksum" => revision.checksum,
            "based_on_checksum" => based_on
          ))
        end
      end

      def topic_metadata(topic, revision)
        {
          "slug" => topic.slug,
          "direction" => topic.learning_direction.slug,
          "title" => revision.title,
          "level" => revision.level,
          "change_summary" => revision.change_summary,
          "significance" => revision.significance,
          "checksum" => revision.checksum,
          "based_on_checksum" => revision.base_checksum
        }
      end

      def write_yaml(relative, data)
        write_text(relative, YAML.dump(Content::Checksum.canonicalize(data)))
      end

      def write_text(relative, text)
        file = destination(relative)
        file.dirname.mkpath
        File.write(file, text.to_s)
      end

      def destination(relative)
        raise Content::ImportError, "Путь выходит за пределы content/" if relative.include?("..")

        base = root.expand_path
        path = base.join(relative).expand_path
        unless path.to_s.start_with?("#{base}#{File::SEPARATOR}")
          raise Content::ImportError, "Путь выходит за пределы content/"
        end

        path
      end
  end
end

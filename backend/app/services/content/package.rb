module Content
  class Package
    TopicRecord = Data.define(
      :slug, :direction, :title, :level, :body, :sources, :prerequisites, :exercises, :questions,
      :review_prompts, :change_summary, :significance, :based_on_checksum, :checksum
    )
    DirectionRecord = Data.define(:slug, :title, :description, :checksum, :based_on_checksum)
    RoadmapRecord = Data.define(
      :slug, :direction, :title, :description, :topics, :edges, :change_summary, :significance,
      :based_on_checksum, :checksum
    )
    MilestoneRecord = Data.define(
      :slug, :title, :description, :topic_slugs, :knowledge, :requirements, :acceptance, :testing_notes,
      :checklist, :hints, :reference, :source_urls, :change_summary, :significance, :based_on_checksum, :checksum
    )

    ExploreRecord = Data.define(:slug, :kind, :title, :summary, :body, :related, :data, :checksum, :based_on_checksum) do
      def content_payload
        to_h.except(:checksum, :based_on_checksum).stringify_keys
      end

      def content_checksum
        Content::Checksum.hex(content_payload)
      end
    end

    attr_reader :root, :directions, :topics, :roadmaps, :milestones, :explore, :problems

    def initialize(root)
      @root = Pathname(root)
      @directions = []
      @topics = []
      @roadmaps = []
      @milestones = []
      @explore = []
      @problems = []
    end

    def self.load(root)
      package = new(root)
      package.load
      package
    end

    def load
      return self unless root.directory?

      read_manifest
      load_records("directions", "*.yaml") { |data, _path| add_direction(data) }
      load_topics
      load_records("roadmaps", "*.yaml") { |data, _path| add_roadmap(data) }
      load_records("projects/taskflow/milestones", "*.yaml") { |data, _path| add_milestone(data) }
      load_records("explore", "*.yaml") { |data, path| add_explore(data, path) }
      self
    end

    private
      def read_manifest
        data = read_yaml("manifest.yaml")
        return if data.is_a?(Hash) && data["format"] == 1

        problems << "manifest.yaml должен содержать format: 1"
      end

      def load_topics
        directory = root.join("topics")
        return unless directory.directory?

        directory.children.select(&:directory?).sort.each do |folder|
          relative = folder.relative_path_from(root).to_s
          data = read_yaml("#{relative}/metadata.yaml")
          next unless data.is_a?(Hash)

          slug = data["slug"].to_s
          problems << "#{relative}: каталог и slug не совпадают" unless folder.basename.to_s == slug
          topics << TopicRecord.new(
            slug: slug,
            direction: data["direction"].to_s,
            title: data["title"].to_s,
            level: data["level"].to_s,
            body: read_text("#{relative}/lesson.md"),
            sources: array_file("#{relative}/sources.yaml"),
            prerequisites: array_file("#{relative}/prerequisites.yaml"),
            exercises: array_file("#{relative}/exercises.yaml"),
            questions: array_file("#{relative}/quiz.yaml"),
            review_prompts: array_file("#{relative}/review.yaml"),
            change_summary: data["change_summary"].to_s,
            significance: data["significance"],
            based_on_checksum: data["based_on_checksum"],
            checksum: data["checksum"]
          )
        end
      end

      def add_direction(data)
        directions << DirectionRecord.new(
          slug: data["slug"].to_s, title: data["title"].to_s, description: data["description"].to_s,
          checksum: data["checksum"], based_on_checksum: data["based_on_checksum"]
        )
      end

      def add_roadmap(data)
        roadmaps << RoadmapRecord.new(
          slug: data["slug"].to_s,
          direction: data["direction"].to_s,
          title: data["title"].to_s,
          description: data["description"].to_s,
          topics: Array(data["topics"]),
          edges: Array(data["edges"]).map { |edge| edge.is_a?(Hash) ? edge.stringify_keys : edge },
          change_summary: data["change_summary"].to_s,
          significance: data["significance"],
          based_on_checksum: data["based_on_checksum"],
          checksum: data["checksum"]
        )
      end

      def add_milestone(data)
        milestones << MilestoneRecord.new(
          slug: data["slug"].to_s,
          title: data["title"].to_s,
          description: data["description"].to_s,
          topic_slugs: Array(data["topic_slugs"]),
          knowledge: Array(data["knowledge"]),
          requirements: data["requirements"].to_s,
          acceptance: Array(data["acceptance"]),
          testing_notes: data["testing_notes"].to_s,
          checklist: Array(data["checklist"]),
          hints: Array(data["hints"]).map { |hint| hint.is_a?(Hash) ? hint.stringify_keys : hint },
          reference: data["reference"].to_s,
          source_urls: Array(data["source_urls"]),
          change_summary: data["change_summary"].to_s,
          significance: data["significance"],
          based_on_checksum: data["based_on_checksum"],
          checksum: data["checksum"]
        )
      end

      def add_explore(data, path)
        defaults = ExploreRecord.members.index_with(nil).merge(related: [])
        attributes = data.slice(*ExploreRecord.members.map(&:to_s)).symbolize_keys
        record = ExploreRecord.new(**defaults.merge(attributes))
        problems << "#{path}: имя файла и slug не совпадают" unless File.basename(path, ".yaml") == record.slug
        explore << record
      end

      def load_records(directory, pattern)
        folder = root.join(directory)
        return unless folder.directory?

        Dir.glob(folder.join(pattern)).sort.each do |file|
          relative = Pathname(file).relative_path_from(root).to_s
          data = read_yaml(relative)
          if data.is_a?(Hash)
            yield data, relative
          else
            problems << "#{relative}: ожидался объект YAML"
          end
        end
      end

      def array_file(relative)
        path = root.join(relative)
        return [] unless path.file?

        data = read_yaml(relative)
        data.is_a?(Array) ? data.map { |item| item.is_a?(Hash) ? item.stringify_keys : item } : []
      end

      def read_text(relative)
        file = safe_file(relative)
        return "" unless file

        File.read(file, encoding: "UTF-8")
      end

      def read_yaml(relative)
        file = safe_file(relative)
        return nil unless file

        YAML.safe_load(File.read(file, encoding: "UTF-8"), permitted_classes: [], aliases: false)
      rescue Psych::Exception => error
        problems << "#{relative}: #{error.message}"
        nil
      end

      def safe_file(relative)
        return if relative.include?("..")

        base = root.expand_path
        path = base.join(relative).expand_path
        unless path.to_s == base.to_s || path.to_s.start_with?("#{base}#{File::SEPARATOR}")
          problems << "Путь выходит за пределы content/: #{relative}"
          return
        end
        if path.symlink?
          problems << "Симлинк запрещён: #{relative}"
          return
        end
        return unless path.file?

        real = path.realpath
        real_base = base.realpath
        unless real.to_s.start_with?("#{real_base}#{File::SEPARATOR}")
          problems << "Путь выходит за пределы content/: #{relative}"
          return
        end
        real
      end
  end
end

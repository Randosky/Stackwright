module Content
  class Validator
    LEVELS = TopicRevision::LEVELS
    EDGE_TYPES = RoadmapRevision::EDGE_TYPES
    SIGNIFICANCES = %w[typo clarification examples addition substantial technology_version requirements].freeze

    def initialize(package)
      @package = package
    end

    def errors
      list = package.problems.dup
      list.concat(duplicate_slugs)
      list.concat(package.directions.flat_map { |record| direction_errors(record) })
      list.concat(package.topics.flat_map { |record| topic_errors(record) })
      list.concat(package.roadmaps.flat_map { |record| roadmap_errors(record) })
      list.concat(package.milestones.flat_map { |record| milestone_errors(record) })
      list.concat(package.explore.flat_map { |record| explore_errors(record) })
      list.concat(explore_link_errors)
      list.concat(dependency_cycles)
      list
    end

    private
      attr_reader :package

      def duplicate_slugs
        %i[directions topics roadmaps milestones explore].flat_map do |collection|
          slugs = package.public_send(collection).map(&:slug)
          slugs.tally.select { |_slug, count| count > 1 }.keys.map { |slug| "Повторяется slug #{collection}: #{slug}" }
        end
      end

      def direction_errors(record)
        errors = []
        errors << "Направление #{record.slug}: нужен slug" unless slug?(record.slug)
        errors << "Направление #{record.slug}: нужно название" if record.title.blank?
        errors.concat(checksum_errors("Направление #{record.slug}", record.checksum, direction_checksum(record)))
        errors
      end

      def topic_errors(record)
        label = "Тема #{record.slug}"
        errors = []
        errors << "#{label}: нужен slug" unless slug?(record.slug)
        errors << "#{label}: неизвестное направление #{record.direction}" unless direction?(record.direction)
        missing_prerequisites = record.prerequisites.reject { |slug| topic?(slug) }
        if missing_prerequisites.any?
          errors << "#{label}: нет предварительных тем #{missing_prerequisites.join(', ')}"
        end
        errors << "#{label}: нужен заголовок" if record.title.blank?
        errors << "#{label}: неизвестный уровень" unless LEVELS.include?(record.level)
        errors << "#{label}: нужен текст урока" if record.body.blank?
        errors << "#{label}: укажите от 3 до 10 уникальных ссылок HTTP(S)" unless valid_sources?(record.sources)
        errors << "#{label}: опишите изменение" if record.change_summary.blank?
        errors << "#{label}: неизвестная значимость" unless SIGNIFICANCES.include?(record.significance)
        errors.concat(exercise_errors(label, record.exercises))
        errors.concat(question_errors(label, record.questions))
        errors.concat(checksum_errors(label, record.checksum, topic_checksum(record)))
        errors
      end

      def roadmap_errors(record)
        label = "Карта #{record.slug}"
        errors = []
        errors << "#{label}: нужен slug" unless slug?(record.slug)
        errors << "#{label}: неизвестное направление" unless direction?(record.direction)
        errors << "#{label}: нужна хотя бы одна тема" if record.topics.empty?
        missing = record.topics.reject { |slug| topic?(slug) }
        errors << "#{label}: нет тем #{missing.join(', ')}" if missing.any?
        errors.concat(edge_errors(label, record))
        errors.concat(checksum_errors(label, record.checksum, roadmap_checksum(record)))
        errors
      end

      def milestone_errors(record)
        label = "Контрольная точка #{record.slug}"
        errors = []
        errors << "#{label}: нужен slug" unless slug?(record.slug)
        errors << "#{label}: нужно название" if record.title.blank?
        missing = record.topic_slugs.reject { |slug| topic?(slug) }
        errors << "#{label}: нет тем #{missing.join(', ')}" if missing.any?
        errors.concat(checksum_errors(label, record.checksum, milestone_checksum(record)))
        errors
      end

      def explore_errors(record)
        label = "Материал #{record.slug}"
        failures = ExploreValidator.new(record.content_payload).errors.map { |error| "#{label}: #{error}" }
        return failures if failures.any?

        checksum_errors(label, record.checksum, record.content_checksum)
      end

      def explore_link_errors
        links = package.explore.flat_map { |record| Array(record.related).grep(String) }
        external = links.uniq - package.explore.map(&:slug)
        return [] if external.empty?

        published = ExploreItem.where(slug: external, id: ExploreRevision.published.select(:explore_item_id)).pluck(:slug)
        (external - published).map { |slug| "Материал в related не найден: #{slug}" }
      end

      def exercise_errors(label, exercises)
        return [ "#{label}: практические задания должны быть списком" ] unless exercises.is_a?(Array)

        ids = exercises.map { |item| item.is_a?(Hash) ? item["id"] : nil }
        errors = []
        errors << "#{label}: у заданий повторяются идентификаторы" unless ids.compact.uniq.size == ids.compact.size
        exercises.each do |exercise|
          unless exercise.is_a?(Hash) && exercise["id"].present? && exercise["goal"].present?
            errors << "#{label}: у задания нужны id и цель"
            next
          end

          levels = Array(exercise["hints"]).filter_map { |hint| hint["level"] if hint.is_a?(Hash) }
          errors << "#{label}: уровни подсказок #{exercise['id']} должны быть уникальны" unless levels.uniq.size == levels.size
        end
        errors
      end

      def question_errors(label, questions)
        return [ "#{label}: тест должен быть списком" ] unless questions.is_a?(Array)

        questions.filter_map do |question|
          next if question.is_a?(Hash) && question["id"].present? && question["kind"].present? && question["prompt"].present?

          "#{label}: у каждого вопроса нужны id, kind и prompt"
        end.uniq
      end

      def edge_errors(label, record)
        seen = []
        record.edges.filter_map do |edge|
          valid = edge.is_a?(Hash) && edge["from"] != edge["to"] && record.topics.include?(edge["from"]) &&
            record.topics.include?(edge["to"]) && EDGE_TYPES.include?(edge["kind"]) && seen.exclude?(edge)
          seen << edge
          "#{label}: некорректная связь" unless valid
        end
      end

      def dependency_cycles
        nodes = package.topics.map(&:slug)
        edges = package.topics.flat_map do |topic|
          topic.prerequisites.select { |slug| nodes.include?(slug) }.map { |slug| { "from" => slug, "to" => topic.slug } }
        end
        package.roadmaps.each do |roadmap|
          roadmap.edges.select { |edge| edge.is_a?(Hash) && edge["kind"] == "required" }.each do |edge|
            edges << { "from" => edge["from"], "to" => edge["to"] }
          end
        end
        graph = TSortGraph.new(nodes, edges)
        graph.tsort
        []
      rescue TSort::Cyclic
        [ "Обязательные зависимости образуют цикл" ]
      end

      def checksum_errors(label, declared, actual)
        return [] if declared.blank? || declared == actual

        [ "#{label}: контрольная сумма файла не совпадает с содержимым" ]
      end

      def direction?(slug)
        package.directions.any? { |record| record.slug == slug } || LearningDirection.exists?(slug: slug)
      end

      def topic?(slug)
        package.topics.any? { |record| record.slug == slug } || Topic.exists?(slug: slug)
      end

      def slug?(value)
        Slug::FORMAT.match?(value.to_s)
      end

      def valid_sources?(sources)
        urls = HttpSource.urls(sources)
        urls.size.between?(3, 10) && urls.uniq.size == urls.size && urls.all? { |url| HttpSource.valid?(url) }
      end

      def direction_checksum(record)
        Content::Checksum.direction(slug: record.slug, title: record.title, description: record.description)
      end

      def topic_checksum(record)
        Content::Checksum.topic(
          slug: record.slug, direction: record.direction, title: record.title, level: record.level, body: record.body,
          sources: record.sources, prerequisites: record.prerequisites, exercises: record.exercises,
          questions: record.questions, review_prompts: record.review_prompts
        )
      end

      def roadmap_checksum(record)
        Content::Checksum.roadmap(
          slug: record.slug, direction: record.direction, title: record.title, description: record.description,
          topics: record.topics, edges: record.edges
        )
      end

      def milestone_checksum(record)
        Content::Checksum.milestone(record.to_h.except(:checksum, :based_on_checksum).transform_keys(&:to_s))
      end
  end
end
